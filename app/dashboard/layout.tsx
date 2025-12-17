import { LogoutButton } from '@/components/logout-button';
import { Button } from '@/components/ui/button';
import { requireUserSession } from '@/lib/auth/require-user';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Require student or parent role authentication
  await requireUserSession(["student", "parent"]);

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Header with Guide and Help buttons */}
      <header className="flex justify-end items-center p-4">
        <div className="flex gap-2">
          <Button>
            Guide
          </Button>
          <Button variant="ghost">
            Help
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer with copyright and logout */}
      <footer className="w-full py-8">
        <div className="flex justify-between items-center px-6">
          <div>
            <LogoutButton />
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Dream Docs. All rights
            reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
