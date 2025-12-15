import { requireUserSession } from '@/lib/auth/require-user';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Require student role authentication
  await requireUserSession(['student']);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header with Guide and Help buttons */}
      <header className="flex justify-end items-center p-4">
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors font-medium">
            Guide
          </button>
          <button className="text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2">
            Help
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer with copyright */}
      <footer className="w-full text-center py-8 text-sm text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} Dream Docs. All rights
          reserved.
        </p>
      </footer>
    </div>
  );
}
