import { createClient } from "@supabase/supabase-js";

// Retrieve keys with optional environment variables
export const supabaseUrl = 
  (import.meta as any).env?.VITE_SUPABASE_URL || 
  (import.meta as any).env?.NEXT_PUBLIC_SUPABASE_URL || 
  "";
export const supabaseAnonKey = 
  (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 
  (import.meta as any).env?.NEXT_PUBLIC_SUPABASE_ANON_KEY || 
  (import.meta as any).env?.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "";

// Validate if they are actual configured keys (not empty, not placeholders)
export const isSupabaseConfigured = 
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== "YOUR_SUPABASE_URL" && 
  supabaseAnonKey !== "YOUR_SUPABASE_ANON_KEY" &&
  supabaseAnonKey !== "your-anon-key";

// Safe client exporter
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Helper to sign up a team member without affecting the active logged-in session of the admin/owner
export async function signUpWithoutSession(email: string, role: string, name: string, phone?: string) {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }
  
  // Create a non-session-persisting client
  const tempClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false }
  });
  
  // Generate a random temporary password
  const tempPassword = `WelcomeTemp${Math.random().toString(36).substr(2, 6).toUpperCase()}2026!`;
  
  const { data, error } = await tempClient.auth.signUp({
    email: email.trim(),
    password: tempPassword,
    options: {
      data: {
        name: name.trim(),
        role: role
      }
    }
  });
  
  return { data, error, tempPassword };
}
