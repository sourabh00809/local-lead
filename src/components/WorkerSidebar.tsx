"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
import { useRouter } from "next/navigation";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/worker/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/worker/jobs", label: "Live Jobs", icon: Briefcase },
  { href: "/worker/earnings", label: "Earnings", icon: DollarSign },
  { href: "/worker/schedule", label: "Schedule", icon: Calendar },
  { href: "/worker/history", label: "History", icon: Clock },
  { href: "/worker/profile", label: "Profile", icon: User },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-0.5">
      {navItems.map((item) => {
        const isActive = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-all duration-150",
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <>
      <div className="mb-6 flex items-center gap-2 px-1">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-sidebar-primary">
          <Briefcase className="h-3.5 w-3.5 text-sidebar-primary-foreground" />
        </div>
        <span className="text-sm font-bold tracking-tight text-sidebar-foreground">Worker Hub</span>
      </div>
      <NavLinks onNavigate={onNavigate} />
      <div className="mt-auto pt-4">
        <button onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-sidebar-foreground/60 transition-all hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground">
          <LogOut className="h-4 w-4 shrink-0" />
          Sign out
        </button>
      </div>
    </>
  );
}

export default function WorkerSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside className="hidden w-52 flex-col border-r border-sidebar-border bg-sidebar px-3 py-4 md:flex">
        <SidebarContent />
      </aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className="fixed left-3 top-3 z-50 md:hidden" render={<button className="inline-flex items-center justify-center rounded-md border bg-background px-2.5 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground" />}>
          <Menu className="h-4 w-4" />
        </SheetTrigger>
        <SheetContent side="left" className="w-52 bg-sidebar p-3">
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
