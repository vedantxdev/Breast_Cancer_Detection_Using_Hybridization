import { AnimatedSidebar } from "@/components/layout/AnimatedSidebar";
import { GlassHeader } from "@/components/layout/GlassHeader";
import { ScrollToTop } from "@/components/shared/scroll-to-top";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Outlet } from "react-router";

export function AppLayout() {
  return (
    <SidebarProvider>
      <div className="app-backdrop" aria-hidden="true" />
      <AnimatedSidebar />

      <SidebarInset className="min-w-0 overflow-x-clip bg-transparent">
        <GlassHeader />

        <div className="mx-auto w-full min-w-0 max-w-(--breakpoint-2xl) flex-1 p-4 md:p-7">
          <Outlet />
        </div>
      </SidebarInset>

      <ScrollToTop />
    </SidebarProvider>
  );
}
