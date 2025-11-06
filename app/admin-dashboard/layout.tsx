import AdminSideBar from "@/components/admin/admin-dashboard/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // const supabase = await createClient();

  // const { data, error } = await supabase.auth.getClaims();
  // console.log(data?.claims);

  // if (error || !data?.claims || data.claims.user_role !== "admin") {
  //   redirect("/auth/login");
  // }
  const data = {
    claims: {
      sub: "sub",
      email: "example@example.com",
    },
  };
  return (
    <main className="grid grid-cols-[1fr,8fr]">
      <div className="flex-shrink-0">
        <AdminSideBar
          name={data?.claims.sub || "Name"}
          email={data?.claims.sub || "Nothing"}
        />
      </div>

      <div className="flex-1">{children}</div>
    </main>
  );
}
