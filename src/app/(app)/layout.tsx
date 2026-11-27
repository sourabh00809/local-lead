"use client";

import { usePathname } from "next/navigation";
import CustomerSidebar from "@/components/CustomerSidebar";
import WorkerSidebar from "@/components/WorkerSidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWorker = pathname.startsWith("/worker/");

  return (
    <div className="flex min-h-screen bg-background md:h-screen md:overflow-hidden">
      {isWorker ? <WorkerSidebar /> : <CustomerSidebar />}
      <div className="flex flex-1 flex-col md:overflow-hidden">
        <main className="flex-1 overflow-auto px-4 pt-20 pb-24 md:px-8 md:py-8 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
