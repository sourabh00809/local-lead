import { NaborLogo } from "@/components/NaborLogo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#F5F2EA] text-[#252923] dark:bg-[#121C18] dark:text-[#F5F2EA]">
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-5 py-5 sm:px-8">
        <NaborLogo href="/" subtitle="Neighbourhood Marketplace" />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        {children}
      </main>
      <footer className="mx-auto w-full max-w-[1200px] px-5 py-5 text-center text-xs text-[#69736B] sm:px-8">
        nabor. — Good work lives closer than you think.
      </footer>
    </div>
  );
}
