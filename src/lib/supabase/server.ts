import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { getSupabasePublicEnv } from "./env";

/**
 * Creates a request-scoped server Supabase client bound to Next.js cookies.
 * Always call per request; never cache across requests.
 */
export function createClient() {
  const { url, publishableKey } = getSupabasePublicEnv();
  const cookieStore = cookies();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a read-only Server Component; middleware handles session refresh cookies.
        }
      },
    },
  });
}
