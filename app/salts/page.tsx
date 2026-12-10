"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

interface SaltItem {
  id: number;
  name: string;
  description: string | null;
}

export default function SaltsIndexPage() {
  const [salts, setSalts] = useState<SaltItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/salts")
      .then((r) => (r.ok ? r.json() : { salts: [] }))
      .then((d: { salts?: SaltItem[] }) => {
        setSalts(d.salts ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return salts;
    return salts.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description ?? "").toLowerCase().includes(q)
    );
  }, [salts, search]);

  return (
    <div className="bg-slate-50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1B7A4E] ring-1 ring-emerald-200">
              Active Pharmaceutical Ingredients
            </span>
            <h1 className="mt-2 text-3xl font-extrabold text-[#14231A]">
              Browse Medicines by Salt / Composition
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Explore wholesale formulations grouped by active salt ingredient.
            </p>
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search salt name..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm shadow-2xs focus:border-[#1B7A4E] focus:outline-none sm:w-72"
          />
        </div>

        {loading ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading salts directory...
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No salts matched your search.
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => (
              <Link
                key={s.id}
                href={`/salts/${s.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-[#1B7A4E] hover:shadow-md"
              >
                <div>
                  <h2 className="text-lg font-bold text-[#14231A] group-hover:text-[#1B7A4E]">
                    {s.name}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {s.description || "View wholesale formulations containing this active salt."}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-[#1B7A4E]">
                  <span>View Products</span>
                  <span>&rsaquo;</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
