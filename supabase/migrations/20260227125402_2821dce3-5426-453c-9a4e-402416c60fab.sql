-- Create table for team invite links
CREATE TABLE public.team_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  created_by uuid NOT NULL,
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + interval '7 days'),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.team_invites ENABLE ROW LEVEL SECURITY;

-- Team members can view their team's invites
CREATE POLICY "Team members can view invites"
ON public.team_invites
FOR SELECT
USING (is_team_member(auth.uid(), team_id));

-- Team leaders can create invites
CREATE POLICY "Team leaders can create invites"
ON public.team_invites
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.team_members
    WHERE team_id = team_invites.team_id
      AND user_id = auth.uid()
      AND is_leader = true
  )
);

-- Team leaders can update (deactivate) invites
CREATE POLICY "Team leaders can update invites"
ON public.team_invites
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.team_members
    WHERE team_id = team_invites.team_id
      AND user_id = auth.uid()
      AND is_leader = true
  )
);

-- Any authenticated user can read an invite by token (to join)
CREATE POLICY "Authenticated users can read invite by token"
ON public.team_invites
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Admins can manage all invites
CREATE POLICY "Admins can manage invites"
ON public.team_invites
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));