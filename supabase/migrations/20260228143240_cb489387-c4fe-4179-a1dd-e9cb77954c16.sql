
-- Fix ALL tables: convert restrictive policies to permissive

-- === domains ===
DROP POLICY IF EXISTS "Admins can manage domains" ON public.domains;
CREATE POLICY "Admins can manage domains" ON public.domains FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Authenticated can view domains" ON public.domains;
CREATE POLICY "Authenticated can view domains" ON public.domains FOR SELECT TO authenticated
USING (true);

-- === evaluations ===
DROP POLICY IF EXISTS "Admins can manage evaluations" ON public.evaluations;
CREATE POLICY "Admins can manage evaluations" ON public.evaluations FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Jury can create evaluations" ON public.evaluations;
CREATE POLICY "Jury can create evaluations" ON public.evaluations FOR INSERT TO authenticated
WITH CHECK ((auth.uid() = jury_user_id) AND has_role(auth.uid(), 'jury'::app_role));

DROP POLICY IF EXISTS "Jury can update own evaluations" ON public.evaluations;
CREATE POLICY "Jury can update own evaluations" ON public.evaluations FOR UPDATE TO authenticated
USING (auth.uid() = jury_user_id);

DROP POLICY IF EXISTS "Jury can view own evaluations" ON public.evaluations;
CREATE POLICY "Jury can view own evaluations" ON public.evaluations FOR SELECT TO authenticated
USING (auth.uid() = jury_user_id);

DROP POLICY IF EXISTS "Students can view evaluations of their submissions" ON public.evaluations;
CREATE POLICY "Students can view evaluations of their submissions" ON public.evaluations FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM submissions s WHERE s.id = evaluations.submission_id AND is_team_member(auth.uid(), s.team_id)));

-- === hackathon_join_requests ===
DROP POLICY IF EXISTS "Admins can manage join requests" ON public.hackathon_join_requests;
CREATE POLICY "Admins can manage join requests" ON public.hackathon_join_requests FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Users can create join requests" ON public.hackathon_join_requests;
CREATE POLICY "Users can create join requests" ON public.hackathon_join_requests FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own pending or rejected requests" ON public.hackathon_join_requests;
CREATE POLICY "Users can delete own pending or rejected requests" ON public.hackathon_join_requests FOR DELETE TO authenticated
USING ((auth.uid() = user_id) AND (status <> 'approved'));

DROP POLICY IF EXISTS "Users can view own requests" ON public.hackathon_join_requests;
CREATE POLICY "Users can view own requests" ON public.hackathon_join_requests FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- === hackathons ===
DROP POLICY IF EXISTS "Admins can manage hackathons" ON public.hackathons;
CREATE POLICY "Admins can manage hackathons" ON public.hackathons FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Authenticated can view active hackathons" ON public.hackathons;
CREATE POLICY "Authenticated can view active hackathons" ON public.hackathons FOR SELECT TO authenticated
USING (is_active = true);

-- === jury_assignments ===
DROP POLICY IF EXISTS "Admins can manage assignments" ON public.jury_assignments;
CREATE POLICY "Admins can manage assignments" ON public.jury_assignments FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Jury can view own assignments" ON public.jury_assignments;
CREATE POLICY "Jury can view own assignments" ON public.jury_assignments FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- === notifications ===
DROP POLICY IF EXISTS "Admins can manage notifications" ON public.notifications;
CREATE POLICY "Admins can manage notifications" ON public.notifications FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- === phase_tasks ===
DROP POLICY IF EXISTS "Admins can manage phase tasks" ON public.phase_tasks;
CREATE POLICY "Admins can manage phase tasks" ON public.phase_tasks FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Authenticated can view phase tasks" ON public.phase_tasks;
CREATE POLICY "Authenticated can view phase tasks" ON public.phase_tasks FOR SELECT TO authenticated
USING (true);

-- === phases ===
DROP POLICY IF EXISTS "Admins can manage phases" ON public.phases;
CREATE POLICY "Admins can manage phases" ON public.phases FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Authenticated can view phases" ON public.phases;
CREATE POLICY "Authenticated can view phases" ON public.phases FOR SELECT TO authenticated
USING (true);

-- === profiles ===
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;
CREATE POLICY "Authenticated users can view profiles" ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

-- === submissions ===
DROP POLICY IF EXISTS "Admins can manage submissions" ON public.submissions;
CREATE POLICY "Admins can manage submissions" ON public.submissions FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Jury can update submission status in their domain" ON public.submissions;
CREATE POLICY "Jury can update submission status in their domain" ON public.submissions FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM teams t WHERE t.id = submissions.team_id AND is_jury_for_domain(auth.uid(), t.domain_id)))
WITH CHECK (EXISTS (SELECT 1 FROM teams t WHERE t.id = submissions.team_id AND is_jury_for_domain(auth.uid(), t.domain_id)));

DROP POLICY IF EXISTS "Jury can view submissions in their domain" ON public.submissions;
CREATE POLICY "Jury can view submissions in their domain" ON public.submissions FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM teams t WHERE t.id = submissions.team_id AND is_jury_for_domain(auth.uid(), t.domain_id)));

DROP POLICY IF EXISTS "Team members can create submissions" ON public.submissions;
CREATE POLICY "Team members can create submissions" ON public.submissions FOR INSERT TO authenticated
WITH CHECK (is_team_member(auth.uid(), team_id));

DROP POLICY IF EXISTS "Team members can update own submissions" ON public.submissions;
CREATE POLICY "Team members can update own submissions" ON public.submissions FOR UPDATE TO authenticated
USING (is_team_member(auth.uid(), team_id));

DROP POLICY IF EXISTS "Team members can view own submissions" ON public.submissions;
CREATE POLICY "Team members can view own submissions" ON public.submissions FOR SELECT TO authenticated
USING (is_team_member(auth.uid(), team_id));

-- === team_invites ===
DROP POLICY IF EXISTS "Admins can manage invites" ON public.team_invites;
CREATE POLICY "Admins can manage invites" ON public.team_invites FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Authenticated users can read invite by token" ON public.team_invites;
CREATE POLICY "Authenticated users can read invite by token" ON public.team_invites FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Team leaders can create invites" ON public.team_invites;
CREATE POLICY "Team leaders can create invites" ON public.team_invites FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM team_members WHERE team_members.team_id = team_invites.team_id AND team_members.user_id = auth.uid() AND team_members.is_leader = true));

DROP POLICY IF EXISTS "Team leaders can update invites" ON public.team_invites;
CREATE POLICY "Team leaders can update invites" ON public.team_invites FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM team_members WHERE team_members.team_id = team_invites.team_id AND team_members.user_id = auth.uid() AND team_members.is_leader = true));

DROP POLICY IF EXISTS "Team members can view invites" ON public.team_invites;
CREATE POLICY "Team members can view invites" ON public.team_invites FOR SELECT TO authenticated
USING (is_team_member(auth.uid(), team_id));

-- === user_roles ===
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Users can insert own role on signup" ON public.user_roles;
CREATE POLICY "Users can insert own role on signup" ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own roles" ON public.user_roles;
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- === teams (re-drop to be safe, already fixed but ensuring permissive) ===
DROP POLICY IF EXISTS "Admins can manage teams" ON public.teams;
CREATE POLICY "Admins can manage teams" ON public.teams FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Students can create teams" ON public.teams;
CREATE POLICY "Students can create teams" ON public.teams FOR INSERT TO authenticated
WITH CHECK (has_role(auth.uid(), 'student'::app_role));

DROP POLICY IF EXISTS "Team members can view their team" ON public.teams;
CREATE POLICY "Team members can view their team" ON public.teams FOR SELECT TO authenticated
USING (is_team_member(auth.uid(), id));

DROP POLICY IF EXISTS "Jury can view teams in their domain" ON public.teams;
CREATE POLICY "Jury can view teams in their domain" ON public.teams FOR SELECT TO authenticated
USING (is_jury_for_domain(auth.uid(), domain_id));

DROP POLICY IF EXISTS "Authenticated can view teams for leaderboard" ON public.teams;
CREATE POLICY "Authenticated can view teams for leaderboard" ON public.teams FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM hackathons h WHERE h.id = teams.hackathon_id AND h.leaderboard_published = true));

DROP POLICY IF EXISTS "Authenticated can view team via invite" ON public.teams;
CREATE POLICY "Authenticated can view team via invite" ON public.teams FOR SELECT TO authenticated
USING ((EXISTS (SELECT 1 FROM team_invites ti WHERE ti.team_id = teams.id AND ti.is_active = true AND ti.expires_at > now())) AND auth.uid() IS NOT NULL);

-- === team_members ===
DROP POLICY IF EXISTS "Admins can manage team members" ON public.team_members;
CREATE POLICY "Admins can manage team members" ON public.team_members FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Students can join teams" ON public.team_members;
CREATE POLICY "Students can join teams" ON public.team_members FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members can view own team members" ON public.team_members;
CREATE POLICY "Members can view own team members" ON public.team_members FOR SELECT TO authenticated
USING (is_team_member(auth.uid(), team_id));

DROP POLICY IF EXISTS "Team leaders can remove members" ON public.team_members;
CREATE POLICY "Team leaders can remove members" ON public.team_members FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM team_members leader WHERE leader.team_id = team_members.team_id AND leader.user_id = auth.uid() AND leader.is_leader = true));

DROP POLICY IF EXISTS "Members can leave team" ON public.team_members;
CREATE POLICY "Members can leave team" ON public.team_members FOR DELETE TO authenticated
USING (auth.uid() = user_id);
