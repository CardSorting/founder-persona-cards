
-- Event announcements
CREATE TABLE public.event_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  author_id uuid NOT NULL,
  title text NOT NULL,
  content text,
  pinned boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.event_announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Announcements are publicly viewable" ON public.event_announcements FOR SELECT USING (true);
CREATE POLICY "Event creators can post announcements" ON public.event_announcements FOR INSERT
  WITH CHECK (auth.uid() = author_id AND EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND created_by = auth.uid()));
CREATE POLICY "Authors can update announcements" ON public.event_announcements FOR UPDATE
  USING (auth.uid() = author_id);
CREATE POLICY "Authors can delete announcements" ON public.event_announcements FOR DELETE
  USING (auth.uid() = author_id);

-- Event schedule / milestones
CREATE TABLE public.event_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  location text,
  category text DEFAULT 'general',
  sort_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.event_schedule ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Schedule is publicly viewable" ON public.event_schedule FOR SELECT USING (true);
CREATE POLICY "Event creators can manage schedule" ON public.event_schedule FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND created_by = auth.uid()));
CREATE POLICY "Event creators can update schedule" ON public.event_schedule FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND created_by = auth.uid()));
CREATE POLICY "Event creators can delete schedule" ON public.event_schedule FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND created_by = auth.uid()));

-- Submission reviews / feedback from judges
CREATE TABLE public.submission_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL,
  overall_feedback text NOT NULL,
  strengths text,
  improvements text,
  is_public boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.submission_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reviews are viewable" ON public.submission_reviews FOR SELECT
  USING (is_public = true);
CREATE POLICY "Reviewers can see own reviews" ON public.submission_reviews FOR SELECT
  USING (auth.uid() = reviewer_id);
CREATE POLICY "Authenticated users can write reviews" ON public.submission_reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_id);
CREATE POLICY "Reviewers can update own reviews" ON public.submission_reviews FOR UPDATE
  USING (auth.uid() = reviewer_id);
CREATE POLICY "Reviewers can delete own reviews" ON public.submission_reviews FOR DELETE
  USING (auth.uid() = reviewer_id);

CREATE TRIGGER update_submission_reviews_updated_at
  BEFORE UPDATE ON public.submission_reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
