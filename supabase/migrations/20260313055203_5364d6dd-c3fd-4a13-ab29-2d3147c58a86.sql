
ALTER TABLE public.hackathons 
  ADD COLUMN IF NOT EXISTS instructions text,
  ADD COLUMN IF NOT EXISTS registration_deadline timestamp with time zone,
  ADD COLUMN IF NOT EXISTS feedback_visible boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS phase_scores_visible boolean NOT NULL DEFAULT false;
