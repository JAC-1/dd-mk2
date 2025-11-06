import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSideBar from "@/components/admin/admin-dashboard/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: authData, error } = await supabase.auth.getUser();
  console.log(authData);

  if (error || !authData?.user) {
    redirect("/auth/login");
  }

  const userRole = authData.user.user_metadata?.role as string | undefined;
  if (userRole !== "admin") {
    redirect("/auth/login");
  }

  return (
    <main className="grid grid-cols-[1fr,8fr]">
      <div className="flex-shrink-0">
        <AdminSideBar
          name={"Nothing"}
          email={authData.user.email || "Nothing"}
        />
      </div>

      <div className="grid-cols-1">{children}</div>
    </main>
  );
}
