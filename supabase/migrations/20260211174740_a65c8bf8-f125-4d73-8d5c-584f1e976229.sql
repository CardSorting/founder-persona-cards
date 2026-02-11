
-- Add event_type and extra fields to events
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS event_type TEXT DEFAULT 'conference',
  ADD COLUMN IF NOT EXISTS max_team_size INT DEFAULT 5,
  ADD COLUMN IF NOT EXISTS submission_deadline TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS judging_criteria JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS prizes JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'upcoming';

-- Teams table
CREATE TABLE public.teams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_by UUID NOT NULL,
  looking_for_members BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Teams are publicly viewable" ON public.teams FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create teams" ON public.teams FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Team creators can update" ON public.teams FOR UPDATE USING (auth.uid() = created_by);
CREATE POLICY "Team creators can delete" ON public.teams FOR DELETE USING (auth.uid() = created_by);

-- Team members
CREATE TABLE public.team_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT DEFAULT 'member',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(team_id, user_id)
);
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team members are publicly viewable" ON public.team_members FOR SELECT USING (true);
CREATE POLICY "Users can join teams" ON public.team_members FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can leave teams" ON public.team_members FOR DELETE USING (auth.uid() = user_id);

-- Submissions
CREATE TABLE public.submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  submitted_by UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  demo_url TEXT,
  repo_url TEXT,
  video_url TEXT,
  screenshot_url TEXT,
  tags TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Submissions are publicly viewable" ON public.submissions FOR SELECT USING (true);
CREATE POLICY "Authenticated users can submit" ON public.submissions FOR INSERT WITH CHECK (auth.uid() = submitted_by);
CREATE POLICY "Submitters can update" ON public.submissions FOR UPDATE USING (auth.uid() = submitted_by);

-- Judging scores
CREATE TABLE public.judging_scores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  judge_id UUID NOT NULL,
  criteria_key TEXT NOT NULL,
  score INT NOT NULL CHECK (score >= 0 AND score <= 10),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(submission_id, judge_id, criteria_key)
);
ALTER TABLE public.judging_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Scores are publicly viewable" ON public.judging_scores FOR SELECT USING (true);
CREATE POLICY "Judges can score" ON public.judging_scores FOR INSERT WITH CHECK (auth.uid() = judge_id);
CREATE POLICY "Judges can update scores" ON public.judging_scores FOR UPDATE USING (auth.uid() = judge_id);

-- Event activity feed
CREATE TABLE public.event_activity (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  activity_type TEXT NOT NULL,
  content TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.event_activity ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Activity is publicly viewable" ON public.event_activity FOR SELECT USING (true);
CREATE POLICY "Users can post activity" ON public.event_activity FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Add triggers for updated_at
CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON public.teams FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_submissions_updated_at BEFORE UPDATE ON public.submissions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
