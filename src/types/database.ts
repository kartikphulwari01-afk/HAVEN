export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

/**
 * Generated Supabase Database types placeholder.
 *
 * Replace this file automatically using the Supabase CLI once schemas/migrations
 * are applied to `HAVEN-DEV`:
 *   npm run db:types
 */
export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
