-- ============================================================================
-- HAVEN 1.0 — Phase 1 | Milestone A2: Profiles, HAVEN IDs, Follows & Storage
-- Migration: 20261202030936_profiles_and_security.sql
-- Target: HAVEN-DEV (PostgreSQL 17 / Supabase)
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. HAVEN ID Atomic Sequence (#HVN-10000+)
--    Starts at 5 digits (10000). Expands naturally past 99999 without
--    collisions or ID reuse. Not exposed directly to client API roles.
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.haven_id_seq
  AS BIGINT
  INCREMENT BY 1
  START WITH 10000
  MINVALUE 10000
  NO MAXVALUE
  CACHE 1;

-- ----------------------------------------------------------------------------
-- 2. Immutable JSONB & Timestamp Helper Functions
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_valid_interests_json(val JSONB)
RETURNS BOOLEAN
LANGUAGE plpgsql
IMMUTABLE
SET search_path = ''
AS $$
BEGIN
  IF val IS NULL OR pg_catalog.jsonb_typeof(val) IS DISTINCT FROM 'array' THEN
    RETURN FALSE;
  END IF;

  IF pg_catalog.jsonb_array_length(val) > 20 THEN
    RETURN FALSE;
  END IF;

  RETURN NOT EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_array_elements(val) AS elem
    WHERE pg_catalog.jsonb_typeof(elem) IS DISTINCT FROM 'string'
       OR COALESCE(pg_catalog.char_length(pg_catalog.btrim(elem #>> '{}')) NOT BETWEEN 1 AND 40, TRUE)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.is_valid_social_links_json(val JSONB)
RETURNS BOOLEAN
LANGUAGE plpgsql
IMMUTABLE
SET search_path = ''
AS $$
BEGIN
  IF val IS NULL OR pg_catalog.jsonb_typeof(val) IS DISTINCT FROM 'array' THEN
    RETURN FALSE;
  END IF;

  IF pg_catalog.jsonb_array_length(val) > 10 THEN
    RETURN FALSE;
  END IF;

  RETURN NOT EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_array_elements(val) AS elem
    WHERE pg_catalog.jsonb_typeof(elem) IS DISTINCT FROM 'object'
       OR NOT (elem ?& ARRAY['id', 'platform', 'label', 'url'])
       OR pg_catalog.jsonb_typeof(elem -> 'id') IS DISTINCT FROM 'string'
       OR COALESCE(pg_catalog.char_length(pg_catalog.btrim(elem ->> 'id')) NOT BETWEEN 1 AND 50, TRUE)
       OR pg_catalog.jsonb_typeof(elem -> 'platform') IS DISTINCT FROM 'string'
       OR COALESCE((elem ->> 'platform') NOT IN ('github', 'youtube', 'instagram', 'twitter', 'custom'), TRUE)
       OR pg_catalog.jsonb_typeof(elem -> 'label') IS DISTINCT FROM 'string'
       OR COALESCE(pg_catalog.char_length(pg_catalog.btrim(elem ->> 'label')) NOT BETWEEN 1 AND 40, TRUE)
       OR pg_catalog.jsonb_typeof(elem -> 'url') IS DISTINCT FROM 'string'
       OR COALESCE(pg_catalog.char_length(elem ->> 'url') NOT BETWEEN 8 AND 300, TRUE)
       OR COALESCE((elem ->> 'url') !~* '^https?://', TRUE)
       OR (
            (elem ? 'icon')
            AND pg_catalog.jsonb_typeof(elem -> 'icon') NOT IN ('null', 'string')
          )
       OR (
            pg_catalog.jsonb_typeof(elem -> 'icon') = 'string'
            AND COALESCE(pg_catalog.char_length(elem ->> 'icon') > 100, TRUE)
          )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.protect_profile_immutable_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'Profile id is immutable and cannot be modified.'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.haven_id IS DISTINCT FROM OLD.haven_id THEN
    RAISE EXCEPTION 'Profile haven_id is immutable and cannot be modified.'
      USING ERRCODE = '42501';
  END IF;

  NEW.created_at := OLD.created_at;
  NEW.handle := pg_catalog.lower(pg_catalog.btrim(NEW.handle));
  NEW.display_name := pg_catalog.btrim(NEW.display_name);

  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. public.profiles Table
--    1:1 extension of auth.users. Stores public/private profile metadata only
--    (never stores email addresses or password hashes).
--    `institution` maps cleanly to `UserProfile.organization` in TypeScript.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  haven_id     TEXT NOT NULL UNIQUE,
  handle       TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  bio          TEXT NOT NULL DEFAULT '',
  about_me     TEXT NOT NULL DEFAULT '',
  avatar_path  TEXT,
  cover_path   TEXT,
  location     TEXT,
  institution  TEXT,
  interests    JSONB NOT NULL DEFAULT '[]'::jsonb,
  social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_private   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT profiles_haven_id_format
    CHECK (haven_id ~ '^#HVN-[0-9]{5,}$'),
  CONSTRAINT profiles_handle_format
    CHECK (handle ~ '^[a-z0-9][a-z0-9._]{1,28}[a-z0-9]$'),
  CONSTRAINT profiles_display_name_length
    CHECK (char_length(btrim(display_name)) BETWEEN 1 AND 50),
  CONSTRAINT profiles_bio_length
    CHECK (char_length(bio) <= 280),
  CONSTRAINT profiles_about_me_length
    CHECK (char_length(about_me) <= 800),
  CONSTRAINT profiles_location_length
    CHECK (location IS NULL OR char_length(location) <= 80),
  CONSTRAINT profiles_institution_length
    CHECK (institution IS NULL OR char_length(institution) <= 80),
  CONSTRAINT profiles_avatar_path_scope
    CHECK (
      avatar_path IS NULL
      OR (
        char_length(avatar_path) <= 255
        AND avatar_path ~ ('^' || id::text || '/avatar\.(webp|png|jpe?g)$')
      )
    ),
  CONSTRAINT profiles_cover_path_scope
    CHECK (
      cover_path IS NULL
      OR (
        char_length(cover_path) <= 255
        AND cover_path ~ ('^' || id::text || '/cover\.(webp|png|jpe?g)$')
      )
    ),
  CONSTRAINT profiles_interests_valid_json
    CHECK (public.is_valid_interests_json(interests)),
  CONSTRAINT profiles_social_links_valid_json
    CHECK (public.is_valid_social_links_json(social_links))
);

CREATE UNIQUE INDEX IF NOT EXISTS profiles_handle_lower_uidx
  ON public.profiles (LOWER(handle));

CREATE INDEX IF NOT EXISTS profiles_is_private_idx
  ON public.profiles (is_private);

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER protect_profiles_immutable_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_immutable_columns();

-- ----------------------------------------------------------------------------
-- 4. Automatic Profile Provisioning Trigger on auth.users
--    SECURITY DEFINER with explicitly empty search_path.
--    Uses subtransaction unique_violation retry loop for concurrent handle safety.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_raw_meta         JSONB := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  v_display_name     TEXT;
  v_raw_handle       TEXT;
  v_clean_handle     TEXT;
  v_prefix           TEXT;
  v_candidate_handle TEXT;
  v_haven_id         TEXT;
  v_seq_val          BIGINT;
  v_uid_hex          TEXT;
  v_attempt          INTEGER := 0;
BEGIN
  -- 1. Derive validated display_name with safe fallbacks
  v_display_name := COALESCE(
    NULLIF(pg_catalog.btrim(v_raw_meta ->> 'display_name'), ''),
    NULLIF(pg_catalog.btrim(v_raw_meta ->> 'full_name'), ''),
    NULLIF(pg_catalog.btrim(v_raw_meta ->> 'name'), ''),
    NULLIF(pg_catalog.btrim(pg_catalog.split_part(COALESCE(NEW.email, ''), '@', 1)), ''),
    'HAVEN Explorer'
  );
  v_display_name := pg_catalog.left(v_display_name, 50);

  -- 2. Sanitize preferred handle from signup metadata or email prefix
  v_raw_handle := COALESCE(
    NULLIF(pg_catalog.btrim(v_raw_meta ->> 'handle'), ''),
    NULLIF(pg_catalog.btrim(v_raw_meta ->> 'username'), ''),
    NULLIF(pg_catalog.btrim(pg_catalog.split_part(COALESCE(NEW.email, ''), '@', 1)), ''),
    'explorer'
  );

  -- Strip leading '@', disallow unsupported characters, and remove edge punctuation
  v_raw_handle := pg_catalog.regexp_replace(pg_catalog.lower(v_raw_handle), '^@+', '');
  v_clean_handle := pg_catalog.regexp_replace(v_raw_handle, '[^a-z0-9._]', '', 'g');
  v_clean_handle := pg_catalog.regexp_replace(v_clean_handle, '^[._]+|[._]+$', '', 'g');

  IF v_clean_handle IS NULL OR pg_catalog.char_length(v_clean_handle) < 3 THEN
    v_clean_handle := 'haven_user';
  END IF;

  -- Enforce base length <= 30 while preserving clean alphanumeric ending
  v_clean_handle := pg_catalog.left(v_clean_handle, 30);
  v_clean_handle := pg_catalog.regexp_replace(v_clean_handle, '[._]+$', '', 'g');
  IF pg_catalog.char_length(v_clean_handle) < 3 THEN
    v_clean_handle := 'haven_user';
  END IF;

  -- 3. Generate immutable HAVEN ID atomically once per signup
  v_seq_val := pg_catalog.nextval('public.haven_id_seq');
  v_haven_id := '#HVN-' || v_seq_val::text;
  v_uid_hex := pg_catalog.replace(NEW.id::text, '-', '');

  -- 4. Transactional INSERT with savepoint retry on concurrent handle unique_violation
  LOOP
    IF v_attempt = 0 THEN
      -- Attempt 0: Preserve user's sanitized preferred handle when available
      v_candidate_handle := v_clean_handle;
    ELSIF v_attempt = 1 THEN
      v_prefix := pg_catalog.regexp_replace(pg_catalog.left(v_clean_handle, 20), '[._]+$', '', 'g');
      IF v_prefix IS NULL OR pg_catalog.char_length(v_prefix) < 1 THEN
        v_prefix := 'haven';
      END IF;
      v_candidate_handle := v_prefix || '_' || pg_catalog.substr(v_uid_hex, 1, 6);
    ELSIF v_attempt = 2 THEN
      v_prefix := pg_catalog.regexp_replace(pg_catalog.left(v_clean_handle, 16), '[._]+$', '', 'g');
      IF v_prefix IS NULL OR pg_catalog.char_length(v_prefix) < 1 THEN
        v_prefix := 'haven';
      END IF;
      v_candidate_handle := v_prefix || '_' || pg_catalog.substr(v_uid_hex, 1, 10);
    ELSIF v_attempt = 3 THEN
      v_candidate_handle := 'hvn_' || v_seq_val::text || '_' || pg_catalog.substr(v_uid_hex, 1, 6);
    ELSE
      v_candidate_handle := 'hvn_' || pg_catalog.substr(
        pg_catalog.md5(NEW.id::text || ':' || v_attempt::text || ':' || pg_catalog.clock_timestamp()::text),
        1,
        16
      );
    END IF;

    BEGIN
      INSERT INTO public.profiles (
        id,
        haven_id,
        handle,
        display_name,
        bio,
        about_me,
        interests,
        social_links,
        is_private
      )
      VALUES (
        NEW.id,
        v_haven_id,
        v_candidate_handle,
        v_display_name,
        '',
        '',
        '[]'::jsonb,
        '[]'::jsonb,
        FALSE
      );

      EXIT;
    EXCEPTION
      WHEN unique_violation THEN
        -- Idempotent exit if this auth.users.id already has a profile row
        IF EXISTS (SELECT 1 FROM public.profiles AS p WHERE p.id = NEW.id) THEN
          EXIT;
        END IF;

        v_attempt := v_attempt + 1;
        IF v_attempt >= 8 THEN
          RAISE EXCEPTION 'Unable to allocate unique profile handle for user % after % attempts', NEW.id, v_attempt
            USING ERRCODE = '23505';
        END IF;
    END;
  END LOOP;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS haven_on_auth_user_created ON auth.users;
CREATE TRIGGER haven_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 5. public.user_follows Table (Fans / Faves Graph)
--    Incoming rows (following_id = X) => Fans of X
--    Outgoing rows (follower_id = X)  => Faves followed by X
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_follows (
  follower_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT user_follows_pkey PRIMARY KEY (follower_id, following_id),
  CONSTRAINT user_follows_no_self_follow CHECK (follower_id <> following_id)
);

CREATE INDEX IF NOT EXISTS user_follows_following_id_idx
  ON public.user_follows (following_id, created_at DESC);

CREATE INDEX IF NOT EXISTS user_follows_follower_created_idx
  ON public.user_follows (follower_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 6. Row Level Security (Strict Policies for authenticated role only)
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

-- profiles SELECT: own profile or non-private profiles
CREATE POLICY "profiles_select_public_or_own"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR is_private = FALSE
  );

-- profiles UPDATE: own profile only (id & haven_id enforced immutable via trigger)
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Note: No client INSERT or DELETE policies on public.profiles.

-- user_follows SELECT: own incoming/outgoing relationships, or public-to-public
CREATE POLICY "user_follows_select_visible"
  ON public.user_follows
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = follower_id
    OR auth.uid() = following_id
    OR (
      EXISTS (
        SELECT 1
        FROM public.profiles AS p_follower
        WHERE p_follower.id = follower_id
          AND p_follower.is_private = FALSE
      )
      AND EXISTS (
        SELECT 1
        FROM public.profiles AS p_following
        WHERE p_following.id = following_id
          AND p_following.is_private = FALSE
      )
    )
  );

-- user_follows INSERT: only self-authored follows targeting existing public profiles
CREATE POLICY "user_follows_insert_own_to_public"
  ON public.user_follows
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = follower_id
    AND follower_id <> following_id
    AND EXISTS (
      SELECT 1
      FROM public.profiles AS target
      WHERE target.id = following_id
        AND target.is_private = FALSE
    )
  );

-- user_follows DELETE: only own outgoing follows
CREATE POLICY "user_follows_delete_own"
  ON public.user_follows
  FOR DELETE
  TO authenticated
  USING (auth.uid() = follower_id);

-- ----------------------------------------------------------------------------
-- 7. Explicit Database API Grants (Minimum Required Privileges)
-- ----------------------------------------------------------------------------
REVOKE ALL ON SCHEMA public FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA public TO authenticated, service_role;

-- profiles: SELECT + UPDATE only for authenticated; zero anon access
REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;

-- user_follows: SELECT + INSERT + DELETE for authenticated; zero anon access
REVOKE ALL ON TABLE public.user_follows FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.user_follows TO authenticated;
GRANT ALL ON TABLE public.user_follows TO service_role;

-- sequence: completely restricted from client roles
REVOKE ALL ON SEQUENCE public.haven_id_seq FROM PUBLIC, anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.haven_id_seq TO service_role;

-- functions: trigger functions are never directly executable by clients;
-- pure CHECK-constraint validators require EXECUTE for authenticated DML evaluation.
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_profile_immutable_columns() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.is_valid_interests_json(JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_valid_interests_json(JSONB) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.is_valid_social_links_json(JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_valid_social_links_json(JSONB) TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 8. Private Storage Buckets & Storage Object RLS
--    Buckets: `avatars` (2 MB max) and `covers` (5 MB max), both private.
--    Object path layout: {auth.uid()}/avatar.webp or {auth.uid()}/cover.webp
--    (also allowing .jpg/.jpeg/.png matching allowed_mime_types).
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'avatars',
    'avatars',
    FALSE,
    2097152,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'covers',
    'covers',
    FALSE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE
SET
  public             = EXCLUDED.public,
  file_size_limit    = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage SELECT: own folder OR owner profile is public (never private profiles).
-- Strict per-bucket canonical filenames enforced across both owner and public branches.
CREATE POLICY "storage_avatars_covers_select_public_or_own"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    pg_catalog.array_length(storage.foldername(name), 1) = 1
    AND (
      (
        bucket_id = 'avatars'
        AND name ~ ('^' || (storage.foldername(name))[1] || '/avatar\.(webp|png|jpe?g)$')
      )
      OR (
        bucket_id = 'covers'
        AND name ~ ('^' || (storage.foldername(name))[1] || '/cover\.(webp|png|jpe?g)$')
      )
    )
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (
        SELECT 1
        FROM public.profiles AS p
        WHERE p.id::text = (storage.foldername(name))[1]
          AND p.is_private = FALSE
      )
    )
  );

-- Storage INSERT: own folder and exact canonical filename only
CREATE POLICY "storage_avatars_insert_own"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ ('^' || auth.uid()::text || '/avatar\.(webp|png|jpe?g)$')
  );

CREATE POLICY "storage_covers_insert_own"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'covers'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ ('^' || auth.uid()::text || '/cover\.(webp|png|jpe?g)$')
  );

-- Storage UPDATE: replace only own avatar/cover path
CREATE POLICY "storage_avatars_update_own"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ ('^' || auth.uid()::text || '/avatar\.(webp|png|jpe?g)$')
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ ('^' || auth.uid()::text || '/avatar\.(webp|png|jpe?g)$')
  );

CREATE POLICY "storage_covers_update_own"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'covers'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ ('^' || auth.uid()::text || '/cover\.(webp|png|jpe?g)$')
  )
  WITH CHECK (
    bucket_id = 'covers'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND name ~ ('^' || auth.uid()::text || '/cover\.(webp|png|jpe?g)$')
  );

-- Storage DELETE: delete only own canonical files in avatars/covers
CREATE POLICY "storage_avatars_covers_delete_own"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    pg_catalog.array_length(storage.foldername(name), 1) = 1
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND (
      (
        bucket_id = 'avatars'
        AND name ~ ('^' || auth.uid()::text || '/avatar\.(webp|png|jpe?g)$')
      )
      OR (
        bucket_id = 'covers'
        AND name ~ ('^' || auth.uid()::text || '/cover\.(webp|png|jpe?g)$')
      )
    )
  );

COMMIT;
