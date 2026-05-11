-- Fix: Change restrictive policies to permissive on teams table
-- Drop and recreate the student INSERT policy as PERMISSIVE
DROP POLICY IF EXISTS "Students can create teams" ON public.teams;
CREATE POLICY "Students can create teams"
ON public.teams FOR INSERT TO authenticated
WITH CHECK (has_role(auth.uid(), 'student'::app_role));

-- Also fix SELECT policies that need to be permissive
DROP POLICY IF EXISTS "Team members can view their team" ON public.teams;
CREATE POLICY "Team members can view their team"
ON public.teams FOR SELECT TO authenticated
USING (is_team_member(auth.uid(), id));

DROP POLICY IF EXISTS "Jury can view teams in their domain" ON public.teams;
CREATE POLICY "Jury can view teams in their domain"
ON public.teams FOR SELECT TO authenticated
USING (is_jury_for_domain(auth.uid(), domain_id));

DROP POLICY IF EXISTS "Authenticated can view teams for leaderboard" ON public.teams;
CREATE POLICY "Authenticated can view teams for leaderboard"
ON public.teams FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM hackathons h
  WHERE h.id = teams.hackathon_id AND h.leaderboard_published = true
));

DROP POLICY IF EXISTS "Authenticated can view team via invite" ON public.teams;
CREATE POLICY "Authenticated can view team via invite"
ON public.teams FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM team_invites ti
  WHERE ti.team_id = teams.id AND ti.is_active = true AND ti.expires_at > now()
) AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admins can manage teams" ON public.teams;
CREATE POLICY "Admins can manage teams"
ON public.teams FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Also fix team_members INSERT policy
DROP POLICY IF EXISTS "Students can join teams" ON public.team_members;
CREATE POLICY "Students can join teams"
ON public.team_members FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members can view own team members" ON public.team_members;
CREATE POLICY "Members can view own team members"
ON public.team_members FOR SELECT TO authenticated
USING (is_team_member(auth.uid(), team_id));

DROP POLICY IF EXISTS "Team leaders can remove members" ON public.team_members;
CREATE POLICY "Team leaders can remove members"
ON public.team_members FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM team_members leader
  WHERE leader.team_id = team_members.team_id
  AND leader.user_id = auth.uid()
  AND leader.is_leader = true
));

DROP POLICY IF EXISTS "Members can leave team" ON public.team_members;
CREATE POLICY "Members can leave team"
ON public.team_members FOR DELETE TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can manage team members" ON public.team_members;
CREATE POLICY "Admins can manage team members"
ON public.team_members FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));