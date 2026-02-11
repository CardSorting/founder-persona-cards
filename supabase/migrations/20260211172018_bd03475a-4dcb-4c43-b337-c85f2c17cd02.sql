
-- App role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  headline TEXT,
  about TEXT,
  location TEXT,
  company TEXT,
  job_title TEXT,
  experience_years INTEGER,
  skills TEXT[],
  featured_links TEXT[],
  linkedin_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

-- User roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

-- Cards table
CREATE TABLE public.cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  primary_archetype TEXT,
  secondary_trait TEXT,
  abilities JSONB DEFAULT '[]'::jsonb,
  momentum TEXT CHECK (momentum IN ('Early', 'Building', 'Scaling', 'Established')),
  focus TEXT CHECK (focus IN ('Product', 'Research', 'Infra', 'Market', 'Community')),
  mode TEXT CHECK (mode IN ('Public', 'Stealth', 'Enterprise', 'Experimental')),
  what_building TEXT,
  problem_statement TEXT,
  current_stage TEXT CHECK (current_stage IN ('Idea', 'MVP', 'Beta', 'Live')),
  looking_for TEXT[],
  frame_theme TEXT DEFAULT 'default',
  color_accent TEXT DEFAULT '#D4AF37',
  title_tone TEXT DEFAULT 'Serious' CHECK (title_tone IN ('Serious', 'Playful', 'Epic')),
  is_public BOOLEAN DEFAULT false,
  share_slug TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own cards"
  ON public.cards FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public cards are viewable by everyone"
  ON public.cards FOR SELECT
  USING (is_public = true);

-- Conference badges table
CREATE TABLE public.conference_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  event_name TEXT NOT NULL,
  badge_type TEXT DEFAULT 'attended',
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.conference_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own badges"
  ON public.conference_badges FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Badges are publicly viewable"
  ON public.conference_badges FOR SELECT
  USING (true);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Updated_at triggers
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cards_updated_at
  BEFORE UPDATE ON public.cards
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('card-assets', 'card-assets', true);

CREATE POLICY "Anyone can view card assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'card-assets');

CREATE POLICY "Authenticated users can upload card assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'card-assets' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own card assets"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'card-assets' AND auth.uid()::text = (storage.foldername(name))[1]);
