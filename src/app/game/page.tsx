import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { TechnoraRunnerGame } from "@/components/coming-soon/TechnoraRunnerGame";

export const metadata = {
  title: "Technora Runner",
  alternates: { canonical: "/game" },
};

export default function GamePage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#090218] p-3 sm:p-6">
      <section className="w-full max-w-4xl border-2 border-[#cbf838] bg-[#17003a] p-3 shadow-[0_0_40px_rgba(203,248,56,0.28)] sm:p-6">
        <header
          className="mb-4 flex items-center justify-between gap-3 border-b border-[#5c388f] pb-3 uppercase"
          style={{ fontFamily: "var(--font-pixel)" }}
        >
          <h1 className="text-sm font-bold tracking-[0.18em] text-[#cbf838] sm:text-base">
            Technora Runner <span className="hidden sm:inline">· Arcade</span>
          </h1>
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 border border-[#5c388f] bg-[#3c206a]/60 px-3 text-xs hover:border-[#cbf838] hover:text-[#cbf838]"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Home
          </Link>
        </header>
        <TechnoraRunnerGame />
      </section>
    </div>
  );
}
