import AdminSideBar from '@/components/admin/admin-dashboard/sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { requireUserSession } from '@/lib/auth/require-user';
import Header from './header';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUserSession(['admin']);

  return (
    <SidebarProvider
      className="relative"
      style={
        {
          '--sidebar-width': '20vw',
          '--sidebar-width-icon': '0px',
        } as React.CSSProperties
      }
    >
      <AdminSideBar
        name={user.user_metadata?.name ?? 'Admin'}
        email={user.email ?? 'admin@placeholder'}
      />
      <SidebarInset className="lg:peer-data-[state=expanded]:absolute lg:peer-data-[state=expanded]:left-[var(--sidebar-width)] lg:peer-data-[state=expanded]:w-[calc(100%-var(--sidebar-width))] lg:peer-data-[state=collapsed]:static lg:peer-data-[state=collapsed]:w-full">
        <Header />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
