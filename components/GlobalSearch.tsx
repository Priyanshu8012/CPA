"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PRODUCTS } from "@/data/products";

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.composition.toLowerCase().includes(q) ||
        p.manufacturer.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  return (
    <div className="relative hidden xl:block w-52">
      <input
        type="search"
        value={query}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 180)}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search medicine, salt, brand..."
        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/20"
      />
      {focused && results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {results.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              onClick={() => setQuery("")}
              className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5 text-xs hover:bg-teal-50/60 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{p.name}</p>
                <p className="truncate text-[11px] text-slate-500">
                  {p.composition} • {p.manufacturer}
                </p>
              </div>
              <span className="shrink-0 font-bold text-[#0D9488]">
                ₹{p.ptr.toFixed(2)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
