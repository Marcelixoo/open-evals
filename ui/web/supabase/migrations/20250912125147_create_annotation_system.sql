CREATE TYPE annotation_type AS ENUM (
  'SIZE',
  'FIT',
  'MATERIAL_COMPOSITION'
);

CREATE TABLE annotation (
  id BIGSERIAL PRIMARY KEY,
  article_id INT8 NOT NULL REFERENCES article(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  annotated_by TEXT,
  type annotation_type NOT NULL,
  value TEXT NOT NULL,
  metadata JSONB
);

CREATE INDEX idx_annotation_article_id ON annotation(article_id);