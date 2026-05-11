
-- Storage policies for submissions bucket
CREATE POLICY "Authenticated users can upload submissions"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'submissions');

CREATE POLICY "Authenticated users can view submissions"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'submissions');

CREATE POLICY "Users can update own submissions"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'submissions');

CREATE POLICY "Users can delete own submissions"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'submissions');

-- Backfill profiles for existing users who don't have one
INSERT INTO public.profiles (user_id, full_name)
SELECT id, COALESCE(raw_user_meta_data->>'full_name', '')
FROM auth.users
WHERE id NOT IN (SELECT user_id FROM public.profiles)
ON CONFLICT DO NOTHING;
