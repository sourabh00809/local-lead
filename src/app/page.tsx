import Link from "next/link";

// ponytail: single-file landing, no new deps — distinctive palette + editorial type does the work
export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-[oklch(0.58_0.19_32/0.15)]">
      {/* ---------- NAV ---------- */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-[56px] max-w-[1280px] items-center justify-between px-5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-foreground text-background text-[11px] font-bold tracking-widest">
              LL
            </span>
            <span className="text-[15px] font-bold tracking-tight">LocalLead</span>
            <span className="hidden sm:inline text-[10px] tracking-[0.18em] text-muted-foreground border-l border-border pl-2.5 ml-1 font-mono uppercase">
              Hyperlocal Work
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-[13px]">
            <a href="#how" className="text-muted-foreground hover:text-foreground transition-colors">
              How it works
            </a>
            <a href="#paths" className="text-muted-foreground hover:text-foreground transition-colors">
              For workers
            </a>
            <a href="#trust" className="text-muted-foreground hover:text-foreground transition-colors">
              Trust
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden sm:inline-flex text-[13px] font-medium text-muted-foreground hover:text-foreground px-3 py-1.5"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ---------- HERO ---------- */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-12 gap-6 lg:gap-0 pt-8 sm:pt-12 lg:pt-16 pb-10">
          {/* left: typography */}
          <div className="col-span-12 lg:col-span-7 lg:pr-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-mono tracking-wide">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              LIVE IN YOUR NEIGHBOURHOOD — 2.4 km avg match radius
            </div>

            <h1
              className="mt-6 font-[family-name:var(--font-display)] text-[42px] sm:text-[58px] lg:text-[68px] font-[650] leading-[0.88] tracking-[-0.03em]"
              style={{ fontVariationSettings: "'WONK' 1" }}
            >
              <span className="block">Jobs within</span>
              <span className="block italic font-[400] tracking-[-0.04em]">walking</span>
              <span className="block">distance.</span>
            </h1>

            <p className="mt-5 max-w-[42ch] text-[15px] sm:text-[16px] leading-6 text-muted-foreground">
              LocalLead matches people who need work done with skilled workers{" "}
              <em className="text-foreground not-italic border-b border-primary/30">right around the corner</em>. No
              city-wide scrolling. No waiting days for a callback.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-[14px] font-semibold text-background hover:bg-foreground/90 transition-colors"
              >
                Post a job — it&apos;s free
                <span aria-hidden className="text-[16px] leading-none">
                  →
                </span>
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-border bg-card px-6 py-3 text-[14px] font-medium hover:bg-muted transition-colors"
              >
                I want to earn
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="grid h-3.5 w-3.5 place-items-center rounded-full border border-foreground/20 text-[8px] leading-none">✓</span>
                No commission to post
              </span>
              <span className="h-3 w-px bg-border" />
              <span>Cancel anytime</span>
            </div>
          </div>

          {/* right: visual system — radius map + job stack */}
          <div className="col-span-12 lg:col-span-5 relative">
            <div className="relative overflow-hidden rounded-[18px] border border-border bg-card">
              {/* subtle grid */}
              <div
                className="absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
              {/* radius map */}
              <div className="relative p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-mono tracking-[0.14em] uppercase text-muted-foreground">
                    Radius view — 1.8 km
                  </p>
                  <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
                    12 nearby
                  </span>
                </div>

                {/* concentric map */}
                <div className="relative mx-auto mt-6 aspect-square w-full max-w-[320px]">
                  <svg viewBox="0 0 320 320" className="absolute inset-0 h-full w-full" aria-hidden>
                    {/* street grid */}
                    <g stroke="currentColor" strokeOpacity="0.08" strokeWidth="1">
                      <line x1="0" y1="80" x2="320" y2="80" />
                      <line x1="0" y1="160" x2="320" y2="160" />
                      <line x1="0" y1="240" x2="320" y2="240" />
                      <line x1="80" y1="0" x2="80" y2="320" />
                      <line x1="160" y1="0" x2="160" y2="320" />
                      <line x1="240" y1="0" x2="240" y2="320" />
                    </g>
                    {/* rings */}
                    <circle cx="160" cy="160" r="120" fill="none" stroke="oklch(0.58 0.19 32)" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="6 6" />
                    <circle cx="160" cy="160" r="80" fill="none" stroke="oklch(0.58 0.19 32)" strokeOpacity="0.22" strokeWidth="1.2" />
                    <circle cx="160" cy="160" r="36" fill="oklch(0.58 0.19 32 / 0.09)" stroke="oklch(0.58 0.19 32)" strokeOpacity="0.35" strokeWidth="1" />
                    {/* centre dot */}
                    <circle cx="160" cy="160" r="6" fill="oklch(0.58 0.19 32)" />
                    <circle cx="160" cy="160" r="10" fill="none" stroke="oklch(0.58 0.19 32)" strokeOpacity="0.35" strokeWidth="1" />
                    {/* worker dots */}
                    <circle cx="112" cy="108" r="5" fill="oklch(0.17 0.02 35)" stroke="white" strokeWidth="1.5" />
                    <circle cx="204" cy="118" r="5" fill="oklch(0.17 0.02 35)" stroke="white" strokeWidth="1.5" />
                    <circle cx="188" cy="196" r="5" fill="oklch(0.17 0.02 35)" stroke="white" strokeWidth="1.5" />
                    <circle cx="98" cy="188" r="5" fill="oklch(0.17 0.02 35)" stroke="white" strokeWidth="1.5" />
                  </svg>
                  {/* distance labels */}
                  <span className="absolute left-1/2 top-[22%] -translate-x-1/2 rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-mono">
                    0.4 km
                  </span>
                  <span className="absolute right-[8%] top-1/2 -translate-y-1/2 rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-mono">
                    1.2 km
                  </span>
                </div>

                {/* job ticker */}
                <div className="mt-4 grid gap-2">
                  {[
                    { t: "Kitchen faucet leak — urgent", d: "0.6 km · ₹450–700", s: "2 bids" },
                    { t: "2BHK deep cleaning", d: "1.1 km · ₹1,200", s: "live" },
                  ].map((j) => (
                    <div key={j.t} className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium leading-tight">{j.t}</p>
                        <p className="text-[11px] font-mono text-muted-foreground">{j.d}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${j.s === "live" ? "bg-[oklch(0.52_0.08_125/0.14)] text-[oklch(0.42_0.08_125)]" : "bg-foreground text-background"}`}
                      >
                        {j.s}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* bottom meta strip */}
              <div className="flex items-center justify-between border-t border-border bg-muted/40 px-5 py-3 text-[11px] font-mono">
                <span className="text-muted-foreground">Avg response · 11 min</span>
                <span className="font-semibold text-foreground">● Realtime matching</span>
              </div>
            </div>

            {/* floating badge */}
            <div className="absolute -bottom-3 left-3 sm:bottom-3 sm:-left-4 rotate-[-1.5deg] rounded-xl border border-border bg-card px-3 py-2 shadow-sm">
              <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Today</p>
              <p className="text-[13px] font-semibold">47 jobs posted nearby</p>
            </div>
          </div>
        </div>

        {/* proof strip */}
        <div className="grid grid-cols-3 divide-x divide-border border-y border-border">
          {[
            { k: "4.8/5", l: "avg worker rating" },
            { k: "11 min", l: "median first bid" },
            { k: "Verified", l: "ID + reviews before you hire" },
          ].map((s) => (
            <div key={s.k} className="px-3 py-4 sm:px-6 sm:py-5">
              <p className="font-[family-name:var(--font-display)] text-[18px] sm:text-[22px] font-semibold tracking-tight">
                {s.k}
              </p>
              <p className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-muted-foreground">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- TENSION / EDITORIAL ---------- */}
      <section id="how" className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 lg:col-span-4">
            <p className="text-[11px] font-mono tracking-[0.18em] uppercase text-primary">The problem with hiring</p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-[28px] sm:text-[32px] font-semibold leading-[0.95] tracking-tight">
              Distance
              <br />
              <span className="italic font-normal">is the fee</span> you
              <br />
              never see.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-8">
            <div className="grid gap-6 sm:grid-cols-3 border-t border-foreground/15 pt-6">
              {[
                {
                  n: "01",
                  h: "City-wide apps = travel tax",
                  p: "Workers quote travel time into every job. You pay for traffic, not skill.",
                },
                {
                  n: "02",
                  h: "Ghost listings",
                  p: "Profiles with no location, no live status. You message, nobody is actually nearby.",
                },
                {
                  n: "03",
                  h: "Trust without context",
                  p: "Stars without proof. No completion rate, no verification at the point of booking.",
                },
              ].map((c) => (
                <div key={c.n} className="space-y-2">
                  <span className="text-[11px] font-mono text-muted-foreground">— {c.n}</span>
                  <h3 className="text-[15px] font-semibold leading-tight">{c.h}</h3>
                  <p className="text-[13px] leading-5 text-muted-foreground">{c.p}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <p className="text-[13px] font-semibold">LocalLead flips the search. Location first, everything else second.</p>
                <p className="text-[13px] text-muted-foreground">We only show people who can actually walk, cycle, or drive over in minutes.</p>
              </div>
              <div className="shrink-0 rounded-full bg-foreground px-4 py-2 text-center text-[11px] font-mono uppercase tracking-widest text-background">
                0.5 – 3 km radius
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- PRODUCT: TWO PATHS ---------- */}
      <section id="paths" className="border-y border-border bg-card">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-[family-name:var(--font-display)] text-[26px] sm:text-[34px] font-semibold tracking-tight">
              One marketplace, <span className="italic font-normal">two doors.</span>
            </h2>
            <p className="max-w-[36ch] text-[13px] leading-5 text-muted-foreground">
              Same radius engine. Two tailored experiences — posting work and finding it are fundamentally different jobs.
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* customer */}
            <div className="group relative overflow-hidden rounded-[20px] border border-border bg-background p-6 sm:p-7">
              <div className="absolute right-0 top-0 h-[220px] w-[220px] opacity-[0.07]">
                <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
                  <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
                  <circle cx="100" cy="100" r="45" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
              <p className="text-[11px] font-mono tracking-[0.16em] uppercase text-primary">For customers</p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-[22px] font-semibold leading-none">Describe. See. Choose.</h3>
              <ol className="mt-5 space-y-3 text-[13px]">
                {[
                  ["Describe what you need", "Title, photos, budget & timing — 30 seconds."],
                  ["See nearby workers", "Distance, rating, rate, completion % — no hidden travel fees."],
                  ["Book & pay after", "Job status streams live. Rate when done."],
                ].map(([title, desc], i) => (
                  <li key={title} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground text-[11px] font-mono font-bold text-background">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold leading-tight">{title}</p>
                      <p className="text-muted-foreground leading-snug">{desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-6 rounded-xl border border-border bg-card p-3 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-muted grid place-items-center text-[11px] font-bold">R</div>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-semibold leading-none">Rahul · 0.7 km · ★ 4.9 · 312 jobs</p>
                  <p className="text-[11px] font-mono text-muted-foreground">Plumber · ₹600/hr · Available now</p>
                </div>
                <span className="rounded-full bg-primary px-3 py-1 text-[12px] font-semibold text-primary-foreground">
                  Hire
                </span>
              </div>
            </div>

            {/* worker */}
            <div className="group relative overflow-hidden rounded-[20px] border border-foreground bg-foreground p-6 sm:p-7 text-background">
              <p className="text-[11px] font-mono tracking-[0.16em] uppercase text-background/60">For workers</p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-[22px] font-semibold leading-none text-background">
                Your neighbourhood is your pipeline.
              </h3>
              <ol className="mt-5 space-y-3 text-[13px] text-background/85">
                {[
                  ["Set skills & radius", "Choose what you do and how far you'll go."],
                  ["Get matched in realtime", "Jobs ping you the second they're posted nearby."],
                  ["Apply, complete, get paid", "Payouts tracked with bonus & review history."],
                ].map(([title, desc], i) => (
                  <li key={title} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-background text-[11px] font-mono font-bold text-foreground">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold leading-tight text-background">{title}</p>
                      <p className="leading-snug text-background/70">{desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-6 grid grid-cols-3 gap-2 text-center">
                {[
                  ["₹18k", "this month"],
                  ["96%", "completion"],
                  ["4.9", "rating"],
                ].map(([k, l]) => (
                  <div key={k} className="rounded-xl bg-background/10 border border-background/15 py-3">
                    <p className="text-[16px] font-bold leading-none">{k}</p>
                    <p className="text-[11px] font-mono uppercase tracking-wide opacity-70">{l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- TRUST ---------- */}
      <section id="trust" className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 lg:col-span-5">
            <p className="text-[11px] font-mono tracking-[0.18em] uppercase text-primary">Trust, by design</p>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-[28px] font-semibold leading-none tracking-tight">
              You don&apos;t hire a star rating.
              <br />
              <span className="italic font-normal">You hire a record.</span>
            </h2>
            <p className="mt-4 max-w-[38ch] text-[13px] leading-5 text-muted-foreground">
              Every worker card surfaces the signals that actually predict a good job: verification, completion rate, distance, and
              recent reviews — not just an average.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-mono">
              <span className="rounded-full border border-border bg-card px-3 py-1.5">Aadhaar · PAN verified</span>
              <span className="rounded-full border border-border bg-card px-3 py-1.5">Background check</span>
              <span className="rounded-full border border-border bg-card px-3 py-1.5">Live availability</span>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { q: "“Came in 20 minutes, fixed the geyser, left the bathroom cleaner than he found it.”", a: "— Priya S · 0.9 km away" },
                { q: "“No bargaining on travel. Price was exactly as quoted.”", a: "— Aman K · 1.4 km away" },
                { q: "“Second time hiring him. Same quality.”", a: "— Meera J · 0.5 km away" },
              ].map((r) => (
                <div key={r.q} className="rounded-2xl border border-border bg-card p-4 flex flex-col">
                  <p className="text-[13px] leading-5 flex-1"> {r.q}</p>
                  <p className="mt-4 text-[11px] font-mono text-muted-foreground">{r.a}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
              <div className="grid sm:grid-cols-[1.1fr_0.9fr] gap-0">
                <div className="p-5">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">What you see before you book</p>
                  <ul className="mt-3 space-y-2 text-[13px]">
                    <li className="flex justify-between border-b border-dashed border-border py-1.5">
                      <span className="text-muted-foreground">Distance</span>
                      <span className="font-mono font-semibold">0.6 km</span>
                    </li>
                    <li className="flex justify-between border-b border-dashed border-border py-1.5">
                      <span className="text-muted-foreground">Completion rate</span>
                      <span className="font-mono font-semibold">98%</span>
                    </li>
                    <li className="flex justify-between border-b border-dashed border-border py-1.5">
                      <span className="text-muted-foreground">Avg response</span>
                      <span className="font-mono font-semibold">8 min</span>
                    </li>
                    <li className="flex justify-between py-1.5">
                      <span className="text-muted-foreground">Rate</span>
                      <span className="font-semibold">₹500/hr · no travel fee</span>
                    </li>
                  </ul>
                </div>
                <div className="bg-muted/50 p-5 border-t sm:border-t-0 sm:border-l border-border">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Platform fee</p>
                  <p className="mt-2 font-[family-name:var(--font-display)] text-[28px] font-semibold leading-none">8%</p>
                  <p className="text-[12px] text-muted-foreground">Only when the job completes. No subscription, no lead credits.</p>
                  <div className="mt-4 h-1.5 rounded-full bg-border overflow-hidden">
                    <div className="h-full w-[92%] bg-primary rounded-full" />
                  </div>
                  <p className="mt-1 text-[11px] font-mono text-muted-foreground">92% of jobs close within 24h</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="bg-foreground text-background">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-[32px] sm:text-[42px] font-semibold leading-[0.9] tracking-tight">
                Start within
                <br />
                <span className="italic font-normal">your block.</span>
              </h2>
              <p className="mt-3 max-w-[42ch] text-[14px] leading-6 text-background/70">
                Post a job in under a minute or set your availability and let nearby work find you. No subscriptions. No
                middlemen who&apos;ve never been to your street.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:items-end">
              <Link
                href="/login"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-background px-7 py-3.5 text-[14px] font-semibold text-foreground hover:bg-background/90 transition-colors"
              >
                Join LocalLead free <span aria-hidden>→</span>
              </Link>
              <p className="text-[11px] font-mono uppercase tracking-widest text-background/60 text-center sm:text-right">
                Customers & workers — same app, same radius
              </p>
              <div className="mt-2 flex gap-6 text-[11px] font-mono text-background/60 justify-center sm:justify-end">
                <span>● No spam guarantee</span>
                <span>● Cancel anytime</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px]">
          <span className="font-mono text-muted-foreground">
            © {new Date().getFullYear()} LocalLead · Hyperlocal, by design.
          </span>
          <span className="text-muted-foreground">Built for the streets you actually live on.</span>
        </div>
      </footer>
    </div>
  );
}
