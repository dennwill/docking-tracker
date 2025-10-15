"use client";

import { Dock, LayoutDashboardIcon, LogOut, Ship, ToggleRight, User } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Menu items.
const items = [
  {
    title: "Dashboard",
    url: "/admin/dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    title: "Status",
    url: "/admin/status",
    icon: ToggleRight,
  },
  {
    title: "Docking",
    url: "/admin/docking",
    icon: Dock,
  },
  {
    title: "Vessels",
    url: "/admin/vessels",
    icon: Ship,
  },
  {
    title: "Employees",
    url: "/admin/employees",
    icon: User,
  },
  {
    title: "Log Out",
    url: "/auth/login",
    icon: LogOut,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/auth/login");
  };
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = pathname.startsWith(item.url);
                const isLogout = item.title === "Log Out";
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      {isLogout ? (
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="text-red-600 font-semibold w-full flex items-center gap-2 my-12 hover:bg-muted"
                        >
                          <item.icon />
                          <span>{item.title}</span>
                        </button>
                      ) : (
                        <a
                          href={item.url}
                          className={isActive ? "font-bold text-primary bg-muted" : "font-normal hover:bg-muted"}
                        >
                          <item.icon />
                          <span>{item.title}</span>
                        </a>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
