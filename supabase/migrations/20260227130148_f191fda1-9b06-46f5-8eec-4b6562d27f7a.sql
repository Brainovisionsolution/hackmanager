
-- Migration 1: Fix profile visibility (Bugs 1 & 2)
-- Drop restrictive "Users can view own profile" and replace with authenticated access
-- Profiles only contain name and avatar, not sensitive data
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;

CREATE POLICY "Authenticated users can view profiles"
ON public.profiles FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Migration 2: Fix team visibility for leaderboard (Bug 3) and invites (Bug 4)
-- Allow viewing teams when leaderboard is published
CREATE POLICY "Authenticated can view teams for leaderboard"
ON public.teams FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM hackathons h
    WHERE h.id = teams.hackathon_id
    AND h.leaderboard_published = true
  )
);

-- Allow viewing teams via active invite token
CREATE POLICY "Authenticated can view team via invite"
ON public.teams FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM team_invites ti
    WHERE ti.team_id = teams.id
    AND ti.is_active = true
    AND ti.expires_at > now()
  )
  AND auth.uid() IS NOT NULL
);

-- Migration 3: Allow students to remove themselves from teams (Leave Team)
CREATE POLICY "Members can leave team"
ON public.team_members FOR DELETE
USING (auth.uid() = user_id);
