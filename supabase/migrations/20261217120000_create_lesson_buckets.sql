-- These private buckets existed in the original project but were never in a migration.
INSERT INTO storage.buckets (id, name, public) VALUES
  ('lesson-videos', 'lesson-videos', false),
  ('lesson-thumbnails', 'lesson-thumbnails', false),
  ('lesson-attachments', 'lesson-attachments', false)
ON CONFLICT (id) DO NOTHING;
