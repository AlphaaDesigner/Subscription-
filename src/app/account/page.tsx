"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  ArrowRight, ClipboardList, Heart, Loader2, LogOut, PackageCheck,
  ShieldCheck, ShoppingBag, UserRound, Headset
} from "lucide-react";

type AccountOrder = {
  id: string;
  order_reference: string;
  total: number;
  currency: string;
  status: string;
  payment_status: string;
  created_at: string;
  items: { product_name: string; variation_name: string | null; quantity: number; line_total: number }[];
};

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState(false);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    let live = true;
    async function run() {
      try {
        const db = createSupabaseBrowserClient();
        const { data: { user: currentUser } } = await db.auth.getUser();
        if (!currentUser) {
          router.replace("/login");
          return;
        }
        const { data: profile } = await db.from("profiles")
          .select("role,full_name").eq("id", currentUser.id).maybeSingle();
        if (live) {
          setUser({
            ...currentUser,
            fullName: profile?.full_name || currentUser.user_metadata?.full_name || ""
          });
          setAdmin(profile?.role === "admin");
          setLoading(false);
        }
        const response = await fetch("/api/account/orders", { cache: "no-store" });
        const orderData = await response.json();
        if (live && response.ok) setOrders(orderData.orders || []);
        if (live) setOrdersLoading(false);
      } catch {
        if (live) {
          setLoading(false);
          setOrdersLoading(false);
        }
      }
    }
    run();
    return () => { live = false; };
  }, [router]);

  async function logout() {
    const db = createSupabaseBrowserClient();
    await db.auth.signOut();
    router.replace("/");
    router.refresh();
  }

  if (loading) {
    return <div className="container flex min-h-[55vh] items-center justify-center">
      <Loader2 className="animate-spin text-[#0878d1]" />
    </div>;
  }

  if (!user) {
    return <div className="container py-20 text-center">
      <h1 className="text-2xl font-black">Account unavailable</h1>
      <Link href="/login" className="mt-4 inline-block text-[#0878d1]">Sign in again</Link>
    </div>;
  }

  const shortcuts = [
    { href: "/track", icon: ClipboardList, title: "Track an order", desc: "Check your order progress with your private tracking key." },
    { href: "/wishlist", icon: Heart, title: "Your wishlist", desc: "Return to the subscriptions you have saved." },
    { href: "/shop", icon: ShoppingBag, title: "Explore subscriptions", desc: "Discover more tools and services in our catalogue." },
    ...(admin ? [{ href: "/admin", icon: ShieldCheck, title: "Admin dashboard", desc: "Manage products, orders, payments and supplier checks." }] : [])
  ];

  return <div className="container max-w-4xl py-12">
    <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#061735,#0a3973,#168be8)] p-7 text-white shadow-xl shadow-blue-950/10 sm:p-10">
      <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[34px] border-white/10"/>
      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-[22px] border border-white/25 bg-white/15 text-2xl font-black shadow-lg backdrop-blur">{(user.fullName||user.email||"A").charAt(0).toUpperCase()}</div>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#a8ddff]">Your personal space</p>
            <h1 className="mt-1 text-2xl font-black sm:text-3xl">Welcome back, {user.fullName?.split(" ")[0] || "there"}!</h1>
            <p className="mt-1 text-xs text-blue-100/80">{user.email}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100">Your orders</p>
          <p className="mt-1 text-2xl font-black">{orders.length}</p>
        </div>
      </div>
      <div className="relative mt-7 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 sm:grid-cols-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-50"><ShieldCheck size={16}/> Secure account</div>
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-50"><PackageCheck size={16}/> Order updates</div>
        <div className="col-span-2 flex items-center gap-2 text-xs font-semibold text-blue-50 sm:col-span-1"><Headset size={16}/> Customer support</div>
      </div>
    </div>

    <div className="mt-7 grid gap-4 sm:grid-cols-2">
      {shortcuts.map(item => {
        const Icon = item.icon;
        return <Link key={item.href} href={item.href} className="group rounded-2xl border border-[#e2ebf6] bg-white p-5 transition hover:-translate-y-1 hover:border-[#9ed2ff] hover:shadow-xl hover:shadow-blue-950/5">
          <div className="flex items-center justify-between">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#eaf4ff] text-[#0878d1]"><Icon size={20}/></span>
            <ArrowRight size={17} className="text-[#9aabc0] transition group-hover:translate-x-1 group-hover:text-[#0878d1]"/>
          </div>
          <h2 className="mt-4 font-extrabold text-[#061735]">{item.title}</h2>
          <p className="mt-1 text-xs leading-5 text-[#75839a]">{item.desc}</p>
        </Link>;
      })}
    </div>

    <section className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#168be8]">Your activity</p>
          <h2 className="mt-1 text-xl font-black text-[#061735]">Recent orders</h2>
        </div>
        <Link href="/track" className="text-xs font-bold text-[#0878d1]">Track an order <ArrowRight size={13} className="inline"/></Link>
      </div>
      {ordersLoading ? <div className="mt-4 rounded-2xl border border-[#e2ebf6] p-6 text-sm text-[#718096]">Loading your orders…</div>
      : orders.length ? <div className="mt-4 grid gap-3">
        {orders.map(order => <article key={order.id} className="rounded-2xl border border-[#e2ebf6] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-[#0878d1]">{order.order_reference}</p>
              <p className="mt-1 text-[10px] text-[#8a96a8]">{new Date(order.created_at).toLocaleDateString()}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-[10px] font-bold capitalize ${order.status==="completed"||order.status==="delivered"?"bg-emerald-50 text-emerald-700":order.status==="cancelled"||order.status==="rejected"?"bg-rose-50 text-rose-700":"bg-[#eaf4ff] text-[#075ca8]"}`}>{order.status.replaceAll("_", " ")}</span>
          </div>
          <div className="mt-3 grid gap-1">
            {order.items.map((item, index) => <p key={index} className="text-xs text-[#526078]">{item.product_name} · {item.variation_name || "Standard"} × {item.quantity}</p>)}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-[#edf2f8] pt-3">
            <span className="text-[10px] font-semibold capitalize text-[#718096]">Payment: {order.payment_status.replaceAll("_", " ")}</span>
            <strong className="text-sm font-black text-[#061735]">{order.currency} {Number(order.total).toFixed(2)}</strong>
          </div>
        </article>)}
      </div> : <div className="mt-4 rounded-2xl border border-dashed border-[#cddded] bg-[#f7fbff] p-7 text-center">
        <PackageCheck className="mx-auto text-[#168be8]" size={26}/>
        <p className="mt-3 text-sm font-bold text-[#061735]">No account orders yet</p>
        <p className="mt-1 text-xs text-[#718096]">Orders placed while you are signed in will appear here. Guest orders can still be checked with their private tracking details.</p>
        <Link href="/shop" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#061735] px-4 py-2.5 text-xs font-bold text-white">Explore subscriptions <ArrowRight size={14}/></Link>
      </div>}
    </section>

    <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e2ebf6] p-5">
      <div>
        <p className="text-sm font-bold text-[#061735]">Account security</p>
        <p className="mt-1 text-xs text-[#75839a]">Signed in securely with your email address.</p>
      </div>
      <button onClick={logout} className="inline-flex items-center gap-2 rounded-xl border border-[#e2ebf6] px-4 py-2.5 text-xs font-bold text-[#526078] hover:bg-[#f6faff]"><LogOut size={15}/> Sign out</button>
    </div>
  </div>;
}
