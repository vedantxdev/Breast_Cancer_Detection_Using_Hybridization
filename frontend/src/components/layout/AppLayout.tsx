import { AnimatedSidebar } from "@/components/layout/AnimatedSidebar";
import { GlassHeader } from "@/components/layout/GlassHeader";
import { ScrollToTop } from "@/components/shared/scroll-to-top";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ScanLine } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router";

export function AppLayout() {
  const { pathname } = useLocation();
  const showFab = pathname !== "/new-analysis";

  return (
    <SidebarProvider>
      <div className="app-backdrop" aria-hidden="true" />
      <AnimatedSidebar />

      <SidebarInset className="min-w-0 bg-transparent">
        <GlassHeader />

        <div className="mx-auto w-full max-w-(--breakpoint-2xl) flex-1 p-4 pb-20 md:p-6 md:pb-20">
          <Outlet />
        </div>
      </SidebarInset>

      {/* Glass Floating Action Button for quick ultrasound upload */}
      {showFab && (
        <Link
          to="/new-analysis"
          aria-label="Start new ultrasound analysis"
          className="glass fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-brand-600 transition duration-200 hover:-translate-y-0.5 hover:bg-brand-500 hover:text-white dark:text-brand-300 dark:hover:bg-brand-500 dark:hover:text-white"
        >
          <ScanLine className="size-4" />
          <span className="hidden sm:inline">New Analysis</span>
        </Link>
      )}

      <ScrollToTop />
    </SidebarProvider>
  );
}
