-- Migration to migrate existing data from alternative_size to annotation table
ALTER TABLE annotation
  DROP CONSTRAINT annotation_article_id_fkey;

ALTER TABLE annotation
  DROP COLUMN article_id;

ALTER TABLE annotation
  ADD COLUMN article_id UUID NOT NULL;
  
INSERT INTO annotation (article_id, created_at, type, value, metadata, annotated_by)
SELECT
  article_id,
  created_at,
  'SIZE'::annotation_type,
  system || ': ' || size,
  jsonb_build_object('system', system),
  'SYSTEM_MIGRATION'
FROM
  alternative_size;

-- Optional: After confirming data migration is successful, you can drop the old table
-- DROP TABLE alternative_size;