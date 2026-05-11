
-- Migration 1: phase_tasks table
CREATE TABLE public.phase_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_id uuid NOT NULL REFERENCES public.phases(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  is_required boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.phase_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view phase tasks"
  ON public.phase_tasks FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage phase tasks"
  ON public.phase_tasks FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Migration 2: hackathons.max_team_size
ALTER TABLE public.hackathons ADD COLUMN max_team_size integer NOT NULL DEFAULT 4;

-- Migration 3: team_members extra fields
ALTER TABLE public.team_members ADD COLUMN college_name text;
ALTER TABLE public.team_members ADD COLUMN phone text;
ALTER TABLE public.team_members ADD COLUMN department text;
