'use client';

import {
  IconDashboard,
  IconFolder,
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconSearch,
  IconSettings,
  IconUsers,
} from '@tabler/icons-react';

import { NavMain } from '@/components/admin/admin-dashboard/nav-main';
import { NavSecondary } from '@/components/admin/admin-dashboard/nav-secondary';
import { NavUser } from '@/components/admin/admin-dashboard/nav-user';
import { AnimateText } from '@/components/ui/animate-text';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';

const data = {
  navMain: [
    {
      title: 'ダッシュボード',
      url: '/admin-dashboard',
      icon: IconDashboard,
    },
    {
      title: '学生',
      url: '/admin-dashboard/students',
      icon: IconUsers,
    },
    {
      title: 'プログラム',
      url: '/admin-dashboard/programs',
      icon: IconFolder,
    },
    {
      title: 'フォーム',
      url: '/admin-dashboard/forms',
      icon: IconListDetails,
    },
    {
      title: 'ドキュメント',
      url: '/admin-dashboard/documents',
      icon: IconListDetails,
    },
  ],
  navSecondary: [
    {
      title: 'ヘルプ',
      url: '#',
      icon: IconHelp,
    },
  ],
};

export function AppSidebar({ ...props }) {
  const user_data = {
    user: {
      name: props.name,
      email: props.email,
      avatar: '',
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
