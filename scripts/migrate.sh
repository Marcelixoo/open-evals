#!/bin/bash

# Migration management script for Supabase
# Usage: ./scripts/migrate.sh [command]
# Commands: apply, status, rollback, help

set -e

# Load environment variables
if [ -f .env.local ]; then
    source .env.local
fi

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if supabase CLI is installed
check_cli() {
    if ! command -v supabase &> /dev/null; then
        print_error "Supabase CLI is not installed. Please install it first:"
        print_status "npm install -g supabase"
        exit 1
    fi
}

# Function to apply migrations
apply_migrations() {
    print_status "Applying migrations to remote database..."
    
    if [ -z "$SUPABASE_URL" ] || [ -z "$SUPABASE_ANON_KEY" ]; then
        print_error "Missing environment variables. Please check .env.local file."
        exit 1
    fi
    
    print_status "Using database: $SUPABASE_URL"
    
    # Use psql to apply migrations directly since we don't have full project access
    for migration in supabase/migrations/*.sql; do
        if [ -f "$migration" ]; then
            filename=$(basename "$migration")
            print_status "Applying migration: $filename"
            
            # Note: This would require a connection string with proper credentials
            # For now, we'll output instructions
            print_warning "Please manually apply this migration in your Supabase dashboard:"
            echo "File: $migration"
            echo "----------------------------------------"
            cat "$migration"
            echo "----------------------------------------"
            echo ""
        fi
    done
    
    print_success "Migration files are ready to be applied manually."
}

# Function to show migration status
migration_status() {
    print_status "Migration files in supabase/migrations/:"
    ls -la supabase/migrations/ || print_error "No migrations directory found"
}

# Function to show help
show_help() {
    echo "Migration Management Script"
    echo ""
    echo "Usage: $0 [command]"
    echo ""
    echo "Commands:"
    echo "  apply     Apply all pending migrations"
    echo "  status    Show current migration status"
    echo "  help      Show this help message"
    echo ""
    echo "Environment Variables (set in .env.local):"
    echo "  SUPABASE_URL      - Your Supabase project URL"
    echo "  SUPABASE_ANON_KEY - Your Supabase anonymous key"
    echo ""
}

# Main script logic
case "${1:-help}" in
    apply)
        check_cli
        apply_migrations
        ;;
    status)
        migration_status
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        print_error "Unknown command: $1"
        show_help
        exit 1
        ;;
esac