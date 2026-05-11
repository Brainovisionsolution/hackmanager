
-- Allow jury to update submission status for teams in their domain
CREATE POLICY "Jury can update submission status in their domain"
ON public.submissions FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM teams t
  WHERE t.id = submissions.team_id
  AND is_jury_for_domain(auth.uid(), t.domain_id)
))
WITH CHECK (EXISTS (
  SELECT 1 FROM teams t
  WHERE t.id = submissions.team_id
  AND is_jury_for_domain(auth.uid(), t.domain_id)
));

-- Allow authenticated users to read files from submissions bucket
CREATE POLICY "Authenticated users can read submission files"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'submissions');

-- Allow team members to upload to submissions bucket
CREATE POLICY "Team members can upload submission files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'submissions');
