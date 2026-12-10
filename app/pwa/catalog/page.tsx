"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { Product, ProductCategory } from "@/data/products";

export default function PwaCatalogPage() {
  const { isAuthenticated, user } = useAuth();
  const { addToCart, totalItems } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d: { products?: Record<string, unknown>[] }) => {
        setProducts(
          (d.products ?? []).map((r) => ({
            id: String(r.id),
            name: String(r.name),
            composition: String(r.composition ?? ""),
            manufacturer: String(r.manufacturer ?? ""),
            category: String(r.category ?? "Tablets & Capsules") as ProductCategory,
            packSize: String(r.pack_size ?? ""),
            mrp: Number(r.mrp ?? 0),
            ptr: Number(r.ptr ?? 0),
            gstPercent: Number(r.gst_percent) === 5 ? 5 : 12,
            inStock: true,
            image: String(r.image || "/images/products/tablets.jpg"),
            hsnCode: String(r.hsn_code || "30049099"),
            batchNo: String(r.batch_no || "CP26A01"),
            expiryDate: String(r.expiry_date || "12/2028"),
            storage: String(r.storage || ""),
            prescriptionRequired: Number(r.prescription_required ?? 1) === 1,
            description: String(r.description ?? ""),
            uses: [],
            dosageInfo: "",
            safetyNotes: [],
          }))
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = !q
      ? products
      : products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.composition.toLowerCase().includes(q) ||
            p.manufacturer.toLowerCase().includes(q)
        );
    return list.slice(0, 60);
  }, [products, search]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-extrabold text-[#14231A]">
              PWA Counter Catalog
            </h1>
            <p className="text-[11px] text-slate-500">
              {isAuthenticated ? `Signed in: ${user?.name}` : "Quick Wholesale Ordering"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/pwa/orders"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
            >
              My Orders
            </Link>
            <Link
              href="/cart"
              className="rounded-lg bg-[#1B7A4E] px-3 py-1.5 text-xs font-bold text-white"
            >
              Cart ({totalItems})
            </Link>
          </div>
        </div>
        <div className="mx-auto mt-2.5 max-w-4xl">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine, composition, company..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-3 px-4 pt-4">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading catalog...
          </div>
        ) : (
          filtered.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs"
            >
              <div className="flex min-w-0 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-14 w-14 shrink-0 rounded-xl border border-slate-100 bg-slate-50 object-contain p-1"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#14231A]">
                    {p.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {p.manufacturer} &bull; {p.packSize}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-[#1B7A4E]">
                    PTR &#8377;{p.ptr.toFixed(2)}{" "}
                    <span className="font-normal text-slate-400 line-through">
                      &#8377;{p.mrp.toFixed(2)}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  addToCart(p, 1);
                  setAddedId(p.id);
                  setTimeout(() => setAddedId(null), 1000);
                }}
                className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold text-white ${
                  addedId === p.id ? "bg-emerald-600" : "bg-[#14231A] hover:bg-[#1B7A4E]"
                }`}
              >
                {addedId === p.id ? "Added" : "+ Add"}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
