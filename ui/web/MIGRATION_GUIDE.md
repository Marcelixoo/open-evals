# Database Migration Guide

This guide explains how to apply the database migrations for the generic annotation system.

## Overview

The migration system transitions from the specific `alternative_size` table to a generic `annotation` system that supports multiple types of annotations (Size, Material Composition, and Fit).

## Migration Files

### 1. `20250912122031_create_annotation_system.sql`
Creates the new annotation system:
- `annotation_type` enum (SIZE, MATERIAL_COMPOSITION, FIT)
- `annotation` table with proper indexes
- Row Level Security (RLS) policies
- Necessary permissions

### 2. `20250912122047_migrate_alternative_size_data.sql`
Migrates existing data:
- Safely migrates data from `alternative_size` to `annotation`
- Handles cases where the old table might not exist
- Creates sync functions for transition period

### 3. `20250912122105_rollback_annotation_system.sql`
Rollback migration (use with caution):
- Creates backup of annotation data
- Provides rollback instructions
- Can restore `alternative_size` table if needed

## Running Migrations

### Option 1: Manual Application (Recommended)

Since we're working with a remote Supabase project, the safest approach is to apply migrations manually:

1. **Open Supabase Dashboard**
   - Go to https://supabase.com/dashboard
   - Navigate to your project: `vsoinweozykffmrbddng`
   - Go to SQL Editor

2. **Apply Migrations in Order**
   ```bash
   # View the migration files
   cat supabase/migrations/20250912122031_create_annotation_system.sql
   cat supabase/migrations/20250912122047_migrate_alternative_size_data.sql
   ```

3. **Copy and execute each migration** in the SQL Editor in order

### Option 2: Using Migration Script

```bash
# Make script executable (already done)
chmod +x scripts/migrate.sh

# Check migration status
./scripts/migrate.sh status

# View migration files for manual application
./scripts/migrate.sh apply
```

### Option 3: Local Development

If you have a local Supabase instance:

```bash
# Start local Supabase
supabase start

# Apply migrations
supabase db reset

# Or apply specific migrations
supabase migration up
```

## Environment Variables

Make sure these are set in your `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://vsoinweozykffmrbddng.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## After Migration

1. **Update TypeScript Types**
   ```bash
   # If you have the ability to generate types
   supabase gen types typescript --project-id vsoinweozykffmrbddng > ui/web/src/types/auto-generated/supabase-database.types.ts
   ```

2. **Test the Application**
   - Size annotations should continue working
   - Material composition and Fit should show proper UI
   - New annotation endpoints will be available

3. **Update API Endpoints**
   - The generic annotation API endpoints are ready
   - Update the UI to use new endpoints when ready

## Rollback Process

If you need to rollback:

1. **Create a backup first**:
   ```sql
   CREATE TABLE annotation_backup AS SELECT * FROM annotation;
   ```

2. **Apply rollback migration**:
   - Use `20250912122105_rollback_annotation_system.sql`
   - Uncomment the DROP statements when ready

## Database Schema Changes

### New Tables
- `annotation` - Generic annotation storage
- `annotation_type` - Enum for annotation types

### New Indexes
- `idx_annotation_article_id` - For querying by article
- `idx_annotation_type` - For querying by type
- `idx_annotation_article_type` - Composite index

### Preserved Tables
- `alternative_size` - Kept for safety (can be dropped after verification)
- All other existing tables remain unchanged

## Troubleshooting

### Permission Issues
If you get permission errors, ensure:
- Your Supabase project has the correct RLS policies
- The anon key has the necessary permissions

### Migration Conflicts
If migrations fail:
- Check for existing tables or types with the same names
- Review the migration logs in Supabase dashboard
- Use the rollback migration if needed

### Data Integrity
To verify data migration:
```sql
-- Check if data was migrated correctly
SELECT 
  COUNT(*) as total_annotations,
  COUNT(*) FILTER (WHERE type = 'SIZE') as size_annotations,
  COUNT(*) FILTER (WHERE annotated_by = 'SYSTEM_MIGRATION') as migrated_rows
FROM annotation;

-- Compare with original table (if still exists)
SELECT COUNT(*) as original_size_count FROM alternative_size;
```

## Next Steps

After successful migration:
1. Update UI components to use new annotation system
2. Test all annotation functionality
3. Monitor system performance
4. Plan removal of old `alternative_size` table
5. Implement Material Composition and Fit annotation features