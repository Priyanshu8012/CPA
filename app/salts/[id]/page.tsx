"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import type { Product, ProductCategory } from "@/data/products";

interface SaltItem {
  id: number;
  name: string;
  description: string | null;
}

function SaltDetailContent() {
  const params = useParams<{ id: string }>();
  const id = Number(params?.id ?? 0);

  const [salt, setSalt] = useState<SaltItem | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetch("/api/admin/salts"), fetch("/api/products")])
      .then(async ([sRes, pRes]) => {
        const sData = (await sRes.json()) as { salts?: SaltItem[] };
        const pData = (await pRes.json()) as { products?: Record<string, unknown>[] };
        const found = (sData.salts ?? []).find((s) => s.id === id) ?? null;
        setSalt(found);
        setProducts(
          (pData.products ?? []).map((r) => ({
            id: String(r.id),
            name: String(r.name),
            composition: String(r.composition ?? ""),
            manufacturer: String(r.manufacturer ?? ""),
            category: String(r.category ?? "Tablets & Capsules") as ProductCategory,
            packSize: String(r.pack_size ?? ""),
            mrp: Number(r.mrp ?? 0),
            ptr: Number(r.ptr ?? 0),
            gstPercent: Number(r.gst_percent) === 5 ? 5 : 12,
            inStock: Number(r.in_stock ?? 1) === 1,
            featured: Number(r.featured ?? 0) === 1,
            image: String(r.image || "/images/products/tablets.jpg"),
            hsnCode: String(r.hsn_code || "30049099"),
            batchNo: String(r.batch_no || "CP26A01"),
            expiryDate: String(r.expiry_date || "12/2028"),
            storage: String(r.storage || "Store below 25C."),
            prescriptionRequired: Number(r.prescription_required ?? 1) === 1,
            schemeOffer: r.scheme_offer ? String(r.scheme_offer) : undefined,
            description: String(r.description ?? ""),
            uses: [],
            dosageInfo: "",
            safetyNotes: [],
          }))
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  const matchingProducts = useMemo(() => {
    if (!salt) return [];
    const q = salt.name.toLowerCase();
    return products.filter(
      (p) =>
        p.composition.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q)
    );
  }, [salt, products]);

  return (
    <div className="bg-slate-50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/salts"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] hover:underline"
        >
          &larr; All Salts &amp; Compositions
        </Link>

        {loading ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading formulations...
          </div>
        ) : !salt ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Salt not found.
          </div>
        ) : (
          <>
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
              <h1 className="text-2xl font-extrabold text-[#0B1528] sm:text-3xl">
                {salt.name}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                {salt.description || "Wholesale formulations containing this active salt."}
              </p>
              <p className="mt-3 text-xs font-semibold text-[#0D9488]">
                {matchingProducts.length} matching formulation(s) in catalog
              </p>
            </div>

            {matchingProducts.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                No products matched this salt yet.{" "}
                <Link href="/products" className="font-semibold text-[#0D9488] underline">
                  Browse full catalog
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {matchingProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function SaltDetailPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading formulations...</div>}>
      <SaltDetailContent />
    </Suspense>
  );
}
