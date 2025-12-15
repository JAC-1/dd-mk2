import LoginForm from "@/components/login-form";
import { getRoleHomePath } from "@/lib/auth/role-home";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Page() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (authData?.user) {
    const role = authData.user.user_metadata?.role as string | undefined;
    redirect(getRoleHomePath(role));
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  );
}
