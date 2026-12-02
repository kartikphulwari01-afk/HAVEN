/**
 * Public Supabase environment configuration validator.
 *
 * Reads ONLY Next.js public browser-safe variables (`NEXT_PUBLIC_*`) using
 * literal dot-notation so Next.js SWC can inline them in browser bundles.
 * Never falls back to mock or placeholder credentials.
 */
export interface SupabasePublicEnv {
  url: string;
  publishableKey: string;
}

export function getSupabasePublicEnv(): SupabasePublicEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url) {
    throw new Error(
      "[HAVEN Supabase Config Error] Missing NEXT_PUBLIC_SUPABASE_URL in .env.local. " +
        "Set it to your HAVEN-DEV Supabase project URL."
    );
  }

  if (!publishableKey) {
    throw new Error(
      "[HAVEN Supabase Config Error] Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local. " +
        "Set it to your HAVEN-DEV Supabase publishable key."
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error(
      "[HAVEN Supabase Config Error] NEXT_PUBLIC_SUPABASE_URL is not a valid URL."
    );
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error(
      "[HAVEN Supabase Config Error] NEXT_PUBLIC_SUPABASE_URL must use http or https."
    );
  }

  return { url, publishableKey };
}
