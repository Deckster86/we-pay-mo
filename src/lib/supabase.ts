import { createClient } from "@supabase/supabase-js";

declare global {
  interface ImportMeta {
    readonly env: Record<string, string | undefined>;
  }
}

// Vite replaces import.meta.env.VITE_... statically at build time.
// We provide fallback strings so that createClient does not crash if they are empty or unbound.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ? String(import.meta.env.VITE_SUPABASE_URL).trim() : "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ? String(import.meta.env.VITE_SUPABASE_ANON_KEY).trim() : "";

console.log("[Supabase Diagnostic] Loaded URL (length):", supabaseUrl ? `${supabaseUrl.substring(0, 15)}... (${supabaseUrl.length})` : "MISSING/EMPTY");
console.log("[Supabase Diagnostic] Loaded Anon Key (length):", supabaseAnonKey ? `*** (${supabaseAnonKey.length})` : "MISSING/EMPTY");

// Safe client registration using fallback URL of the correct format if variables are not yet present.
// This prevents direct uncaught "supabaseUrl is required" crash during initial app load in unconfigured environments.
const targetUrl = supabaseUrl || "https://hpvfflwgwctkkrndrvuz.supabase.co";
const targetKey = supabaseAnonKey || "placeholder-anon-key";

export const supabase = createClient(targetUrl, targetKey);
