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
    <div className="relative hidden xl:block w-64">
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="search"
          value={query}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Medicine, salt, brand…"
          className="w-full rounded-[10px] border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 outline-none focus:border-[var(--brand-accent)] focus:bg-white"
        />
      </div>
      {focused && results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-[10px] border border-slate-200 bg-white shadow-[var(--shadow-xs)]">
          {results.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              onClick={() => setQuery("")}
              className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5 text-[13px] hover:bg-slate-50 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{p.name}</p>
                <p className="truncate text-[11px] text-slate-500">
                  {p.composition} · {p.manufacturer}
                </p>
              </div>
              <span className="shrink-0 font-bold text-[var(--brand-navy)]">
                ₹{p.ptr.toFixed(2)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
