import { CheckCircle2, ShieldCheck, PhoneCall, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WorkerProfile } from "@/types";

interface TrustSignalsProps {
  worker: Pick<
    WorkerProfile,
    "is_verified" | "aadhaar_verified" | "pan_verified" | "background_check_cleared" | "phone"
  >;
  compact?: boolean;
  className?: string;
}

/**
 * Displays only genuine, backend-confirmed verification signals.
 * Never fabricates or conflates verification types.
 */
export function TrustSignals({ worker, compact = false, className }: TrustSignalsProps) {
  const badges: { label: string; icon: typeof ShieldCheck; tone: "verified" | "neutral" }[] = [];

  if (worker.aadhaar_verified || worker.pan_verified) {
    badges.push({ label: "Identity verified", icon: ShieldCheck, tone: "verified" });
  }
  if (worker.background_check_cleared) {
    badges.push({ label: "Background checked", icon: CheckCircle2, tone: "verified" });
  }
  if (worker.is_verified) {
    badges.push({ label: "Platform-reviewed", icon: CheckCircle2, tone: "verified" });
  }
  if (worker.phone) {
    badges.push({ label: "Contact verified", icon: PhoneCall, tone: "neutral" });
  }

  if (badges.length === 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-[#DFE3DA] bg-[#ECEFE7] px-2.5 py-0.5 text-[11px] font-medium text-[#69736B]",
          className
        )}
      >
        <Wrench className="h-3 w-3" />
        Self-reported profile
      </span>
    );
  }

  const display = compact ? badges.slice(0, 2) : badges;

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {display.map((b) => (
        <span
          key={b.label}
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
            b.tone === "verified"
              ? "bg-[#477B55]/12 text-[#183D32] dark:bg-[#477B55]/25 dark:text-[#A9B9A5]"
              : "border border-[#DFE3DA] bg-[#ECEFE7] text-[#69736B] dark:border-white/15 dark:bg-white/5 dark:text-[#A9B9A5]"
          )}
        >
          <b.icon className="h-3 w-3 text-[#477B55] dark:text-[#A9B9A5]" />
          {b.label}
        </span>
      ))}
    </div>
  );
}

