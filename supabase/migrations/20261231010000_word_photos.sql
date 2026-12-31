-- Optional photos uploaded with new_word contributions (held pending until a
-- Language Custodian accepts the word). Already applied to Supabase.
CREATE TABLE IF NOT EXISTS word_photos (
  id SERIAL PRIMARY KEY,
  contribution_id INT NOT NULL REFERENCES contributions(id) ON DELETE CASCADE,
  mime_type VARCHAR(50) NOT NULL,
  data TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_word_photos_contribution ON word_photos(contribution_id);
ALTER TABLE word_photos ENABLE ROW LEVEL SECURITY;
