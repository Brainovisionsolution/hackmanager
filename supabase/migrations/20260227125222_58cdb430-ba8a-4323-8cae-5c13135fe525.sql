-- Allow team leaders to remove members from their team
CREATE POLICY "Team leaders can remove members"
ON public.team_members
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.team_members AS leader
    WHERE leader.team_id = team_members.team_id
      AND leader.user_id = auth.uid()
      AND leader.is_leader = true
  )
);