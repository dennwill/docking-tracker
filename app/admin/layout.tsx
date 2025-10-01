// app/admin/layout.tsx (Correct ✅)

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // This layout structure will be inserted into the root layout's {children}
  return (
    <div className="flex min-h-screen">
      <SidebarProvider>
        <AppSidebar />
        <main className="flex-1 bg-background">{children}</main>
      </SidebarProvider>
    </div>
  );
}
