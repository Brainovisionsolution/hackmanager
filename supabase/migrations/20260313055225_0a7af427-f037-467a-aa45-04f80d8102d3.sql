
CREATE POLICY "Jury can view team members in their domain"
ON public.team_members FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM teams t
    WHERE t.id = team_members.team_id
    AND is_jury_for_domain(auth.uid(), t.domain_id)
  )
);
