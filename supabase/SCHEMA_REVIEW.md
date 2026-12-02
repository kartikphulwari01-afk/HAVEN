# HAVEN 1.0 — Schema Review: `20261202030936_profiles_and_security.sql`

> **Migration Path:** [`supabase/migrations/20261202030936_profiles_and_security.sql`](file:///c:/project/HAVEN/supabase/migrations/20261202030936_profiles_and_security.sql)  
> **Target Project:** `HAVEN-DEV` (`hvfvvjxseuwoihdpixhy`)  
> **Status:** Prepared locally for human review — **NOT pushed or applied to remote database.**

---

## 1. Tables & Purpose

### 1.1 `public.profiles`
Stores authenticated HAVEN user profile identity, bio/about details, private storage object paths, interests, social links, and account privacy state in a strict 1:1 relationship with `auth.users`. Authentication secrets, passwords, and emails remain strictly inside `auth.users`.

| Column | Type | Null / Default | Constraints & Purpose |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | FK to `auth.users(id) ON DELETE CASCADE`. Immutable once created. |
| `haven_id` | `TEXT` | `NOT NULL UNIQUE` | Immutable public identifier formatted `#HVN-<digits>` (starts 5-digit `#HVN-10000`). |
| `handle` | `TEXT` | `NOT NULL UNIQUE` | Canonical lowercase handle without `@`, strictly `3..30` chars (`^[a-z0-9][a-z0-9._]{1,28}[a-z0-9]$`), plus unique index on `LOWER(handle)`. |
| `display_name` | `TEXT` | `NOT NULL` | Trimmed display name (`1..50` chars). |
| `bio` | `TEXT` | `NOT NULL DEFAULT ''` | Short profile headline (`<= 280` chars; maps to `UserProfile.bio`). |
| `about_me` | `TEXT` | `NOT NULL DEFAULT ''` | Extended About Me section (`<= 800` chars; maps to `UserProfile.about`). |
| `avatar_path` | `TEXT` | `NULL` | Relative storage path inside `avatars` bucket matching `{id}/avatar.(webp\|png\|jpg\|jpeg)` (never a temporary signed URL). |
| `cover_path` | `TEXT` | `NULL` | Relative storage path inside `covers` bucket matching `{id}/cover.(webp\|png\|jpg\|jpeg)`. |
| `location` | `TEXT` | `NULL` | Optional location string (`<= 80` chars). |
| `institution` | `TEXT` | `NULL` | Optional school/organization (`<= 80` chars; maps to `UserProfile.organization`). |
| `interests` | `JSONB` | `NOT NULL DEFAULT '[]'` | Validated JSON string array (`<= 20` tags, `1..40` trimmed chars each). |
| `social_links` | `JSONB` | `NOT NULL DEFAULT '[]'` | Validated JSON array of `SocialLink` objects (`<= 10` items; `platform` ∈ `github\|youtube\|instagram\|twitter\|custom`; `url` must start with `http://` or `https://`). |
| `is_private` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Controls visibility of profile row, follow graph edges, and `avatars`/`covers` storage objects to unrelated users. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Account profile creation timestamp (preserved immutable on update). |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Automatically refreshed on every `UPDATE` via `handle_updated_at()`. |

### 1.2 `public.user_follows`
Directed social graph representing HAVEN's **Fans** and **Faves** relationships without duplicate edges or self-follows:
- **Fans** of user `U` = incoming rows where `following_id = U`.
- **Faves** of user `U` = outgoing rows where `follower_id = U`.

| Column | Type | Constraints & Purpose |
| :--- | :--- | :--- |
| `follower_id` | `UUID NOT NULL` | FK → `public.profiles(id) ON DELETE CASCADE`. Part of composite PK. |
| `following_id` | `UUID NOT NULL` | FK → `public.profiles(id) ON DELETE CASCADE`. Part of composite PK. |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT NOW()` | Edge creation timestamp. |

- **Constraints**: Composite `PRIMARY KEY (follower_id, following_id)` prevents duplicate follows; `CHECK (follower_id <> following_id)` prevents self-follow.
- **Indexes**: `user_follows_following_id_idx (following_id, created_at DESC)` for fast Fans queries; `user_follows_follower_created_idx (follower_id, created_at DESC)` for fast Faves queries.

---

## 2. HAVEN ID Generation Strategy & Growth Notes

- **Sequence**: `public.haven_id_seq` (`AS BIGINT`, `START WITH 10000`, `MINVALUE 10000`, `INCREMENT BY 1`, `NO MAXVALUE`).
- **Format**: `'#HVN-' || nextval('public.haven_id_seq')::text` → `#HVN-10000`, `#HVN-10001`, etc.
- **Concurrency Safety**: PostgreSQL `nextval()` is atomic across concurrent signups — zero retry loops or collision races.
- **Finite 5-Digit Initial Namespace**: 5 digits (`10000..99999`) accommodate **90,000** unique users. Once `haven_id_seq` reaches `100000`, the regex `^#HVN-[0-9]{5,}$` and `NO MAXVALUE` allow seamless expansion (`#HVN-100000`, 6+ digits) rather than failing signups or reusing deleted IDs.
- **Immutability**: Client roles have zero privileges on `haven_id_seq`, and `protect_profile_immutable_columns()` raises SQLSTATE `42501` if any `UPDATE` tries to change `id` or `haven_id`.
- **Privacy Note**: HAVEN IDs are public social identifiers (used for sharing/lookup like `@handle`), **not** authentication secrets or authorization tokens.

---

## 3. Trigger Execution Flow & Concurrent Handle Allocation

1. **Signup (`auth.users` `AFTER INSERT` trigger `haven_on_auth_user_created` → `public.handle_new_user()`)**:
   - Uses a HAVEN-specific trigger name (`haven_on_auth_user_created`) so unrelated triggers on `auth.users` are never touched.
   - Runs transactionally with the `auth.users` insert under `SECURITY DEFINER` and `SET search_path = ''` (all objects fully schema-qualified).
   - Ignores any privileged or spoofed metadata fields (`haven_id`, `is_verified`, `role`).
   - Resolves `display_name` from `display_name` / `full_name` / `name` metadata → email prefix → `'HAVEN Explorer'`.
   - Consumes `nextval('public.haven_id_seq')` **once** atomically before handle insertion so `#HVN-xxxxx` is never wasted on handle retries.
   - **Concurrent-Safe Handle Allocation Algorithm**:
     - Sanitizes the preferred handle from metadata (`handle`/`username`) or email prefix: lowercased, stripped of leading `@` and disallowed characters, trimmed of leading/trailing `.` / `_`, clamped cleanly to `3..30` alphanumeric-bounded chars (falling back to `'haven_user'`).
     - Executes an actual `INSERT INTO public.profiles` inside a PL/pgSQL `BEGIN ... EXCEPTION WHEN unique_violation THEN ... END;` subtransaction savepoint loop (up to 8 attempts) rather than relying on non-atomic `IF EXISTS` checks:
       - **Attempt 0**: Tries the exact sanitized preferred handle (`v_clean_handle`).
       - **Attempt 1**: `{sanitized_prefix<=20}_{uuid_hex6}` (`<= 27` chars).
       - **Attempt 2**: `{sanitized_prefix<=16}_{uuid_hex10}` (`<= 27` chars).
       - **Attempt 3**: `hvn_{haven_seq}_{uuid_hex6}` (sequence + UUID entropy).
       - **Attempts 4–7**: `hvn_{md5(user_id || ':' || attempt || ':' || clock_timestamp())[1..16]}` (`20` chars), handling collisions even if a prior fallback handle was already claimed.
     - On `unique_violation`: if `profiles.id = NEW.id` already exists, exits cleanly (idempotent); otherwise rolls back only the inner savepoint and advances `v_attempt` without failing the outer `auth.users` signup transaction.
   - `EXECUTE` on `handle_new_user()` is revoked from `PUBLIC`, `anon`, and `authenticated`.
2. **Profile Update (`public.profiles` `BEFORE UPDATE`)**:
   - `protect_profile_immutable_columns()` runs first: rejects `id` or `haven_id` mutation (`42501`), preserves `created_at`, trims `display_name`, and lowercases `handle`.
   - `handle_updated_at()` sets `NEW.updated_at = pg_catalog.now()`.
   - Table `CHECK` constraints validate final normalized values (same `3..30` handle rule for both generated and manually updated handles).

---

## 4. RLS Policy Matrix

RLS is explicitly enabled on `public.profiles` and `public.user_follows`, scoped strictly to `authenticated` (zero `USING (true)` policies, zero `anon` policies).

| Table / Target | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
| :--- | :--- | :--- | :--- | :--- |
| **`public.profiles`** | Own row (`auth.uid() = id`) OR `is_private = FALSE` | **Blocked** for client API (trigger-only) | Own row only (`auth.uid() = id`); `id`/`haven_id` immutable | **Blocked** for client API (future workflow) |
| **`public.user_follows`** | Own incoming/outgoing rows, OR both endpoints have `is_private = FALSE` | Own follow (`auth.uid() = follower_id`), non-self, target exists & `is_private = FALSE` | Not applicable (no grant) | Own outgoing edge only (`auth.uid() = follower_id`) |
| **`storage.objects` (`avatars`, `covers`)** | Own folder `{auth.uid()}/...` OR owner profile has `is_private = FALSE`; strictly `avatars` → `avatar.*` and `covers` → `cover.*` | Own folder + canonical filename (`avatar.*` / `cover.*`) | Own folder + canonical filename (`USING` & `WITH CHECK`) | Own folder + strict per-bucket canonical filename (`avatar.*` / `cover.*`) |

> **No Circular Recursion**: `profiles` `SELECT` depends solely on `auth.uid() = id OR is_private = FALSE` and never queries `user_follows`, so `user_follows` and `storage.objects` policies safely subquery `public.profiles`.

---

## 4A. Profile Privacy Decision (Confirmed)

**Confirmed Product Decision:** **New HAVEN accounts are PUBLIC (`is_private = FALSE`) by default.**

1. **Schema Default & Signup Trigger**: `public.profiles.is_private` keeps `BOOLEAN NOT NULL DEFAULT FALSE`, and `public.handle_new_user()` explicitly inserts `is_private = FALSE` for every newly registered account.
2. **User Privacy Control**: Authenticated users can switch between public (`is_private = FALSE`) and private (`is_private = TRUE`) at any time by updating their own `public.profiles` row via future profile privacy settings (`profiles_update_own` policy).
3. **Preserved RLS & Storage Visibility**:
   - All existing `public.profiles`, `public.user_follows`, and `storage.objects` (`avatars`, `covers`) RLS policies remain unchanged.
   - Switching to `is_private = TRUE` hides the user's `profiles` row, non-self `user_follows` edges, and `avatars`/`covers` storage objects from unrelated authenticated users, and blocks new `user_follows` inserts targeting that profile until the future follow-request workflow is introduced.
4. **Definition of "Public" in HAVEN**:
   - **"Public" means visible to authenticated HAVEN users (`TO authenticated`), NOT anonymously accessible to the open internet.**
   - On `public.profiles` and `public.user_follows`, `anon` and `PUBLIC` have zero SQL grants and zero RLS policies.
   - On `storage.objects` and `storage.buckets`, read-only inspection of `HAVEN-DEV` confirms `anon` retains Supabase's platform-default table ACL (`arwd`), while `rls_enabled = true`. Anonymous access to `avatars` and `covers` is blocked by **private bucket settings (`public = FALSE`)** and **RLS** (zero `anon` policies; all policies scoped exclusively `TO authenticated`).
5. **Row-Level Field Visibility Scope**:
   - The current `profiles_select_public_or_own` `SELECT` policy exposes the full permitted `public.profiles` row when `is_private = FALSE`, **including `location`, `institution`, `interests`, and `social_links`** (as well as `id`, `haven_id`, `handle`, `display_name`, `bio`, `about_me`, `avatar_path`, `cover_path`, `created_at`, and `updated_at`; email addresses and passwords are never stored in `public.profiles`).
   - **No field-level privacy controls** (column-level ACLs or split private/public sub-tables) are added in this migration.

---

## 5. Explicit Database API Grants

- `SCHEMA public`: `REVOKE ALL FROM PUBLIC, anon`; `GRANT USAGE TO authenticated, service_role`.
- `public.profiles`: `GRANT SELECT, UPDATE TO authenticated`; `GRANT ALL TO service_role`; `anon` has zero access.
- `public.user_follows`: `GRANT SELECT, INSERT, DELETE TO authenticated`; `GRANT ALL TO service_role`; `anon` has zero access.
- `public.haven_id_seq`: `REVOKE ALL FROM PUBLIC, anon, authenticated`; `GRANT USAGE, SELECT TO service_role` only.
- Functions (Least-Privilege):
  - Trigger functions (`public.handle_new_user()`, `public.handle_updated_at()`, `public.protect_profile_immutable_columns()`): `EXECUTE` revoked from `PUBLIC, anon, authenticated` (triggers execute during DML without granting client RPC calls).
  - Pure `CHECK`-constraint validators (`public.is_valid_interests_json(JSONB)`, `public.is_valid_social_links_json(JSONB)`): `EXECUTE` revoked from `PUBLIC, anon`, and granted to `authenticated, service_role` because PostgreSQL evaluates table `CHECK` constraints under the DML caller's privileges during `UPDATE`.

---

## 6. Storage Buckets, Privileges & Privacy

Two **private** buckets (`public = FALSE`) are configured in `storage.buckets`:
- **`avatars`**: `2 MB` (`2097152` bytes) limit; MIME types `image/jpeg`, `image/png`, `image/webp`. Canonical object path: `{auth.uid()}/avatar.webp` (also `.png`/`.jpg`/`.jpeg`).
- **`covers`**: `5 MB` (`5242880` bytes) limit; MIME types `image/jpeg`, `image/png`, `image/webp`. Canonical object path: `{auth.uid()}/cover.webp` (also `.png`/`.jpg`/`.jpeg`).

### Verified Storage Privileges on `HAVEN-DEV` (Read-Only Inspection)
- **Owner & RLS**: Both `storage.buckets` and `storage.objects` are owned by `supabase_storage_admin` with `relrowsecurity = true` (`rls_enabled = true`).
- **Existing ACLs**: `pg_class.relacl` shows `{supabase_storage_admin=a*r*w*d*D*x*t*m*, service_role=arwdDxtm, authenticated=arwd, anon=arwd, postgres=a*r*w*d*D*x*t*m*}`, plus `USAGE` on schema `storage` for `anon` and `authenticated`.
- **Why Storage Table ACLs Are Not Modified**: We do **not** run `REVOKE ALL ON storage.objects FROM anon` or `ALTER TABLE storage.objects` because `storage` tables are managed by `supabase_storage_admin` — mutating platform-level ACLs on `storage` tables can conflict with Supabase Storage internal API operations or break future public buckets. Instead, anonymous access to `avatars` and `covers` is strictly denied by `public = FALSE` + RLS (`TO authenticated` only), and authenticated `SELECT`/`INSERT`/`UPDATE`/`DELETE` are restricted per bucket (`avatars` → `avatar.*`, `covers` → `cover.*`) and per user UUID folder. Clients resolve authorized images via short-lived signed URLs (`supabase.storage.from(bucket).createSignedUrl(path, ttl)`).

---

## 7. Future Private-Profile Follow Requests Architecture

Currently, `user_follows` `INSERT` explicitly blocks following rows where target `is_private = TRUE`. In a later milestone:
1. Add `public.follow_requests (requester_id, target_id, status ['pending'|'accepted'|'declined'], created_at)` with RLS so requesters create pending requests and targets accept/decline.
2. Accepting a request executes a `SECURITY DEFINER` RPC (or service transaction) that verifies target ownership, marks the request accepted, and inserts the edge into `public.user_follows`.
3. Optionally update `profiles` / `storage.objects` `SELECT` policies to also allow accepted followers to view a private user's profile and avatar/cover paths.

---

## 8. TypeScript ↔ Database Mapping Decisions (`src/types/profile.ts`)

| TypeScript (`UserProfile`) | PostgreSQL (`public.profiles`) | Notes / Decisions |
| :--- | :--- | :--- |
| `id` | `id` | 1:1 UUID matching `auth.users.id`. |
| `havenId` | `haven_id` | `#HVN-xxxxx` mapped directly. |
| `handle` | `handle` | Stored in DB **without** `@` (lowercase `[a-z0-9._]`) for clean URLs & lookups; UI adapter prepends `@` (e.g., `@${row.handle}`). |
| `name` | `display_name` | Column renamed `display_name` per Milestone A2 spec; service mapper bridges `name ↔ display_name`. |
| `bio` | `bio` | Short profile headline (`<= 280` chars). |
| `about` | `about_me` | Longer About Me content (`<= 800` chars; kept distinct from `bio`). |
| `avatar`, `coverImage` | `avatar_path`, `cover_path` | DB stores canonical storage path; UI hydration generates short-lived signed URLs from private `avatars`/`covers` buckets (or default static asset fallback when null). |
| `location` | `location` | Direct nullable text (`<= 80` chars). |
| `organization` | `institution` | Mapped cleanly (`organization ↔ institution`). |
| `interests` | `interests` (`JSONB`) | Mapped 1:1 to `string[]` (validated array of up to 20 tags). |
| `links` | `social_links` (`JSONB`) | Mapped 1:1 to `SocialLink[]` (`{ id, platform, label, url, icon? }`). |
| `createdAt` (`joinDate`) | `created_at` | UI formats `Joined MMM YYYY` from `created_at`. |
| *(New)* | `is_private` | Boolean privacy flag controlling visibility in RLS & Storage. |
| `stats`, `badges`, `streaks`, `currently`, `pinnedProject`, `isVerified`, `presence` | *(Deferred to future migrations)* | `stats.fansNumeric` and `stats.favesCount` will be derived/aggregated from `public.user_follows`; `isVerified`, `badges`, `streaks`, `currently`, `pinnedProject`, and `presence` belong in dedicated upcoming migrations (`user_presence`, `badges`, `posts`, etc.). |

---

## 9. Unresolved Concerns & Questions for Review Before `db push`

1. **Bio & About Me Character Ceiling**: `EditProfileModal.tsx` does not set HTML `maxLength` attributes on its `bio` or `about` textareas; `public.profiles` enforces `bio <= 280` and `about_me <= 800` chars. When Milestone C wires form saving, mirror those `maxLength` hints in the client form validation (`zod`).
2. **Handle Period/Underscore Policy vs. Username Rules**: `profiles_handle_format` enforces `^[a-z0-9][a-z0-9._]{1,28}[a-z0-9]$` (`3..30` chars, no `@` stored in DB). If stricter rules (e.g., disallowing consecutive `..`) are desired later, verify before pushing.
3. **Storage Overwrite Filename Extension Swap**: Because canonical paths include the extension (`{auth.uid()}/avatar.webp`, `.png`, `.jpg`), if a user first uploads `.png` and later uploads `.webp`, both objects would coexist unless the client normalizes uploads to `.webp` or deletes prior extensions on upload. Normalizing uploads to `.webp` (or cleaning previous extension on replace) is recommended in Milestone C.
4. **Remote `auth.users` Signup Metadata Contract**: Milestone B signup flows should pass `options.data: { display_name, handle }` into `supabase.auth.signUp()` so `handle_new_user()` populates the user's chosen handle immediately instead of deriving from their email prefix.
