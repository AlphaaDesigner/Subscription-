"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles, X } from "lucide-react";

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function WelcomeExperience() {
  const [greeting, setGreeting] = useState("Welcome");
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    setGreeting(greetingForHour(new Date().getHours()));
    try {
      const seen = window.localStorage.getItem("alphaa-welcome-seen-v1");
      if (!seen) setShowWelcome(true);
    } catch {
      // Keep the storefront usable if browser storage is unavailable.
    }
  }, []);

  function dismiss() {
    setShowWelcome(false);
    try {
      window.localStorage.setItem("alphaa-welcome-seen-v1", "yes");
    } catch {
      // The welcome dialog can still be dismissed without storage.
    }
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dcecff] bg-gradient-to-r from-white via-[#f4faff] to-[#eaf5ff] px-4 py-3 shadow-[0_8px_25px_rgba(8,120,209,.06)] sm:px-5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0878d1] text-white shadow-lg shadow-blue-900/15"><Sparkles size={19}/></span>
          <div>
            <p className="text-sm font-black text-[#061735]">{greeting}!</p>
            <p className="mt-0.5 text-xs text-[#63758d]">Welcome to ALPHAA DESIGNER. What would you like to explore today?</p>
          </div>
        </div>
        <Link href="/shop" className="inline-flex items-center gap-2 rounded-xl bg-[#061735] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#0878d1]">Explore store <ArrowRight size={14}/></Link>
      </div>

      {showWelcome && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#03112b]/75 p-4 backdrop-blur-md" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="alphaa-welcome-title" className="welcome-pop relative w-full max-w-lg overflow-hidden rounded-[30px] border border-white/20 bg-white shadow-[0_30px_100px_rgba(0,0,0,.35)]">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#04142f] via-[#07366d] to-[#0878d1] px-7 pb-9 pt-8 text-white sm:px-9 sm:pt-10">
              <button type="button" onClick={dismiss} aria-label="Close welcome message" className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"><X size={18}/></button>
              <div className="pointer-events-none absolute -right-14 -top-20 h-56 w-56 rounded-full border-[34px] border-white/[.07]"/>
              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-extrabold tracking-[.18em] text-blue-100"><Sparkles size={13}/> YOU'RE VERY WELCOME</div>
                <p className="mt-6 text-sm font-semibold text-[#9bd8ff]">{greeting}, and welcome!</p>
                <h2 id="alphaa-welcome-title" className="mt-2 max-w-sm text-3xl font-black leading-tight sm:text-4xl">Your digital world starts here.</h2>
                <p className="mt-4 max-w-sm text-sm leading-7 text-blue-100/85">Discover AI tools, creative subscriptions and digital resources — with clear guidance and real human support from ALPHAA DESIGNER.</p>
              </div>
            </div>
            <div className="px-7 py-6 sm:px-9">
              <div className="grid grid-cols-3 gap-2 text-center">
                {[["01","Discover"],["02","Choose"],["03","Get support"]].map(([number,label]) => <div key={number} className="rounded-xl bg-[#f3f8fe] px-2 py-3"><p className="text-[10px] font-black text-[#168be8]">{number}</p><p className="mt-1 text-[11px] font-bold text-[#263b59]">{label}</p></div>)}
              </div>
              <Link href="/shop" onClick={dismiss} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0878d1] to-[#20b8ee] px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5">Explore subscriptions <ArrowRight size={17}/></Link>
              <button type="button" onClick={dismiss} className="mt-3 w-full py-2 text-xs font-semibold text-[#718096] hover:text-[#0878d1]">Maybe later</button>
              <p className="mt-2 text-center text-[10px] text-[#9aa6b6]">We Create. You Stand Out.</p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
