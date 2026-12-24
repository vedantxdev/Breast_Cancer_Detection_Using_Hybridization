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
import { cn } from "@/utils";
import {
  Activity,
  GitCompare,
  HeartPulse,
  LayoutDashboard,
  RotateCcwClock,
  ScanLine,
  Settings,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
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

/**
 * Exact 7 permanent sidebar items per MASTER.md v2.0.
 * Results (/results, /results/:id) is contextual-only.
 * Dataset Information is excluded.
 */
const NAV_GROUPS: NavGroup[] = [
  {
    title: "Clinical Workspace",
    items: [
      {
        label: "Dashboard",
        path: "/",
        icon: <LayoutDashboard aria-hidden="true" className="size-[19px]" />,
      },
      {
        label: "New Analysis",
        path: "/new-analysis",
        icon: <ScanLine aria-hidden="true" className="size-[19px]" />,
      },
      {
        label: "Prediction History",
        path: "/history",
        icon: <RotateCcwClock aria-hidden="true" className="size-[19px]" />,
      },
    ],
  },
  {
    title: "Intelligence",
    items: [
      {
        label: "Model Comparison",
        path: "/model-comparison",
        icon: <GitCompare aria-hidden="true" className="size-[19px]" />,
      },
      {
        label: "Explainability",
        path: "/explainability",
        icon: <Sparkles aria-hidden="true" className="size-[19px]" />,
      },
      {
        label: "Performance Analytics",
        path: "/performance",
        icon: <Activity aria-hidden="true" className="size-[19px]" />,
      },
    ],
  },
  {
    title: "System",
    items: [
      {
        label: "Settings",
        path: "/settings",
        icon: <Settings aria-hidden="true" className="size-[19px]" />,
      },
    ],
  },
];

export function AnimatedSidebar() {
  const { open, isMobile, isHovered, setOpenMobile } = useSidebar();
  const { pathname } = useLocation();
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  const showContent = open || isHovered || isMobile;

  const isRouteActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <Sidebar
      side="left"
      collapsible="icon"
      className="border-r border-[var(--color-border)] [&_[data-sidebar=sidebar]]:glass-sidebar"
    >
      <SidebarHeader className="px-5 pt-5 pb-6">
        <Link
          to="/"
          onClick={() => isMobile && setOpenMobile(false)}
          className={cn(
            "group flex items-center gap-3 rounded-xl transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none",
            !showContent ? "justify-center" : "justify-start",
          )}
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_12px_-4px_rgba(15,41,66,0.38)] transition-transform duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
            <HeartPulse aria-hidden="true" className="size-5" />
          </div>
          {showContent && (
            <div className="min-w-0">
              <div className="truncate font-heading text-base font-bold tracking-tight text-[var(--color-fg)]">
                BreastCare AI
              </div>
              <div className="truncate text-[11px] font-medium text-[var(--color-fg-muted)]">
                Ultrasound Analytics
              </div>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="custom-scrollbar flex flex-col justify-between overflow-y-auto px-4 pb-5">
        <nav
          aria-label="Primary navigation"
          className="space-y-6"
          onMouseLeave={() => setHoveredPath(null)}
        >
          {NAV_GROUPS.map((group) => (
            <SidebarGroup key={group.title} className="p-0">
              <SidebarGroupLabel
                className={cn(
                  "mb-2 flex h-auto px-2.5 text-[11px] font-semibold tracking-wider text-[var(--color-fg-muted)] uppercase transition-opacity duration-200",
                  !showContent ? "justify-center" : "justify-start",
                )}
              >
                {showContent ? group.title : "•••"}
              </SidebarGroupLabel>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const active = isRouteActive(item.path);
                  const isHoverTarget = hoveredPath === item.path && !active;
                  return (
                    <SidebarMenuItem key={item.path}>
                      <Link
                        to={item.path}
                        onClick={() => isMobile && setOpenMobile(false)}
                        onMouseEnter={() => setHoveredPath(item.path)}
                        onFocus={() => setHoveredPath(item.path)}
                        title={!showContent ? item.label : undefined}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-[color,transform] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:outline-none active:scale-[0.985]",
                          !showContent ? "justify-center" : "justify-start",
                          active
                            ? "font-semibold text-[#0B5F5E] dark:text-[#5EEAD4]"
                            : "text-[var(--color-fg-secondary)] hover:text-[var(--color-fg)]",
                        )}
                      >
                        {/* Fluid hover highlight that glides across inactive items */}
                        {isHoverTarget && (
                          <motion.span
                            layoutId="sidebar-hover-pill"
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 38,
                            }}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-xl bg-[var(--color-surface-subtle)]/85 ring-1 ring-[var(--glass-edge)] dark:bg-white/[0.045]"
                          />
                        )}

                        {active && (
                          <>
                            <motion.span
                              layoutId="sidebar-active-pill"
                              transition={{
                                type: "spring",
                                stiffness: 430,
                                damping: 34,
                              }}
                              className="glass-pill absolute inset-0 rounded-xl bg-[var(--color-accent-soft)]/85 ring-1 ring-[var(--color-accent)]/28 dark:bg-[var(--color-accent-soft)]"
                            />
                            {showContent && (
                              <motion.span
                                layoutId="sidebar-active-bar"
                                transition={{
                                  type: "spring",
                                  stiffness: 430,
                                  damping: 34,
                                }}
                                aria-hidden="true"
                                className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[var(--color-accent)] shadow-[0_0_8px_rgba(14,124,123,0.45)]"
                              />
                            )}
                          </>
                        )}
                        <span
                          className={cn(
                            "relative z-10 shrink-0 transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                            active
                              ? "scale-[1.03] text-[var(--color-accent)]"
                              : "text-[var(--color-fg-muted)] group-hover:translate-x-[2px] group-hover:text-[var(--color-fg)]",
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
      </SidebarContent>
    </Sidebar>
  );
}
