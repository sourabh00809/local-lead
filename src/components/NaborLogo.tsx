import Link from "next/link";
import { cn } from "@/lib/utils";

interface NaborLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
  subtitle?: string;
  className?: string;
}

/** Minimalist Nabor wordmark with connected neighbouring homes emblem. */
export function NaborLogo({
  href = "/",
  size = "md",
  variant = "dark",
  subtitle,
  className,
}: NaborLogoProps) {
  const iconSizes = {
    sm: "h-7 w-7",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };
  const textSizes = {
    sm: "text-[17px]",
    md: "text-[19px]",
    lg: "text-[24px]",
  };

  const isLight = variant === "light";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-[9px] transition-transform duration-200 group-hover:scale-[1.03]",
          iconSizes[size],
          isLight
            ? "bg-[#F5F2EA] text-[#183D32]"
            : "bg-[#183D32] text-[#F5F2EA]"
        )}
        aria-hidden="true"
      >
        {/* Two neighbouring roofs connected by a shared threshold line */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-[58%] w-[58%]"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 12.5L7.5 8L12 12.5" />
          <path d="M12 12.5L16.5 8L21 12.5" />
          <path d="M5 11.5V17.5H19V11.5" />
          <circle cx="12" cy="14.5" r="1.3" fill="#D98B55" stroke="none" />
        </svg>
      </span>
      <span className="flex items-baseline gap-2">
        <span
          className={cn(
            "font-[family-name:var(--font-display)] font-bold tracking-[-0.03em] leading-none",
            textSizes[size],
            isLight ? "text-[#F5F2EA]" : "text-[#252923] dark:text-[#F5F2EA]"
          )}
        >
          nabor<span className="text-[#D98B55]">.</span>
        </span>
        {subtitle && (
          <span
            className={cn(
              "hidden sm:inline border-l pl-2 text-[10px] font-mono uppercase tracking-[0.16em]",
              isLight
                ? "border-[#F5F2EA]/25 text-[#F5F2EA]/70"
                : "border-[#DFE3DA] text-[#69736B] dark:border-white/15 dark:text-[#A9B9A5]"
            )}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#183D32] rounded-lg">
      {content}
    </Link>
  );
}

