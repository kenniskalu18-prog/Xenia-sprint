import { createClient } from "@supabase/supabase-js";

/** For password recovery only. The link in the email must work in whatever browser opens it (a phone mail app is not the browser
 * that asked), so this client uses the flow that puts the one-time session in the link itself, and keeps nothing on the device. */
export const recoveryClient = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
