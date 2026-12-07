-- Additive, non-destructive Phase 1 upgrade for public.profiles and security hardening
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS full_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_display_name_len CHECK (char_length(display_name) <= 80);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_full_name_len CHECK (char_length(full_name) <= 120);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_phone_e164 CHECK (phone IS NULL OR phone = '' OR phone ~ '^\+[1-9][0-9]{6,14}$');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_avatar_url_safe CHECK (
      avatar_url IS NULL
      OR avatar_url = ''
      OR (char_length(avatar_url) <= 500 AND (avatar_url ~ '^https://' OR avatar_url ~ '^/'))
    );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_avatar_pose_valid CHECK (char_length(avatar_pose) BETWEEN 1 AND 40);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS profiles_email_idx
  ON public.profiles (lower(email))
  WHERE email IS NOT NULL;

CREATE INDEX IF NOT EXISTS profiles_phone_idx
  ON public.profiles (phone)
  WHERE phone IS NOT NULL;

CREATE OR REPLACE FUNCTION public.touch_profile_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_profile_updated_at();

CREATE OR REPLACE FUNCTION public.create_student_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  raw_name text;
BEGIN
  raw_name := left(
    coalesce(
      nullif(trim(NEW.raw_user_meta_data->>'full_name'), ''),
      nullif(trim(NEW.raw_user_meta_data->>'display_name'), ''),
      ''
    ),
    120
  );

  INSERT INTO public.profiles (id, display_name, full_name, email, phone, created_at, updated_at)
  VALUES (
    NEW.id,
    left(raw_name, 80),
    raw_name,
    NEW.email,
    NEW.phone,
    coalesce(NEW.created_at, now()),
    now()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = coalesce(EXCLUDED.email, public.profiles.email),
    phone = coalesce(EXCLUDED.phone, public.profiles.phone);

  RETURN NEW;
END;
$$;

REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.learning_progress FROM anon;
REVOKE ALL ON public.mentor_threads FROM anon;
REVOKE ALL ON public.mentor_messages FROM anon;
REVOKE ALL ON public.mentor_gateway_state FROM anon;
