-- Allow users to delete their own join requests (cancel), but only if not approved
CREATE POLICY "Users can delete own pending or rejected requests"
ON public.hackathon_join_requests
FOR DELETE
USING (auth.uid() = user_id AND status != 'approved');