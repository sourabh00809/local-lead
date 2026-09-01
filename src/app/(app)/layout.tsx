"use client";

import { usePathname } from "next/navigation";
import CustomerSidebar from "@/components/CustomerSidebar";
import WorkerSidebar from "@/components/WorkerSidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWorker = pathname.startsWith("/worker/");

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {isWorker ? <WorkerSidebar /> : <CustomerSidebar />}
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-auto p-6 lg:p-8 xl:p-12">{children}</main>
      </div>
    </div>
  );
}
