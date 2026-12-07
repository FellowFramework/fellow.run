-- PostgreSQL 19 migration for Fellow blog comments (matches COMMENTS_PG_SCHEMA from @fellowframework/core).
-- Apply automatically via ensureCommentsSchema() on Fellow API boot, or manually with psql "$DATABASE_URL" -f migrations/0001_blog_comments.sql.
-- fellow:global fellow_comments
CREATE TABLE IF NOT EXISTS fellow_comments (
  id uuid PRIMARY KEY,
  slug text NOT NULL,
  body text NOT NULL,
  author_id text NOT NULL,
  author_provider text NOT NULL,
  author_name text NOT NULL,
  author_handle text,
  author_avatar text,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_fellow_comments_slug_created
  ON fellow_comments (slug, created_at)
  WHERE deleted_at IS NULL;
