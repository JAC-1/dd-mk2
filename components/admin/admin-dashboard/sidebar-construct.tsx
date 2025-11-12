"use client";

import * as React from "react";
import { IconInnerShadowTop, IconDashboard, IconUsers, IconFolder, IconListDetails, IconSettings, IconHelp, IconSearch } from "@tabler/icons-react";

import { NavMain } from "@/components/admin/admin-dashboard/nav-main";
import { NavSecondary } from "@/components/admin/admin-dashboard/nav-secondary";
import { NavUser } from "@/components/admin/admin-dashboard/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { AnimateText } from "@/components/ui/animate-text";

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/admin-dashboard",
      icon: IconDashboard,
    },
    {
      title: "Students",
      url: "/admin-dashboard/students",
      icon: IconUsers,
    },
    {
      title: "Programs",
      url: "/admin-dashboard/programs",
      icon: IconFolder,
    },
    {
      title: "Forms",
      url: "/admin-dashboard/forms",
      icon: IconListDetails,
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "#",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "#",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "#",
      icon: IconSearch,
    },
  ],
};

export function AppSidebar({ ...props }) {
  const user_data = {
    user: {
      name: props.name,
      email: props.email,
      avatar: "",
    },
  };
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <IconInnerShadowTop className="!size-5" />
                <AnimateText>
                  <span className="text-base font-semibold">Dream Docs</span>
                </AnimateText>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user_data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
