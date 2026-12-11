"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, ArrowUpDown, MessageCircle, X } from "lucide-react";
import { categories, products } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

type SortMode = "featured" | "name" | "price-low" | "price-high";

export default function ShopPage() {
  const [catalogue, setCatalogue] = useState(products);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortMode>("featured");

  useEffect(() => {
    fetch("/api/catalog", { cache: "no-store" })
      .then(response => response.json())
      .then(data => { if (Array.isArray(data.products)) setCatalogue(data.products); })
      .catch(() => {});
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("category");
    const search = params.get("search");
    if (requested) setCategory(requested);
    if (search) setQuery(search);
  }, []);

  const categoryOptions = useMemo(
    () => ["All", ...new Set([...categories.map(item => item.name), ...catalogue.map(item => item.category)])],
    [catalogue]
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const result = catalogue.filter(product =>
      (category === "All" || product.category === category) &&
      (!term || `${product.name} ${product.category} ${product.description} ${product.features.join(" ")}`.toLowerCase().includes(term))
    );
    return result.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      return Number(Boolean(b.popular)) - Number(Boolean(a.popular)) || a.name.localeCompare(b.name);
    });
  }, [catalogue, query, category, sort]);

  const resetFilters = () => { setQuery(""); setCategory("All"); setSort("featured"); };

  return <div className="container py-7 sm:py-10">
    <div className="blue-gradient relative overflow-hidden rounded-[26px] p-6 text-white shadow-xl shadow-blue-950/10 sm:p-10">
      <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#9bdcff]">The catalogue</p>
      <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">Explore digital subscriptions</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100/85">Discover AI assistants, creative tools, streaming options and productivity subscriptions to power your next idea.</p>
      <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-semibold">
        <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-white">AI & creative tools</span>
        <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-white">Work & productivity</span>
        <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-white">Entertainment</span>
      </div>
    </div>

    <section aria-label="Catalogue filters" className="mt-6 rounded-2xl border border-[#e7edf5] bg-white p-3 shadow-sm sm:mt-8 sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border border-[#e7edf5] bg-[#fbfdff] px-4 py-3 focus-within:border-[#168be8] focus-within:ring-4 focus-within:ring-[#168be8]/10">
          <Search size={18} className="shrink-0 text-[#8a96a8]" />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search subscriptions, tools or features..." aria-label="Search catalogue" className="min-w-0 w-full bg-transparent text-base outline-none placeholder:text-[#9aa8b9] sm:text-sm" />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="rounded-lg p-1 text-[#8293aa] hover:bg-[#edf5fd]"><X size={16}/></button>}
        </label>
        <label className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[#e7edf5] bg-[#fbfdff] px-4 py-3 text-xs font-semibold text-[#526078] sm:w-auto sm:justify-start">
          <span className="flex items-center gap-2"><ArrowUpDown size={15}/> Sort by</span>
          <select value={sort} onChange={event => setSort(event.target.value as SortMode)} aria-label="Sort products" className="min-w-0 flex-1 bg-transparent text-sm font-bold text-[#031332] outline-none sm:max-w-[165px] sm:flex-none">
            <option value="featured">Featured</option><option value="name">Name A–Z</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#65738a]"><SlidersHorizontal size={15}/> {filtered.length} {filtered.length === 1 ? "result" : "results"} found</div>
        {(query || category !== "All" || sort !== "featured") && <button onClick={resetFilters} className="text-xs font-bold text-[#0878d1] hover:underline">Reset all filters</button>}
      </div>
      <div aria-label="Filter by category" className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
        {categoryOptions.map(item => <button key={item} onClick={() => setCategory(item)} aria-pressed={category === item} className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168be8] focus-visible:ring-offset-2 ${category === item ? "bg-[#031332] text-white shadow-sm" : "border border-[#e7edf5] bg-white text-[#526078] hover:border-[#1b97ff] hover:bg-[#f4faff]"}`}>{item}</button>)}
      </div>
    </section>

    {filtered.length > 0 ? <div className="mt-5 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:mt-6 lg:grid-cols-4">
      {filtered.map(product => <ProductCard key={product.id} product={product}/>)}
    </div> : <div className="mt-6 rounded-3xl border border-dashed border-[#cddded] bg-[#f8fbff] px-5 py-14 text-center sm:py-20">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white text-[#168be8] shadow-sm"><Search size={25}/></div>
      <h2 className="mt-4 text-lg font-bold text-[#031332]">No matching subscriptions</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#65738a]">We couldn’t find a match. Try another search or ask our team to check a tool that is not listed.</p>
      <div className="mt-5 flex flex-col justify-center gap-3 min-[420px]:flex-row">
        <button onClick={resetFilters} className="rounded-xl border border-[#e1eaf4] bg-white px-4 py-3 text-sm font-bold text-[#075ca8]">Clear filters</button>
        <a href={`https://wa.me/2349012919410?text=${encodeURIComponent("Hello ALPHAA DESIGNER, please help me check availability for a subscription not listed in your catalogue.")}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#031332] px-4 py-3 text-sm font-bold text-white"><MessageCircle size={16}/> Request a subscription</a>
      </div>
    </div>}

    <div className="mt-8 rounded-2xl border border-[#e7edf5] bg-[#f8fbff] p-4 text-[11px] leading-6 text-[#738198] sm:mt-10 sm:p-5">Catalogue prices are illustrative starting estimates, not live supplier quotes or guaranteed discounts. Product access, package, region, availability and final price must be confirmed with ALPHAA DESIGNER before payment. Brand names are shown only to identify the requested services; this store is not claiming official affiliation with those providers.</div>
  </div>;
}
