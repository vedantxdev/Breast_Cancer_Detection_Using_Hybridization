import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAnalysis } from "@/contexts";
import { cn } from "@/utils";
import {
  Activity,
  ClipboardList,
  GitCompare,
  HeartPulse,
  LayoutDashboard,
  RotateCcwClock,
  ScanLine,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Main Menu",
    items: [
      {
        label: "Dashboard",
        path: "/",
        icon: <LayoutDashboard className="size-5" />,
      },
      {
        label: "New Analysis",
        path: "/new-analysis",
        icon: <ScanLine className="size-5" />,
      },
      {
        label: "Analysis Results",
        path: "/results",
        icon: <ClipboardList className="size-5" />,
      },
      {
        label: "Model Comparison",
        path: "/model-comparison",
        icon: <GitCompare className="size-5" />,
      },
      {
        label: "Prediction History",
        path: "/history",
        icon: <RotateCcwClock className="size-5" />,
      },
    ],
  },
  {
    title: "Analytics",
    items: [
      {
        label: "Model Explainability",
        path: "/explainability",
        icon: <Sparkles className="size-5" />,
      },
      {
        label: "Performance Analytics",
        path: "/performance",
        icon: <Activity className="size-5" />,
      },
    ],
  },
];

export function AnimatedSidebar() {
  const { open, isMobile, isHovered, setOpenMobile } = useSidebar();
  const { pathname } = useLocation();
  const { backendOnline, apiInfo, stats } = useAnalysis();

  const showContent = open || isHovered || isMobile;

  const isRouteActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <Sidebar side="left" collapsible="icon">
      <SidebarHeader className="px-5 pt-5 pb-6">
        <Link
          to="/"
          onClick={() => isMobile && setOpenMobile(false)}
          className={cn(
            "flex items-center gap-3 transition-opacity hover:opacity-90",
            !showContent ? "justify-center" : "justify-start",
          )}
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-sm">
            <HeartPulse className="size-5" />
          </div>
          {showContent && (
            <div className="min-w-0">
              <div className="truncate text-base font-bold tracking-tight text-gray-900 dark:text-white">
                BreastCare AI
              </div>
              <div className="truncate text-[11px] font-medium text-gray-500 dark:text-gray-400">
                Ultrasound Analytics
              </div>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="custom-scrollbar flex flex-col justify-between overflow-y-auto px-4 pb-5">
        <nav aria-label="Primary navigation" className="space-y-6">
          {NAV_GROUPS.map((group) => (
            <SidebarGroup key={group.title} className="p-0">
              <SidebarGroupLabel
                className={cn(
                  "mb-2.5 flex h-auto px-2 text-[11px] font-semibold tracking-wider text-gray-400 uppercase dark:text-gray-500",
                  !showContent ? "justify-center" : "justify-start",
                )}
              >
                {showContent ? group.title : "•••"}
              </SidebarGroupLabel>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const active = isRouteActive(item.path);
                  return (
                    <SidebarMenuItem key={item.path}>
                      <Link
                        to={item.path}
                        onClick={() => isMobile && setOpenMobile(false)}
                        title={!showContent ? item.label : undefined}
                        className={cn(
                          "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                          !showContent ? "justify-center" : "justify-start",
                          active
                            ? "text-brand-600 dark:text-brand-400"
                            : "text-gray-700 hover:bg-gray-100/80 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-white",
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="sidebar-active-pill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-xl bg-brand-50 ring-1 ring-brand-200/70 dark:bg-brand-500/15 dark:ring-brand-400/20"
                          />
                        )}
                        <span
                          className={cn(
                            "relative z-10 shrink-0 transition-colors",
                            active
                              ? "text-brand-500 dark:text-brand-400"
                              : "text-gray-500 group-hover:text-gray-700 dark:text-gray-400 dark:group-hover:text-gray-200",
                          )}
                        >
                          {item.icon}
                        </span>
                        {showContent && (
                          <span className="relative z-10 truncate">
                            {item.label}
                          </span>
                        )}
                      </Link>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>

        {/* Floating Liquid Glass status card at bottom of sidebar */}
        {showContent && (
          <div className="glass mt-6 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-gray-800 dark:text-white/90">
                Inference Engine
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
                  backendOnline
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                    : "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    backendOnline ? "bg-emerald-500" : "bg-red-500",
                  )}
                />
                {backendOnline ? "Online" : "Offline"}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              {apiInfo
                ? `${apiInfo.models.length} models · ${apiInfo.device.toUpperCase()} · ${stats?.total ?? 0} logged`
                : "FastAPI backend at :8000"}
            </p>
            <Link
              to="/new-analysis"
              onClick={() => isMobile && setOpenMobile(false)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-3 py-2 text-xs font-semibold text-white shadow-theme-xs transition hover:bg-brand-600 active:translate-y-px"
            >
              <ScanLine className="size-3.5" />
              Start New Analysis
            </Link>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
