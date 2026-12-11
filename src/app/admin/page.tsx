import Link from "next/link";
import { AdminClient } from "@/components/admin-client";
import { Activity, ArrowUpRight, Boxes, ClipboardList, LayoutDashboard, LifeBuoy, ShieldCheck, Store } from "lucide-react";

const nav = [
  { label: "Overview", href: "#admin-overview", icon: LayoutDashboard },
  { label: "Products & catalogue", href: "#catalogue", icon: Boxes },
  { label: "Orders & payments", href: "#orders", icon: ClipboardList },
  { label: "Supplier connection", href: "#supplier", icon: Activity },
];

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[#f3f7fc] text-[#0a1830]">
      <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[252px_minmax(0,1fr)]">
        <aside className="hidden border-r border-[#e1eaf4] bg-[#061735] px-5 py-7 text-white lg:flex lg:flex-col">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#51b8ff] to-[#0878d1] text-lg font-black shadow-lg shadow-blue-950/30">A</div>
            <div><p className="text-sm font-black tracking-[.12em]">ALPHAA</p><p className="mt-0.5 text-[10px] font-semibold tracking-[.2em] text-blue-200">DESIGNER · ADMIN</p></div>
          </Link>
          <div className="mt-10">
            <p className="px-3 text-[10px] font-bold uppercase tracking-[.2em] text-blue-300/70">Workspace</p>
            <nav className="mt-3 grid gap-1">
              {nav.map(({label,href,icon:Icon},index)=><a key={href} href={href} className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold transition ${index===0?"bg-white/10 text-white":"text-blue-100/70 hover:bg-white/5 hover:text-white"}`}><Icon size={16} className="text-[#64bdff]"/>{label}{index===0&&<span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#64bdff]"/>}</a>)}
            </nav>
          </div>
          <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.06] p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0d3766] text-[#80caff]"><ShieldCheck size={18}/></div>
            <p className="mt-3 text-xs font-bold">Secure workspace</p>
            <p className="mt-1 text-[11px] leading-5 text-blue-100/60">Admin access is protected by Supabase authentication and role checks.</p>
            <Link href="/" className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#80caff]">View storefront <ArrowUpRight size={13}/></Link>
          </div>
        </aside>
        <section className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-[#e1eaf4] bg-white/90 px-4 py-3 backdrop-blur-xl sm:px-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 lg:hidden"><div className="grid h-9 w-9 place-items-center rounded-xl bg-[#061735] text-sm font-black text-white">A</div><div><p className="text-xs font-black tracking-wider text-[#061735]">ALPHAA DESIGNER</p><p className="text-[10px] text-[#718096]">Admin workspace</p></div></div>
              <div className="hidden lg:block"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#168be0]">Store operations</p><p className="mt-0.5 text-sm font-bold text-[#061735]">Administration</p></div>
              <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/> Protected area</span><Link href="/" className="rounded-lg border border-[#e1eaf4] px-3 py-2 text-[11px] font-bold text-[#526078] hover:bg-[#f5f9fd]">Storefront <ArrowUpRight size={12} className="ml-1 inline"/></Link></div>
            </div>
            <nav className="mt-3 flex gap-2 overflow-x-auto pb-0.5 lg:hidden">{nav.map(({label,href,icon:Icon})=><a key={href} href={href} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#f1f7fd] px-3 py-2 text-[10px] font-bold text-[#31516f]"><Icon size={13}/>{label}</a>)}</nav>
          </header>
          <div className="px-4 py-6 sm:px-7 sm:py-8">
            <div className="relative mb-7 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#061735] via-[#0b3265] to-[#0878d1] px-6 py-7 text-white shadow-xl shadow-blue-950/10 sm:px-8 sm:py-9">
              <div className="pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full border-[36px] border-white/[.06]"/><div className="pointer-events-none absolute -bottom-28 right-1/4 h-52 w-52 rounded-full bg-[#43b5ff]/10 blur-3xl"/>
              <div className="relative max-w-2xl"><div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-blue-100"><Store size={12}/> Alphaa control centre</div><h1 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">Your store. Under control.</h1><p className="mt-2 max-w-xl text-xs leading-6 text-blue-100/80 sm:text-sm">Manage subscriptions, review payments, track fulfilment and monitor your supplier connection from one secure workspace.</p></div>
            </div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#168be0]">Management console</p><h2 className="mt-1 text-xl font-black tracking-tight text-[#061735] sm:text-2xl">Dashboard overview</h2></div><div className="text-[10px] text-[#7a879a]">ALPHAA DESIGNER · PRIVATE ADMIN</div></div>
            <AdminClient/>
            <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#e1eaf4] py-5 text-[10px] text-[#8491a3]"><span>© {new Date().getFullYear()} Alphaa Designer · Admin workspace</span><span className="inline-flex items-center gap-1"><LifeBuoy size={12}/> Need support? Contact the store owner.</span></footer>
          </div>
        </section>
      </div>
    </main>
  );
}
