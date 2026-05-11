
-- Join requests table for students to request joining hackathons
CREATE TABLE public.hackathon_join_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  hackathon_id UUID NOT NULL REFERENCES public.hackathons(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, hackathon_id)
);

ALTER TABLE public.hackathon_join_requests ENABLE ROW LEVEL SECURITY;

-- Users can view their own requests
CREATE POLICY "Users can view own requests"
ON public.hackathon_join_requests
FOR SELECT USING (auth.uid() = user_id);

-- Users can create join requests
CREATE POLICY "Users can create join requests"
ON public.hackathon_join_requests
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admins can manage all requests
CREATE POLICY "Admins can manage join requests"
ON public.hackathon_join_requests
FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_hackathon_join_requests_updated_at
BEFORE UPDATE ON public.hackathon_join_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
