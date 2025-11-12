import { AppSidebar } from "@/components/admin/admin-dashboard/sidebar-construct";

interface DashboardProps {
  name: string;
  email: string;
}

export default function AdminSideBar({ name, email }: DashboardProps) {
  return <AppSidebar name={name} email={email} />;
}
