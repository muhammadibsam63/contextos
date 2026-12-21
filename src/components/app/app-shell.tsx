"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Bell,
  Blocks,
  Brain,
  ChevronRight,
  Command,
  FileText,
  FolderOpen,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  Webhook,
  X,
  LifeBuoy,
  UserRound,
  Plug,
  Building2,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { CreatorFooter } from "@/components/brand/creator-footer";
import { CommandPalette } from "@/components/app/command-palette";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/client/api";
import { cn, initials } from "@/lib/utils";
import type { SessionUser } from "@/lib/auth/session";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  exact?: boolean;
}

const GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Workspace",
    items: [
      { label: "Overview", href: "/app", icon: LayoutDashboard, exact: true },
      { label: "Contexts", href: "/app/contexts", icon: FileText },
      { label: "Collections", href: "/app/collections", icon: FolderOpen },
      { label: "Graph", href: "/app/graph", icon: Network },
      { label: "Knowledge", href: "/app/knowledge", icon: Blocks },
      { label: "Search", href: "/app/search", icon: Search },
      { label: "History", href: "/app/history", icon: History },
      { label: "Intelligence", href: "/app/intelligence", icon: Brain },
    ],
  },
  {
    title: "Platform",
    items: [
      { label: "Exchange", href: "/app/exchange", icon: Sparkles },
      { label: "Integrations", href: "/app/integrations", icon: Plug },
      { label: "Developers", href: "/app/developers", icon: Command },
      { label: "API keys", href: "/app/api-keys", icon: KeyRound },
      { label: "Webhooks", href: "/app/webhooks", icon: Webhook },
    ],
  },
  {
    title: "Governance",
    items: [
      { label: "Permissions", href: "/app/permissions", icon: ShieldCheck },
      { label: "Activity", href: "/app/activity", icon: Activity },
      { label: "Analytics", href: "/app/analytics", icon: TrendingUp },
      { label: "Team", href: "/app/team", icon: Users },
      { label: "Organizations", href: "/app/organizations", icon: Building2 },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile", href: "/app/profile", icon: UserRound },
      { label: "Notifications", href: "/app/notifications", icon: Bell },
      { label: "Billing & usage", href: "/app/billing", icon: BarChart3 },
      { label: "Settings", href: "/app/settings", icon: Settings },
      { label: "Help", href: "/app/help", icon: LifeBuoy },
    ],
  },
];

interface Notification {
  id: string;
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAt: string;
}

export function AppShell({
  user,
  notifications,
  children,
}: {
  user: SessionUser;
  notifications: Notification[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [profileOpen, setProfileOpen] = React.useState(false);

  React.useEffect(() => {
    const saved = window.localStorage.getItem("contextos.sidebar");
    if (saved === "collapsed") setCollapsed(true);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      window.localStorage.setItem("contextos.sidebar", v ? "expanded" : "collapsed");
      return !v;
    });
  };

  const signOut = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } catch {
      toast({ title: "Could not sign out", description: "Please retry.", tone: "error" });
    }
  };

  const unread = notifications.filter((n) => !n.read).length;
  const crumbs = pathname.split("/").filter(Boolean);

  const nav = (
    <nav aria-label="Application" className="flex h-full flex-col">
      <div className={cn("flex h-16 items-center gap-2 border-b border-border px-4", collapsed && "justify-center px-2")}>
        <Link href="/app" aria-label="CONTEXTOS application home">
          {collapsed ? <LogoMark size={24} /> : <Logo size={24} />}
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-4">
        {GROUPS.map((group) => (
          <div key={group.title} className="mb-5 last:mb-0">
            {!collapsed && (
              <p className="mb-1.5 px-2.5 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-tertiary">
                {group.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[0.8125rem] transition-colors",
                        collapsed && "justify-center px-2",
                        active
                          ? "bg-[linear-gradient(90deg,rgba(255,121,57,0.16),rgba(244,63,131,0.07))] text-primary shadow-[inset_0_0_0_1px_rgba(255,121,57,0.14)]"
                          : "text-secondary hover:bg-white/[0.03] hover:text-primary",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-active"
                          className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r bg-accent"
                          transition={{ duration: 0.25 }}
                        />
                      )}
                      <item.icon
                        className={cn("size-4 shrink-0", active ? "text-accent" : "text-tertiary group-hover:text-secondary")}
                        strokeWidth={1.7}
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {user.role === "admin" && (
          <div className="mt-2 border-t border-border pt-3">
            <Link
              href="/admin"
              title={collapsed ? "Admin" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[0.8125rem] text-secondary transition-colors hover:bg-white/[0.03] hover:text-primary",
                collapsed && "justify-center px-2",
              )}
            >
              <Shield className="size-4 shrink-0 text-tertiary" strokeWidth={1.7} />
              {!collapsed && <span>Admin</span>}
            </Link>
          </div>
        )}
      </div>

      <div className={cn("border-t border-border p-2", collapsed && "flex justify-center")}>
        {!collapsed ? (
          <div className="rounded-md border border-border bg-surface-elevated p-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-tertiary">Plan</span>
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-accent">{user.plan}</span>
            </div>
            <p className="mt-1 text-[0.6875rem] leading-relaxed text-secondary">
              Contexts, retrieval and exchange are active on this workspace.
            </p>
            <Link
              href="/app/billing"
              className="mt-2 inline-flex items-center gap-1 text-[0.6875rem] text-primary transition-colors hover:text-accent"
            >
              View usage <ChevronRight className="size-2.5" />
            </Link>
          </div>
        ) : (
          <span className="font-mono text-[0.5rem] uppercase text-accent">{user.plan}</span>
        )}
        <button
          onClick={toggleCollapsed}
          className={cn(
            "mt-2 flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-[0.6875rem] text-tertiary transition-colors hover:bg-white/[0.03] hover:text-primary",
            collapsed && "justify-center px-1",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen className="size-3.5" /> : <PanelLeftClose className="size-3.5" />}
          {!collapsed && "Collapse"}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-dvh bg-bg">
      {/* desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 border-r border-border bg-surface/60 backdrop-blur-xl transition-[width] duration-300 lg:block",
          collapsed ? "w-[68px]" : "w-[248px]",
        )}
      >
        {nav}
      </aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              aria-label="Close navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-70 bg-black/70 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-80 w-[272px] border-r border-border bg-surface lg:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 rounded-md p-1 text-tertiary hover:text-primary"
                aria-label="Close navigation"
              >
                <X className="size-4" />
              </button>
              {nav}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* topbar */}
        <header className="sticky top-0 z-50 border-b border-border bg-bg/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              onClick={() => setMobileOpen(true)}
              className="grid size-9 place-items-center rounded-md border border-border text-secondary transition-colors hover:text-primary lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="size-4" />
            </button>

            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-[0.75rem] sm:flex">
              <Link href="/app" className="text-tertiary transition-colors hover:text-secondary">
                App
              </Link>
              {crumbs.slice(1).map((crumb, i) => (
                <React.Fragment key={`${crumb}-${i}`}>
                  <ChevronRight className="size-3 text-tertiary/60" />
                  <span className={cn("truncate", i === crumbs.length - 2 ? "text-primary" : "text-tertiary")}>
                    {crumb.length > 24 ? `${crumb.slice(0, 10)}…` : crumb.replace(/-/g, " ")}
                  </span>
                </React.Fragment>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-1.5">
              <button
                onClick={() => setPaletteOpen(true)}
                className="hidden items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-[0.75rem] text-tertiary transition-colors hover:border-border-strong hover:text-secondary sm:flex"
              >
                <Search className="size-3.5" />
                <span>Search</span>
                <kbd className="ml-2 rounded border border-border px-1 font-mono text-[0.5625rem]">⌘K</kbd>
              </button>

              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setProfileOpen(false);
                  }}
                  aria-expanded={notifOpen}
                  aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
                  className="relative grid size-9 place-items-center rounded-md text-secondary transition-colors hover:bg-white/5 hover:text-primary"
                >
                  <Bell className="size-4" strokeWidth={1.7} />
                  {unread > 0 && (
                    <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-accent" />
                  )}
                </button>
                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 top-11 w-80 overflow-hidden rounded-lg border border-border-strong bg-surface-elevated shadow-lg"
                    >
                      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
                        <p className="text-[0.75rem] font-medium text-primary">Notifications</p>
                        <span className="font-mono text-[0.5625rem] text-tertiary">{unread} NEW</span>
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="px-3 py-6 text-center text-[0.75rem] leading-relaxed text-tertiary">
                            No notifications. Security and exchange events appear here.
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <Link
                              key={n.id}
                              href={n.href ?? "/app/activity"}
                              className="block border-b border-border px-3 py-2.5 transition-colors last:border-0 hover:bg-white/[0.03]"
                            >
                              <p className="text-[0.75rem] text-primary">{n.title}</p>
                              <p className="mt-0.5 text-[0.6875rem] leading-relaxed text-tertiary">{n.body}</p>
                            </Link>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setProfileOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  aria-expanded={profileOpen}
                  aria-label="Account menu"
                  className="flex items-center gap-2 rounded-md border border-border px-1.5 py-1 transition-colors hover:border-border-strong"
                >
                  <span className="grid size-6 place-items-center rounded bg-accent/15 font-mono text-[0.5625rem] font-medium text-accent">
                    {initials(user.name)}
                  </span>
                  <span className="hidden max-w-[110px] truncate text-[0.75rem] text-primary sm:block">{user.name}</span>
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 top-11 w-60 overflow-hidden rounded-lg border border-border-strong bg-surface-elevated shadow-lg"
                    >
                      <div className="border-b border-border px-3 py-3">
                        <p className="truncate text-[0.8125rem] text-primary">{user.name}</p>
                        <p className="truncate font-mono text-[0.625rem] text-tertiary">{user.email}</p>
                      </div>
                      <Link href="/app/settings" className="flex items-center gap-2 px-3 py-2 text-[0.75rem] text-secondary hover:bg-white/[0.04] hover:text-primary">
                        <User className="size-3.5" /> Profile & security
                      </Link>
                      <Link href="/app/billing" className="flex items-center gap-2 px-3 py-2 text-[0.75rem] text-secondary hover:bg-white/[0.04] hover:text-primary">
                        <BarChart3 className="size-3.5" /> Plan & usage
                      </Link>
                      <button
                        onClick={signOut}
                        className="flex w-full items-center gap-2 border-t border-border px-3 py-2 text-left text-[0.75rem] text-danger hover:bg-danger/[0.06]"
                      >
                        <LogOut className="size-3.5" /> Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        <main id="main" className="app-ambient min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
        <CreatorFooter />
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
