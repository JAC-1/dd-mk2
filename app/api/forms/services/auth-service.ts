import { createClient } from "@/lib/supabase/server";

export async function authenticateUser() {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getClaims();

  if (authError || !authData?.claims?.sub) {
    return { error: "Unauthorized" };
  }

  return {
    userId: authData.claims.sub,
    email: authData.claims.email || "",
  };
}
