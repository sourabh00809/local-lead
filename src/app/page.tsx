import Link from "next/link";
import {
  HeartHandshake,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Hammer,
  Wrench,
  Zap,
  Paintbrush,
  TreePine,
  Truck,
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
    <div className="min-h-screen bg-background text-foreground antialiased">
      {/* ---------- A. NAVIGATION ---------- */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1320px] px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" className="opacity-80">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 1.48l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2-1.48l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22" x2="12" y2="12" />
            </svg>
            <span className="text-xl font-bold tracking-tight">Nabor</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <a href="#services" className="relative group text-sm font-medium transition-colors hover:text-primary">Explore services</a>
            <a href="#how-it-works" className="relative group text-sm font-medium transition-colors hover:text-primary">How it works</a>
            <a href="#for-workers" className="relative group text-sm font-medium transition-colors hover:text-primary">For workers</a>
            <a href="#safety" className="relative group text-sm font-medium transition-colors hover:text-primary">Safety</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="rounded-full px-3.5 py-2 text-sm font-medium text-primary bg-primary/10 hover:bg-primary/20 transition-colors">
              Log in
            </Link>
            <Link href="/login" className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-secondary transition-colors">
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ---------- B. HERO SECTION ---------- */}
      <section className="mx-auto max-w-[1320px] px-6 py-20 md:py-32">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 items-center gap-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/20 px-3.5 py-1 text-[10px] font-mono uppercase tracking-[0.2em] text-primary/60">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" /> YOUR NEIGHBOURHOOD, CONNECTED.
            </p>

            <h1 className="mt-6 text-5xl sm:text-6xl lg:text-[72px] font-bold leading-[1.02] tracking-[-0.03em] text-foreground">
              Good work lives closer than you think.
            </h1>

            <p className="mt-6 text-lg sm:text-base leading-relaxed text-muted-foreground max-w-[52ch]">
              Find trusted people nearby for the things that need doing. Or turn your skills into work right around the corner.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/workers"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-secondary/80"
              >
                Find help nearby
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" className="rotate-0 transition-transform hover:rotate-45">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-border bg-card px-7 py-3.5 text-sm font-semibold text-card-foreground hover:bg-secondary/50 transition-colors"
              >
                Start earning
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl md:rounded-2xl md:shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-xl md:hidden" />
            </div>
            <div className="relative aspect-square md:aspect-auto rounded-3xl overflow-hidden md:shadow-none">
              <svg width="500" height="400" viewBox="0 0 500 400" fill="none" className="object-cover">
                <rect width="500" height="400" fill="#1a1a2e" />
                <circle cx="150" cy="100" r="80" fill="#eab308" opacity="0.15" />
                <circle cx="350" cy="200" r="60" fill="#f87171" opacity="0.1" />
                <g fill="#fff">
                  <circle cx="120" cy="120" r="12" />
                  <circle cx="380" cy="200" r="10" />
                  <circle cx="200" cy="280" r="14" />
                  <circle cx="420" cy="300" r="8" />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- C. NEARBY SERVICES SECTION ---------- */}
      <section id="services" className="mx-auto max-w-[1320px] px-6 py-16 md:py-24">
        <div className="flex flex-col items-start gap-3 md:flex-row md:items-end md:justify-between mb-10">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-secondary/60">Nearby services</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground">
              Help is already around the corner.
            </h2>
          </div>
          <Link
            href="/workers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-secondary transition-colors"
          >
            Browse all nearby workers
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" className="rotate-0 transition-transform hover:rotate-45">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/workers?skill=${encodeURIComponent(cat.slug)}`}
              className={`group flex items-center justify-between rounded-3xl border border-border p-6 transition-all duration-300 ${cat.featured ? "border-primary bg-primary/5 hover:border-primary/20" : "border-border bg-card/80 hover:bg-secondary/50 hover:border-primary/20"}`}>
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors ${cat.featured ? "bg-primary/20" : "bg-secondary/30"} ${cat.featured ? "border-primary/20" : "border-border/30"}`}>
                    <cat.icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-foreground truncate">{cat.name}</h3>
                    <p className="text-sm text-muted-foreground truncate">{cat.note}</p>
                  </div>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" className="group-hover:translate-x-0.5 group-hover:text-primary transition-transform">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
        </div>
      </section>

      {/* ---------- D. HOW IT WORK ---------- */}
      <section id="how-it-works" className="mx-auto max-w-[1320px] px-6 py-24 md:py-32">
        <div className="max-w-2xl mx-auto">
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-secondary/60">
            How it works
          </p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-bold tracking-[-0.02em] text-foreground">
            Simple for everyone.
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Your neighbourhood. Your people. Your Nabor.
          </p>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-2">
          {/* Customers */}
          <div className="rounded-3xl border border-border bg-card p-9 sm:p-12">
            <div className="flex items-center justify-between border-b border-border/30 pb-6 mb-6">
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-secondary/60">
                Customers
              </span>
              <Link
                href="/request"
                className="text-sm font-medium text-primary hover:underline"
              >
                Post a job →
              </Link>
            </div>
            <div className="space-y-5">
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
                  <span className="flex shrink-0 font-mono text-sm font-semibold text-primary pt-0.5">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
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
            className="rounded-3xl border border-primary/20 bg-primary/5 p-9 sm:p-12 text-primary-foreground"
          >
            <div className="flex items-center justify-between border-b border-primary/15 pb-4">
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-secondary/60">
                Workers
              </span>
              <Link
                href="/worker/dashboard"
                className="text-sm font-medium text-primary-foreground hover:underline"
              >
                Open Worker Hub →
              </Link>
            </div>
            <div className="mt-6 space-y-5">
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
                  <span className="flex shrink-0 font-mono text-sm font-semibold text-primary pt-0.5">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-primary-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-secondary">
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
      <section id="safety" className="py-24 md:py-32">
        <div className="mx-auto max-w-[1320px] px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-secondary/60">
                Safety & trust
              </p>
              <h2 className="mt-3 text-4xl sm:text-5xl font-bold tracking-[-0.02em] text-foreground">
                Trust should be earned, not assumed.
              </h2>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-muted-foreground">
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
                    className="rounded-3xl border border-border bg-card p-5"
                  >
                    <p className="font-medium text-foreground">{title}</p>
                    <p className="mt-0.5 text-muted-foreground">{sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Worker Profile Preview */}
            <div>
              <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-border/30 pb-4">
                  <span className="text-xs font-mono uppercase tracking-[0.16em] text-secondary/60">
                    Worker profile preview · Illustrative example
                  </span>
                  <span className="rounded-full bg-primary/20 px-2.5 py-0.5 text-[10px] font-medium text-primary">
                    0.6 km away
                  </span>
                </div>

                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/20 text-primary">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M20 21v2a2 2 0 0 1-2 2H10" />
                        <circle cx="10" cy="7" r="4" />
                        <path d="M6 3v5a2 2 0 0 0 2 2h4" />
                        <line x1="10" y1="11" x2="10" y2="16" />
                        <line x1="14" y1="11" x2="14" y2="16" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-foreground">
                        Rohan Verma
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Plumbing & Appliance Repair · ₹500/hr
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2.5 py-1 text-[10px] font-medium text-primary">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2v4l6 6" />
                        <path d="M19 21c1.49-1.1 3-2.53 3-4.5V5.25c0-2.25-1.96-4.12-4.38-4.75-2.5 1.32-5 2.58-5 5.25a4.5 4.5 0 0 0 4.5 4.25" />
                      </svg>
                      Platform-reviewed
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
                      Skills self-reported
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3 rounded-3xl border border-border bg-card/50 py-3.5 text-center">
                  <div>
                    <p className="text-xl font-bold text-foreground">4.9</p>
                    <p className="text-[10px] text-muted-foreground">Rating</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-foreground">98%</p>
                    <p className="text-[10px] text-muted-foreground">Completion rate</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-foreground">42</p>
                    <p className="text-[10px] text-muted-foreground">Completed jobs</p>
                  </div>
                </div>

                <div className="mt-5 rounded-3xl border border-border bg-card/40 p-5 text-xs text-muted-foreground">
                  <p className="font-medium text-foreground">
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
      <section className="mx-auto max-w-[1320px] px-6 py-24 md:py-32">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 items-center">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-secondary/60">
              Proximity first
            </p>
            <h2 className="mt-3 text-5xl sm:text-6xl lg:text-[72px] font-bold tracking-[-0.03em] text-foreground">
              Less travel. More doing.
            </h2>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-muted-foreground max-w-[52ch]">
              People should find the right person, not scroll through the entire city. Nabor matches requests and workers within your neighbourhood radius so jobs start sooner without cross-town commutes.
            </p>
          </div>
          <div className="relative overflow-hidden rounded-3xl md:rounded-2xl md:shadow-2xl">
            <svg width="600" height="400" viewBox="0 0 600 400" fill="none" className="object-cover rounded-3xl">
              <rect width="600" height="400" fill="#1e293b" />
              <g fill="#fff">
                <circle cx="200" cy="120" r="50" />
                <circle cx="400" cy="200" r="50" />
                <circle cx="300" cy="300" r="50" />
                <path d="M100 100 L200 200 L300 100 L400 200 Z" />
              </g>
            </svg>
          </div>
        </div>
      </section>

      {/* ---------- G. TRANSPARENT PRICING SECTION ---------- */}
      <section className="mx-auto max-w-[1320px] px-6 py-24 md:py-32 border-t border-border">
        <div className="max-w-2xl mx-auto">
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-secondary/60">
            Transparent pricing
          </p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-bold tracking-[-0.02em] text-foreground">
            No surprises. Just honest work.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground">
            Posting a job and browsing nearby workers is free. A platform fee applies only when a job is completed.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-border bg-card p-8">
            <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground/60">
              What customers pay
            </p>
            <p className="mt-3 text-3xl font-bold text-foreground">
              Agreed job price
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              You agree on the budget or bid directly with your worker before work begins. No subscription or posting fees.
            </p>
          </div>
          <div className="rounded-3xl border border-border bg-card p-8">
            <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground/60">
              What workers receive
            </p>
            <p className="mt-3 text-3xl font-bold text-primary-foreground">
              Job total minus fee
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Each completed job records the exact gross amount, platform fee (default 10% in request settings), and net worker payout.
            </p>
          </div>
          <div className="rounded-3xl border border-border bg-card p-8">
            <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground/60">
              When the fee applies
            </p>
            <p className="mt-3 text-3xl font-bold text-foreground">
              Completed jobs only
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              No paid lead credits and no charges if a request is cancelled before completion.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- H. FINAL CTA & MINIMAL FOOTER ---------- */}
      <section className="mx-auto max-w-[1320px] px-6 py-24 md:py-32">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.02em] text-foreground">
              Start with your neighbourhood.
            </h2>
            <p className="mt-4 text-lg sm:text-xl text-primary-foreground">
              Find someone nearby, get a job done or put your skills to work.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/workers"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-secondary/80"
            >
              Find help
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" className="rotate-0 transition-transform hover:rotate-45">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full border border-border bg-card px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-secondary/50 transition-colors"
            >
              Earn nearby
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-[1320px] px-6 py-8 flex flex-col items-center justify-between gap-6 sm:flex-row sm:px-8">
          <div className="flex items-center gap-3">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" className="opacity-70">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 1.48l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2-1.48l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22" x2="12" y2="12" />
            </svg>
            <span className="text-xl font-bold tracking-tight">Nabor</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-6">
            <a href="#how-it-works" className="hover:text-primary transition-colors">About</a>
            <a href="#how-it-works" className="hover:text-primary transition-colors">How it works</a>
            <a href="#safety" className="hover:text-primary transition-colors">Safety</a>
            <Link href="/login" className="hover:text-primary transition-colors">Contact</Link>
            <Link href="/login" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="/login" className="hover:text-primary transition-colors">Privacy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}