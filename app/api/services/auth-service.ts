import { createClient } from "@/lib/supabase/server";

export async function authenticateUser() {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData?.user?.id) {
    return { error: "Unauthorized" };
  }

  const userRole = authData.user.user_metadata?.role as string | undefined;

  return {
    userId: authData.user.id,
    email: authData.user.email || "",
    userRole: userRole || null,
  };
}
