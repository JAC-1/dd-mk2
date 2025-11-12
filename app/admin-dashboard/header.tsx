"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { useIsLargeScreen } from "@/hooks/use-mobile";

export default function Header() {
  const isLarge = useIsLargeScreen();

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2 px-4">
        {!isLarge && <SidebarTrigger className="-ml-1" />}
        <Separator
          orientation="vertical"
          className="mr-2 data-[orientation=vertical]:h-4"
        />
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-semibold">Admin Dashboard</h1>
        </div>
      </div>
    </header>
  );
}

