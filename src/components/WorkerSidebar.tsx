"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Briefcase,
  DollarSign,
  Calendar,
  User,
  Clock,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { NaborLogo } from "@/components/NaborLogo";

const navItems = [
  { href: "/worker/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/worker/jobs", label: "Jobs", icon: Briefcase },
  { href: "/worker/earnings", label: "Earnings", icon: DollarSign },
  { href: "/worker/schedule", label: "Schedule", icon: Calendar },
  { href: "/worker/history", label: "History", icon: Clock },
  { href: "/worker/profile", label: "Profile", icon: User },
];

const mobileNavItems = navItems.slice(0, 5);

export default function WorkerSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-[#DFE3DA] bg-[#ECEFE7] px-3.5 py-5 md:flex dark:border-white/10 dark:bg-[#15211C]">
        <div className="mb-7 px-2">
          <NaborLogo href="/worker/dashboard" size="sm" />
          <p className="mt-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#426B55] dark:text-[#A9B9A5]">
            Worker Hub
          </p>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-[#183D32] text-[#F5F2EA] shadow-xs"
                    : "text-[#69736B] hover:bg-[#DFE3DA]/60 hover:text-[#252923] dark:text-[#A9B9A5] dark:hover:bg-white/5 dark:hover:text-[#F5F2EA]"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3 pt-4 border-t border-[#DFE3DA] dark:border-white/10">
          <Link
            href="/dashboard"
            className="flex items-center justify-between rounded-xl border border-[#DFE3DA] bg-[#F5F2EA]/70 px-3 py-2 text-xs font-medium text-[#252923] transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-[#F5F2EA]"
          >
            <span>Switch to Customer</span>
            <span className="text-[#426B55] dark:text-[#A9B9A5]">→</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#69736B] transition-colors hover:bg-[#DFE3DA]/60 hover:text-[#B85A50] dark:text-[#A9B9A5]"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-[#DFE3DA] bg-[#F5F2EA]/95 px-4 backdrop-blur-md md:hidden dark:border-white/10 dark:bg-[#121C18]/95">
        <NaborLogo href="/worker/dashboard" size="sm" subtitle="Worker" />
        <div className="flex items-center gap-2">
          <Link
            href="/worker/profile"
            className="rounded-full border border-[#DFE3DA] bg-[#ECEFE7] px-2.5 py-1 text-[11px] font-medium text-[#183D32] dark:border-white/10 dark:bg-white/10 dark:text-[#A9B9A5]"
          >
            Profile
          </Link>
          <button
            onClick={handleLogout}
            aria-label="Sign out"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#69736B] hover:bg-[#ECEFE7] dark:text-[#A9B9A5]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Worker mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#DFE3DA] bg-[#F5F2EA]/95 pb-safe backdrop-blur-md md:hidden dark:border-white/10 dark:bg-[#121C18]/95"
      >
        {mobileNavItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                isActive
                  ? "text-[#183D32] dark:text-[#F5F2EA]"
                  : "text-[#69736B] dark:text-[#A9B9A5]"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive && "stroke-[2.25]")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
