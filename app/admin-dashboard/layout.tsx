import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSideBar from "@/components/admin/admin-dashboard/sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import Header from "./header";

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
    <SidebarProvider
      className="relative"
      style={
        {
          "--sidebar-width": "20vw",
          "--sidebar-width-icon": "0px",
        } as React.CSSProperties
      }
    >
      <AdminSideBar name={"Nothing"} email={authData.user.email || "Nothing"} />
      <SidebarInset className="lg:peer-data-[state=expanded]:absolute lg:peer-data-[state=expanded]:left-[var(--sidebar-width)] lg:peer-data-[state=expanded]:w-[calc(100%-var(--sidebar-width))] lg:peer-data-[state=collapsed]:static lg:peer-data-[state=collapsed]:w-full">
      <Header />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
