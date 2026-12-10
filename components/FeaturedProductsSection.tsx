"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, type Product, type ProductCategory } from "@/data/products";

export default function FeaturedProductsSection() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>(() =>
    PRODUCTS.filter((p) => p.featured).slice(0, 6)
  );

  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: Record<string, unknown>[] } | null) => {
        if (!active || !data?.products || data.products.length === 0) return;

        const mapped: Product[] = data.products.map((r) => ({
          id: String(r.id),
          name: String(r.name),
          composition: String(r.composition ?? ""),
          manufacturer: String(r.manufacturer ?? ""),
          category: String(
            r.category ?? "Tablets & Capsules"
          ) as ProductCategory,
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
        }));

        const featured = mapped.filter((p) => p.featured && p.inStock);
        const picked =
          featured.length > 0
            ? featured.slice(0, 12)
            : mapped
                .filter((p) => p.inStock && p.image.startsWith("/storage/"))
                .slice(0, 12);

        if (picked.length > 0) {
          setFeaturedProducts(picked);
        }
      })
      .catch(() => {
        // Keep fallback
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
              High-Demand Stock
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#0B1528] sm:text-3xl">
              Featured Medicines &amp; Best Sellers
            </h2>
          </div>
          <Link
            href="/products"
            className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-semibold text-[#0D9488] hover:bg-teal-100 transition-colors"
          >
            View All Products &rarr;
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
