CREATE POLICY "Authenticated users can read submissions files"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'submissions');