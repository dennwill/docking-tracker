import { AppSidebar } from "@/components/app-sidebar"; // Or wherever your sidebar is
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"; // Import SidebarInset

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    // You are already using SidebarProvider, which is correct
    <SidebarProvider>
      <AppSidebar></AppSidebar>
      <SidebarInset>
        <div className="pt-16 md:pt-0 ml-0 md:ml-20">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
