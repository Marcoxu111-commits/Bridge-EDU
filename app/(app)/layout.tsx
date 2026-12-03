"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  ClipboardList,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { useSession } from "@/lib/hooks/use-session";
import { Avatar, Badge, Spinner } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["student", "tutor", "admin"] },
  { href: "/find-tutor", label: "Find a tutor", icon: Search, roles: ["student"] },
  { href: "/assessment", label: "Diagnostics", icon: ClipboardList, roles: ["student"] },
  { href: "/schedule", label: "Schedule", icon: CalendarDays, roles: ["student", "tutor"] },
  { href: "/classes", label: "My classes", icon: Users, roles: ["student", "tutor"] },
  { href: "/resources", label: "Resources", icon: BookOpen, roles: ["student", "tutor"] },
  { href: "/progress", label: "Progress & impact", icon: TrendingUp, roles: ["student", "tutor"] },
  { href: "/feedback", label: "Feedback", icon: HeartHandshake, roles: ["student", "tutor"] },
  { href: "/admin", label: "Overview", icon: LayoutDashboard, roles: ["admin"] },
  { href: "/admin/tutors", label: "Tutor approvals", icon: UserCheck, roles: ["admin"] },
  { href: "/admin/reports", label: "Safeguarding", icon: AlertTriangle, roles: ["admin"] },
  { href: "/admin/classes", label: "Classes", icon: Users, roles: ["admin"] },
  { href: "/admin/feedback", label: "Feedback", icon: HeartHandshake, roles: ["admin"] },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const { me, isLoading, signOut } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !me) router.replace("/login");
  }, [isLoading, me, router]);

  if (isLoading || !me) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const role = me.profile.role;
  const isPeerDashboard = pathname === "/dashboard" && role !== "admin";
  const items = NAV.filter((n) => n.roles.includes(role));
  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2 px-5 py-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 font-extrabold text-white">
          B
        </span>
        <span className="text-lg font-extrabold tracking-tight">Bridge EDU</span>
      </Link>
      <div className="px-5 pb-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <Avatar name={me.profile.full_name} seed={me.profile.avatar_seed} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {me.profile.full_name}
            </p>
            <Badge tone={role === "admin" ? "rose" : role === "tutor" ? "amber" : "indigo"}>
              {role === "admin" ? "Administrator" : role === "tutor" ? "Tutor" : "Student"}
            </Badge>
          </div>
        </div>
      </div>
      <nav aria-label="Dashboard navigation" className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              )}
            >
              <item.icon className="h-[18px] w-[18px]" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-0.5 border-t border-slate-100 px-3 py-3">
        <Link
          href="/safety"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
        >
          <ShieldCheck className="h-[18px] w-[18px]" />
          Safety & privacy
        </Link>
        <button
          onClick={() => signOut()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className={cn("flex min-h-screen bg-slate-50", isPeerDashboard && "peer-dashboard-shell")}>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
          <button
            aria-label="Open dashboard navigation"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-extrabold tracking-tight">Bridge EDU</span>
          <Avatar
            name={me.profile.full_name}
            seed={me.profile.avatar_seed}
            className="h-8 w-8"
          />
        </header>
        <main className="w-full flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          {children}
        </main>
      </div>

    </div>
  );
}
