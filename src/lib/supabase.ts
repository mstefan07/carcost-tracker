import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface SupabaseEnvStatus {
  configured: boolean;
  missing: string[];
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseEnvStatus(): SupabaseEnvStatus {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const missing = [
    isUsableEnvValue(url) ? undefined : "NEXT_PUBLIC_SUPABASE_URL",
    isUsableEnvValue(anonKey) ? undefined : "NEXT_PUBLIC_SUPABASE_ANON_KEY"
  ].filter(Boolean) as string[];

  return {
    configured: missing.length === 0,
    missing
  };
}

export function isSupabaseConfigured() {
  return getSupabaseEnvStatus().configured;
}

export function getSupabaseBrowserClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!browserClient) {
    browserClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
    );
  }

  return browserClient;
}

function isUsableEnvValue(value?: string) {
  if (!value) {
    return false;
  }

  const normalized = value.trim();
  return (
    normalized.length > 12 &&
    !normalized.includes("your-") &&
    !normalized.includes("example") &&
    !normalized.includes("placeholder")
  );
}

