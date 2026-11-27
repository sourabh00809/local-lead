import Link from "next/link";
import { NaborLogo } from "@/components/NaborLogo";
import {
  InteractiveNeighbourhoodMap,
  InteractiveRadiusExplorer,
} from "@/components/landing/InteractiveNeighbourhoodMap";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Wrench,
  Zap,
  Sparkles,
  Hammer,
  Paintbrush,
  TreePine,
  Truck,
  HeartHandshake,
  SlidersHorizontal,
} from "lucide-react";

const SERVICE_CATEGORIES = [
  {
    name: "Plumbing",
    slug: "Plumbing",
    note: "Leaks, faucets & pipe fixes",
    icon: Wrench,
    featured: true,
  },
  {
    name: "Electrical",
    slug: "Electrical",
    note: "Switches, wiring & fixtures",
    icon: Zap,
    featured: false,
  },
  {
    name: "Home cleaning",
    slug: "Cleaning",
    note: "Deep cleans & regular upkeep",
    icon: Sparkles,
    featured: true,
  },
  {
    name: "Appliance repair",
    slug: "Appliance Repair",
    note: "Washers, fridges & AC units",
    icon: SlidersHorizontal,
    featured: false,
  },
  {
    name: "Painting",
    slug: "Painting",
    note: "Rooms, touch-ups & exterior",
    icon: Paintbrush,
    featured: false,
  },
  {
    name: "Carpentry",
    slug: "Carpentry",
    note: "Doors, shelves & woodwork",
    icon: Hammer,
    featured: false,
  },
  {
    name: "Gardening",
    slug: "Landscaping",
    note: "Lawns, pruning & balcony care",
    icon: TreePine,
    featured: false,
  },
  {
    name: "Moving assistance",
    slug: "Moving",
    note: "Loading, shifting & lifting",
    icon: Truck,
    featured: false,
  },
  {
    name: "General household help",
    slug: "Handyman",
    note: "Mounting, assembly & odd jobs",
    icon: HeartHandshake,
    featured: true,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F5F2EA] text-[#252923]">
      {/* ---------- A. NAVIGATION ---------- */}
      <header className="sticky top-0 z-40 border-b border-[#DFE3DA] bg-[#F5F2EA]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <NaborLogo href="/" size="md" />

          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#69736B]"
          >
            <a href="#services" className="hover:text-[#183D32] transition-colors">
              Explore services
            </a>
            <a href="#how-it-works" className="hover:text-[#183D32] transition-colors">
              How it works
            </a>
            <a href="#for-workers" className="hover:text-[#183D32] transition-colors">
              For workers
            </a>
            <a href="#safety" className="hover:text-[#183D32] transition-colors">
              Safety
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-[#252923] hover:bg-[#ECEFE7] transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full bg-[#183D32] px-5 py-2 text-sm font-semibold text-[#F5F2EA] hover:bg-[#426B55] transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ---------- B. HERO SECTION ---------- */}
      <section className="mx-auto max-w-[1240px] px-5 sm:px-8 pt-10 pb-14 sm:pt-16 sm:pb-20">
        <div className="grid grid-cols-12 items-center gap-10 lg:gap-12">
          <div className="col-span-12 lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#DFE3DA] bg-[#ECEFE7] px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.16em] text-[#183D32]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D98B55]" />
              YOUR NEIGHBOURHOOD, CONNECTED.
            </p>

            <h1 className="mt-6 font-[family-name:var(--font-display)] text-[40px] sm:text-[54px] lg:text-[62px] font-bold leading-[1.02] tracking-[-0.03em] text-[#252923]">
              Good work lives closer than you think.
            </h1>

            <p className="mt-5 max-w-[46ch] text-base sm:text-lg leading-relaxed text-[#69736B]">
              Find trusted people nearby for the things that need doing. Or turn your skills into work right around the corner.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/workers"
                className="inline-flex items-center gap-2 rounded-full bg-[#183D32] px-6 py-3.5 text-sm font-semibold text-[#F5F2EA] shadow-xs transition-all hover:bg-[#426B55]"
              >
                Find help nearby
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-[#DFE3DA] bg-white px-6 py-3.5 text-sm font-semibold text-[#252923] transition-colors hover:bg-[#ECEFE7]"
              >
                Start earning
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#DFE3DA] pt-6 text-xs text-[#69736B]">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#426B55]" />
                Hyperlocal 0.5–3 km matching
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#477B55]" />
                Free to post requests
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#477B55]" />
                Reviews & completion history
              </span>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6">
            <InteractiveNeighbourhoodMap />
          </div>
        </div>
      </section>

      {/* ---------- C. NEARBY SERVICES SECTION ---------- */}
      <section
        id="services"
        className="border-y border-[#DFE3DA] bg-[#ECEFE7]/65 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#426B55]">
                Nearby services
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#252923]">
                Help is already around the corner.
              </h2>
            </div>
            <Link
              href="/workers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183D32] hover:text-[#426B55] transition-colors"
            >
              Browse all nearby workers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/workers?skill=${encodeURIComponent(cat.slug)}`}
                className={`group flex items-center justify-between rounded-2xl border p-5 transition-all duration-150 ${
                  cat.featured
                    ? "border-[#A9B9A5] bg-white hover:border-[#183D32]"
                    : "border-[#DFE3DA] bg-[#F5F2EA]/80 hover:bg-white hover:border-[#426B55]"
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      cat.featured
                        ? "bg-[#183D32] text-[#F5F2EA]"
                        : "bg-[#ECEFE7] text-[#183D32] group-hover:bg-[#183D32] group-hover:text-[#F5F2EA]"
                    }`}
                  >
                    <cat.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[#252923] truncate">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#69736B] truncate">{cat.note}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#69736B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#183D32]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- D. HOW IT WORKS ---------- */}
      <section id="how-it-works" className="mx-auto max-w-[1240px] px-5 sm:px-8 py-16 sm:py-24">
        <div className="max-w-xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#426B55]">
            How it works
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#252923]">
            Simple for everyone.
          </h2>
          <p className="mt-3 text-base text-[#69736B]">
            Your neighbourhood. Your people. Your Nabor.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Customers */}
          <div className="rounded-3xl border border-[#DFE3DA] bg-white p-7 sm:p-9">
            <div className="flex items-center justify-between border-b border-[#DFE3DA] pb-4">
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#426B55]">
                Customers
              </span>
              <Link
                href="/request"
                className="text-xs font-semibold text-[#183D32] hover:underline"
              >
                Post a job →
              </Link>
            </div>
            <div className="mt-6 space-y-6">
              {[
                {
                  num: "01",
                  title: "Describe what you need.",
                  body: "Post your job with a few details, photos, budget and preferred timing.",
                },
                {
                  num: "02",
                  title: "Discover nearby people.",
                  body: "Compare distance, experience, availability, ratings and pricing.",
                },
                {
                  num: "03",
                  title: "Choose and get it done.",
                  body: "Connect with the right person, track progress and review the completed work.",
                },
              ].map((step) => (
                <div key={step.num} className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#D98B55] pt-0.5">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#252923]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#69736B]">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Workers */}
          <div
            id="for-workers"
            className="rounded-3xl border border-[#183D32] bg-[#183D32] p-7 sm:p-9 text-[#F5F2EA]"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#A9B9A5]">
                Workers
              </span>
              <Link
                href="/worker/dashboard"
                className="text-xs font-semibold text-[#F5F2EA] hover:underline"
              >
                Open Worker Hub →
              </Link>
            </div>
            <div className="mt-6 space-y-6">
              {[
                {
                  num: "01",
                  title: "Set up your skills.",
                  body: "Tell your neighbourhood what you do and how far you're willing to travel.",
                },
                {
                  num: "02",
                  title: "Discover local jobs.",
                  body: "Receive relevant opportunities from people nearby.",
                },
                {
                  num: "03",
                  title: "Complete jobs and earn.",
                  body: "Build your reputation, track earnings and grow your local customer base.",
                },
              ].map((step) => (
                <div key={step.num} className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#D98B55] pt-0.5">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#F5F2EA]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#A9B9A5]">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- E. TRUST SECTION ---------- */}
      <section
        id="safety"
        className="border-y border-[#DFE3DA] bg-[#ECEFE7]/65 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="grid grid-cols-12 items-start gap-10">
            <div className="col-span-12 lg:col-span-5">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#426B55]">
                Safety & trust
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#252923]">
                Trust should be earned, not assumed.
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#69736B]">
                We separate verified platform records from self-reported details so you always know what has been checked before you book.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                {[
                  ["Identity verification", "Shown only when verified"],
                  ["Skills & experience", "Self-reported or reviewed"],
                  ["Completed jobs", "Tracked from real bookings"],
                  ["Completion rate", "Calculated automatically"],
                  ["Customer reviews", "From completed jobs only"],
                  ["Pricing transparency", "Upfront hourly or bid rates"],
                ].map(([title, sub]) => (
                  <div
                    key={title}
                    className="rounded-2xl border border-[#DFE3DA] bg-white p-3.5"
                  >
                    <p className="font-semibold text-[#252923]">{title}</p>
                    <p className="mt-0.5 text-[#69736B]">{sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Realistic Worker Profile Preview */}
            <div className="col-span-12 lg:col-span-7">
              <div className="rounded-3xl border border-[#DFE3DA] bg-white p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#DFE3DA] pb-4">
                  <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#69736B]">
                    Worker profile preview · Illustrative example
                  </span>
                  <span className="rounded-full bg-[#ECEFE7] px-2.5 py-0.5 text-[11px] font-medium text-[#183D32]">
                    0.6 km away
                  </span>
                </div>

                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#183D32] text-lg font-bold text-[#F5F2EA]">
                      R
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#252923]">
                        Rohan Verma
                      </h3>
                      <p className="text-sm text-[#69736B]">
                        Plumbing & Appliance Repair · ₹500/hr
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#477B55]/12 px-2.5 py-1 text-[11px] font-medium text-[#183D32]">
                      <ShieldCheck className="h-3 w-3 text-[#477B55]" />
                      Platform-reviewed
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#DFE3DA] bg-[#ECEFE7] px-2.5 py-1 text-[11px] font-medium text-[#69736B]">
                      Skills self-reported
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 divide-x divide-[#DFE3DA] rounded-2xl border border-[#DFE3DA] bg-[#F5F2EA]/50 py-3.5 text-center">
                  <div>
                    <p className="text-lg font-bold text-[#252923]">4.9</p>
                    <p className="text-[11px] text-[#69736B]">Rating</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-[#252923]">98%</p>
                    <p className="text-[11px] text-[#69736B]">Completion rate</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-[#252923]">42</p>
                    <p className="text-[11px] text-[#69736B]">Completed jobs</p>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-[#DFE3DA] bg-[#F5F2EA]/40 p-4 text-xs text-[#69736B]">
                  <p className="font-medium text-[#252923]">
                    Exact home addresses stay private
                  </p>
                  <p className="mt-1">
                    Customers see approximate distance while browsing. Exact street details are shared only after a booking is confirmed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- F. DISTANCE-FIRST SECTION ---------- */}
      <section className="mx-auto max-w-[1240px] px-5 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-12 items-center gap-10">
          <div className="col-span-12 lg:col-span-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#426B55]">
              Proximity first
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#252923]">
              Less travel. More doing.
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#69736B]">
              People should find the right person, not scroll through the entire city. Nabor matches requests and workers within your neighbourhood radius so jobs start sooner without cross-town commutes.
            </p>
          </div>
          <div className="col-span-12 lg:col-span-7">
            <InteractiveRadiusExplorer />
          </div>
        </div>
      </section>

      {/* ---------- G. TRANSPARENT PRICING SECTION ---------- */}
      <section className="border-t border-[#DFE3DA] bg-[#ECEFE7]/65 py-16 sm:py-20">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#426B55]">
              Transparent pricing
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#252923]">
              No surprises. Just honest work.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#69736B]">
              Posting a job and browsing nearby workers is free. A platform fee applies only when a job is completed.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-[#DFE3DA] bg-white p-6">
              <p className="text-xs font-mono uppercase tracking-wider text-[#69736B]">
                What customers pay
              </p>
              <p className="mt-2 text-2xl font-bold text-[#252923]">
                Agreed job price
              </p>
              <p className="mt-2 text-sm text-[#69736B]">
                You agree on the budget or bid directly with your worker before work begins. No subscription or posting fees.
              </p>
            </div>
            <div className="rounded-2xl border border-[#DFE3DA] bg-white p-6">
              <p className="text-xs font-mono uppercase tracking-wider text-[#69736B]">
                What workers receive
              </p>
              <p className="mt-2 text-2xl font-bold text-[#183D32]">
                Job total minus fee
              </p>
              <p className="mt-2 text-sm text-[#69736B]">
                Each completed job records the exact gross amount, platform fee (default 10% in request settings), and net worker payout.
              </p>
            </div>
            <div className="rounded-2xl border border-[#DFE3DA] bg-white p-6">
              <p className="text-xs font-mono uppercase tracking-wider text-[#69736B]">
                When the fee applies
              </p>
              <p className="mt-2 text-2xl font-bold text-[#252923]">
                Completed jobs only
              </p>
              <p className="mt-2 text-sm text-[#69736B]">
                No paid lead credits and no charges if a request is cancelled before completion.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- H. FINAL CTA & MINIMAL FOOTER ---------- */}
      <section className="bg-[#183D32] text-[#F5F2EA]">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-5xl font-bold tracking-[-0.02em]">
                Start with your neighbourhood.
              </h2>
              <p className="mt-3 text-base text-[#A9B9A5]">
                Find someone nearby, get a job done or put your skills to work.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/workers"
                className="inline-flex items-center gap-2 rounded-full bg-[#F5F2EA] px-6 py-3.5 text-sm font-semibold text-[#183D32] hover:bg-white transition-colors"
              >
                Find help
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold text-[#F5F2EA] hover:bg-white/10 transition-colors"
              >
                Earn nearby
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#DFE3DA] bg-[#F5F2EA]">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-4 px-5 py-8 text-xs text-[#69736B] sm:flex-row sm:px-8">
          <div className="flex items-center gap-3">
            <NaborLogo href="/" size="sm" />
            <span>© {new Date().getFullYear()} Nabor</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-5">
            <a href="#how-it-works" className="hover:text-[#183D32]">About</a>
            <a href="#how-it-works" className="hover:text-[#183D32]">How it works</a>
            <a href="#safety" className="hover:text-[#183D32]">Safety</a>
            <Link href="/login" className="hover:text-[#183D32]">Contact</Link>
            <Link href="/login" className="hover:text-[#183D32]">Terms</Link>
            <Link href="/login" className="hover:text-[#183D32]">Privacy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
