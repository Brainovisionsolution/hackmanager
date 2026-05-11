
CREATE TABLE public.task_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.phase_tasks(id) ON DELETE CASCADE,
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  file_url text,
  submitted_at timestamptz DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(task_id, team_id)
);

ALTER TABLE public.task_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team members can manage task submissions"
ON public.task_submissions FOR ALL TO authenticated
USING (is_team_member(auth.uid(), team_id))
WITH CHECK (is_team_member(auth.uid(), team_id));

CREATE POLICY "Jury can view task submissions"
ON public.task_submissions FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM teams t
  WHERE t.id = task_submissions.team_id
  AND is_jury_for_domain(auth.uid(), t.domain_id)
));

CREATE POLICY "Admins can manage task submissions"
ON public.task_submissions FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));
