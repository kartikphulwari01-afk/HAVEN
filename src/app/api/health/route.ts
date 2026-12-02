import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/health
 * Safe readiness check confirming Supabase SSR client initialization and
 * environment configuration without exposing any secret or credential values.
 */
export async function GET() {
  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getSession();

    return NextResponse.json(
      {
        status: "ok",
        service: "haven-backend-foundation",
        supabase: {
          envConfigured: true,
          clientInitialized: true,
          sessionChecked: !error,
          hasActiveSession: Boolean(data?.session),
        },
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Supabase initialization check failed.";

    return NextResponse.json(
      {
        status: "error",
        service: "haven-backend-foundation",
        error: message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
