"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { PHARMA_PARTNERS } from "@/data/partners";
import {
  CATEGORIES,
  PRODUCTS,
  type Product,
  type ProductCategory,
} from "@/data/products";

type SortOption = "featured" | "price-asc" | "price-desc" | "margin-desc";
type PriceRange = "all" | "under-100" | "100-250" | "above-250";
type ViewMode = "grid" | "list";

function normalizeCompany(name: string): string {
  return name
    .toLowerCase()
    .replace(
      /\b(pvt\.?|private|ltd\.?|limited|pharmaceuticals?|pharma|laboratories|labs|healthcare)\b/g,
      ""
    )
    .replace(/[^a-z0-9]/g, "");
}

export default function ProductsCatalogClient() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "All";
  const initialManufacturer = searchParams.get("manufacturer") ?? "All";

  return (
    <ProductsCatalogInner
      key={`${initialCategory}::${initialManufacturer}`}
      initialCategory={initialCategory}
      initialManufacturer={initialManufacturer}
    />
  );
}

function ProductListRow({ product }: { product: Product }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const marginPercent =
    product.mrp > 0
      ? Math.max(
          0,
          Math.round(((product.mrp - product.ptr) / product.mrp) * 100)
        )
      : 0;

  const handleAdd = () => {
    if (!isAuthenticated) {
      router.push(
        `/login?reason=cart&redirect=${encodeURIComponent(pathname)}`
      );
      return;
    }
    if (addToCart(product, qty)) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1200);
    }
  };

  return (
    <div className="hover-lift flex w-full flex-col gap-4 border border-[var(--border)] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex min-w-0 items-center gap-4">
        <Link
          href={`/products/${product.id}`}
          className="relative h-[72px] w-[72px] shrink-0 overflow-hidden border border-slate-200 bg-slate-50"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="72px"
            className="object-contain p-2"
          />
        </Link>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {product.category}
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-[11px] font-medium text-slate-500">
              {product.packSize}
            </span>
            <span
              className={`text-[11px] font-semibold ${
                product.inStock ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {product.inStock ? "In stock" : "Out of stock"}
            </span>
          </div>

          <Link
            href={`/products/${product.id}`}
            className="mt-1 block truncate text-[15px] font-bold tracking-tight text-[var(--brand-navy)] transition-colors hover:text-[var(--brand-accent)]"
          >
            {product.name}
          </Link>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {product.composition}
            <span className="text-slate-300"> · </span>
            <span className="font-semibold text-slate-700">
              {product.manufacturer}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0 sm:justify-end">
        <div className="text-left sm:text-right">
          <div className="flex items-baseline gap-2 sm:justify-end">
            <span className="text-xl font-extrabold tracking-tight text-[var(--brand-navy)]">
              ₹{product.ptr.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 line-through">
              ₹{product.mrp.toFixed(2)}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] font-semibold text-slate-600">
            {marginPercent}% margin · GST {product.gstPercent}%
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50">
            <button
              type="button"
              disabled={!product.inStock || qty <= 1}
              onClick={() => setQty((prev) => Math.max(1, prev - 1))}
              aria-label="Decrease quantity"
              className="px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-white disabled:opacity-40"
            >
              −
            </button>
            <span className="min-w-7 text-center text-xs font-bold text-[var(--brand-navy)]">
              {qty}
            </span>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => setQty((prev) => prev + 1)}
              aria-label="Increase quantity"
              className="px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-white disabled:opacity-40"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAdd}
            className={`rounded-[10px] px-4 py-2.5 text-xs font-semibold transition-colors ${
              !product.inStock
                ? "cursor-not-allowed bg-slate-300 text-slate-600"
                : added
                  ? "bg-emerald-600 text-white"
                  : "bg-[var(--brand-accent)] text-[var(--brand-navy)] hover:bg-[var(--brand-navy)] hover:text-white"
            }`}
          >
            {!product.inStock ? "Unavailable" : added ? "Added" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductsCatalogInner({
  initialCategory,
  initialManufacturer,
}: {
  initialCategory: string;
  initialManufacturer: string;
}) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [partnerNames, setPartnerNames] = useState<string[]>(
    PHARMA_PARTNERS.map((p) => p.name)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    CATEGORIES.some((c) => c.name === initialCategory) ? initialCategory : "All"
  );
  const [selectedManufacturer, setSelectedManufacturer] =
    useState<string>(initialManufacturer);
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [gstFilter, setGstFilter] = useState<"all" | "5" | "12">("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/products"), fetch("/api/partners")])
      .then(async ([prodRes, partRes]) => {
        if (!active) return;
        if (prodRes.ok) {
          const d = (await prodRes.json()) as {
            products?: {
              id: string;
              name: string;
              composition: string;
              manufacturer: string;
              category: ProductCategory;
              pack_size: string;
              mrp: number;
              ptr: number;
              gst_percent: number;
              in_stock: number;
              featured: number;
              image: string;
              hsn_code: string;
              batch_no: string;
              expiry_date: string;
              storage: string;
              prescription_required: number;
              scheme_offer: string | null;
              description: string | null;
            }[];
          };
          if (d.products && d.products.length > 0) {
            setProducts(
              d.products.map((r) => ({
                id: r.id,
                name: r.name,
                composition: r.composition,
                manufacturer: r.manufacturer,
                category: r.category,
                packSize: r.pack_size,
                mrp: Number(r.mrp),
                ptr: Number(r.ptr),
                gstPercent: Number(r.gst_percent) === 5 ? 5 : 12,
                inStock: r.in_stock === 1,
                featured: r.featured === 1,
                image: r.image || "/images/products/tablets.jpg",
                hsnCode: r.hsn_code || "30049099",
                batchNo: r.batch_no || "CP26A01",
                expiryDate: r.expiry_date || "12/2028",
                storage: r.storage || "Store below 25C.",
                prescriptionRequired: r.prescription_required === 1,
                schemeOffer: r.scheme_offer ?? undefined,
                description: r.description ?? "",
                uses: [],
                dosageInfo: "",
                safetyNotes: [],
              }))
            );
          }
        }
        if (partRes.ok) {
          const pd = (await partRes.json()) as {
            partners?: { name: string; is_active: number }[];
          };
          if (pd.partners && pd.partners.length > 0) {
            setPartnerNames(
              pd.partners.filter((p) => p.is_active === 1).map((p) => p.name)
            );
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const manufacturers = useMemo(() => {
    const unique = new Set<string>([
      ...products.map((p) => p.manufacturer),
      ...partnerNames,
    ]);
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [products, partnerNames]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    for (const cat of CATEGORIES) {
      counts[cat.name] = products.filter((p) => p.category === cat.name).length;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const normFilter = normalizeCompany(selectedManufacturer);

    const list = products.filter((product) => {
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.composition.toLowerCase().includes(q) ||
        product.manufacturer.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const matchesManufacturer =
        selectedManufacturer === "All" ||
        product.manufacturer === selectedManufacturer ||
        normalizeCompany(product.manufacturer).includes(normFilter) ||
        normFilter.includes(normalizeCompany(product.manufacturer));

      const matchesPrice =
        priceRange === "all" ||
        (priceRange === "under-100" && product.ptr < 100) ||
        (priceRange === "100-250" && product.ptr >= 100 && product.ptr <= 250) ||
        (priceRange === "above-250" && product.ptr > 250);

      const matchesGst =
        gstFilter === "all" || product.gstPercent === Number(gstFilter);

      const matchesStock = !inStockOnly || product.inStock;

      return (
        matchesQuery &&
        matchesCategory &&
        matchesManufacturer &&
        matchesPrice &&
        matchesGst &&
        matchesStock
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === "price-asc") return a.ptr - b.ptr;
      if (sortBy === "price-desc") return b.ptr - a.ptr;
      if (sortBy === "margin-desc") {
        const ma = a.mrp > 0 ? (a.mrp - a.ptr) / a.mrp : 0;
        const mb = b.mrp > 0 ? (b.mrp - b.ptr) / b.mrp : 0;
        return mb - ma;
      }
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return sorted;
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedManufacturer,
    priceRange,
    gstFilter,
    inStockOnly,
    sortBy,
  ]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const hasMore = visibleCount < filteredProducts.length;

  useEffect(() => {
    setVisibleCount(24);
  }, [
    searchQuery,
    selectedCategory,
    selectedManufacturer,
    priceRange,
    gstFilter,
    inStockOnly,
    sortBy,
  ]);

  useEffect(() => {
    if (!hasMore) return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(filteredProducts.length, prev + 24)
          );
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, filteredProducts.length]);

  const activeFilterCount =
    (selectedCategory !== "All" ? 1 : 0) +
    (selectedManufacturer !== "All" ? 1 : 0) +
    (priceRange !== "all" ? 1 : 0) +
    (gstFilter !== "all" ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const hasActiveFilters = searchQuery.trim() !== "" || activeFilterCount > 0;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedManufacturer("All");
    setPriceRange("all");
    setGstFilter("all");
    setInStockOnly(false);
    setSortBy("featured");
  };

  const filterControls = (
    <div className="space-y-6">
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
          Category
        </h3>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`flex w-full items-center justify-between border-l-2 px-3 py-2 text-left text-[13px] transition-colors ${
              selectedCategory === "All"
                ? "border-[var(--brand-accent)] bg-slate-50 font-semibold text-[var(--brand-navy)]"
                : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-[var(--brand-navy)]"
            }`}
          >
            <span>All categories</span>
            <span className="text-[11px] font-medium text-slate-400">
              {categoryCounts.All}
            </span>
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`flex w-full items-center justify-between gap-2 border-l-2 px-3 py-2 text-left text-[13px] transition-colors ${
                selectedCategory === cat.name
                  ? "border-[var(--brand-accent)] bg-slate-50 font-semibold text-[var(--brand-navy)]"
                  : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-[var(--brand-navy)]"
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className="shrink-0 text-[11px] font-medium text-slate-400">
                {categoryCounts[cat.name]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="sidebar-manufacturer"
            className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400"
          >
            Manufacturer
          </label>
          {selectedManufacturer !== "All" && (
            <button
              type="button"
              onClick={() => setSelectedManufacturer("All")}
              className="text-[11px] font-semibold text-[var(--brand-accent)] hover:underline"
            >
              Reset
            </button>
          )}
        </div>
        <select
          id="sidebar-manufacturer"
          value={selectedManufacturer}
          onChange={(e) => setSelectedManufacturer(e.target.value)}
          className="mt-2.5 w-full rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px] font-medium text-[var(--brand-navy)] focus:border-[var(--brand-accent)] focus:bg-white focus:outline-none"
        >
          <option value="All">All partners</option>
          {manufacturers.map((mfr) => (
            <option key={mfr} value={mfr}>
              {mfr}
            </option>
          ))}
        </select>
      </div>

      <div className="border-t border-slate-100 pt-5">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
          PTR range
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            { value: "all", label: "All" },
            { value: "under-100", label: "Under ₹100" },
            { value: "100-250", label: "₹100–250" },
            { value: "above-250", label: "Above ₹250" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setPriceRange(opt.value as PriceRange)}
              className={`rounded-[10px] border px-2.5 py-2 text-xs font-semibold transition-colors ${
                priceRange === opt.value
                  ? "border-[var(--brand-accent)] bg-[var(--brand-accent)]/8 text-[var(--brand-accent)]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-5">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
          GST slab
        </h3>
        <div className="mt-3 flex rounded-[10px] border border-slate-200 bg-slate-50 p-1">
          {[
            { value: "all", label: "All" },
            { value: "5", label: "5%" },
            { value: "12", label: "12%" },
          ].map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => setGstFilter(g.value as "all" | "5" | "12")}
              className={`flex-1 rounded-[8px] py-2 text-xs font-semibold transition-colors ${
                gstFilter === g.value
                  ? "bg-white text-[var(--brand-navy)] shadow-sm"
                  : "text-slate-500 hover:text-[var(--brand-navy)]"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-5">
        <button
          type="button"
          role="switch"
          aria-checked={inStockOnly}
          onClick={() => setInStockOnly((prev) => !prev)}
          className="flex w-full items-center justify-between text-[13px] font-semibold text-[var(--brand-navy)]"
        >
          <span>In stock only</span>
          <span
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              inStockOnly ? "bg-[var(--brand-accent)]" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                inStockOnly ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="border-b border-slate-800 bg-[var(--brand-navy)] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Wholesale catalog
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
            Medicines &amp; supplies
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            Search by brand, salt composition, or pack size. PTR visible for
            registered retailers.
          </p>

          <div className="mt-6 max-w-2xl">
            <label htmlFor="catalog-search" className="sr-only">
              Search products
            </label>
            <div className="relative">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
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
                ref={searchRef}
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Medicine, salt, or manufacturer…"
                className="w-full rounded-[10px] border border-slate-600 bg-white py-3 pl-10 pr-20 text-sm text-[var(--brand-navy)] placeholder:text-slate-400 outline-none focus:border-[var(--brand-accent)]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    searchRef.current?.focus();
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-semibold text-slate-500 hover:text-[var(--brand-navy)]"
                >
                  Clear
                </button>
              ) : (
                <span className="absolute right-3 top-1/2 hidden -translate-y-1/2 text-[11px] text-slate-400 sm:inline">
                  {products.length} SKUs
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="sticky top-[calc(4.25rem+1.75rem)] z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={`shrink-0 border-b-2 px-4 py-3.5 text-[13px] font-semibold transition-colors ${
                selectedCategory === "All"
                  ? "border-[var(--brand-accent)] text-[var(--brand-navy)]"
                  : "border-transparent text-slate-500 hover:text-[var(--brand-navy)]"
              }`}
            >
              All
              <span className="ml-1.5 text-[11px] font-medium text-slate-400">
                {categoryCounts.All}
              </span>
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`shrink-0 border-b-2 px-4 py-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat.name
                    ? "border-[var(--brand-accent)] text-[var(--brand-navy)]"
                    : "border-transparent text-slate-500 hover:text-[var(--brand-navy)]"
                }`}
              >
                {cat.name}
                <span className="ml-1.5 text-[11px] font-medium text-slate-400">
                  {categoryCounts[cat.name]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-[var(--brand-navy)]/55"
            />
            <aside
              role="dialog"
              aria-modal="true"
              aria-label="Product filters"
              className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h2 className="text-sm font-bold text-[var(--brand-navy)]">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-[10px] border border-slate-200 p-2 text-slate-600"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">{filterControls}</div>

              <div className="flex items-center gap-2.5 border-t border-slate-200 bg-slate-50 p-4">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-[10px] border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="btn-primary flex-1 !py-2.5 text-xs"
                >
                  Show {filteredProducts.length} products
                </button>
              </div>
            </aside>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-36 border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  Filters
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-[var(--brand-accent)] hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="p-5">{filterControls}</div>
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white px-4 py-3">
              <p className="text-sm text-slate-600">
                Showing{" "}
                <span className="font-semibold text-[var(--brand-navy)]">
                  {filteredProducts.length}
                </span>{" "}
                of {products.length}
                {searchQuery.trim() ? (
                  <>
                    {" "}
                    · “{searchQuery.trim()}”
                  </>
                ) : null}
              </p>

              <div className="flex flex-nowrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[var(--brand-navy)] lg:hidden"
                >
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand-accent)] px-1 text-[10px] font-bold text-[var(--brand-navy)]">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <div className="flex items-center rounded-[10px] border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={`rounded-[8px] p-2 transition-colors ${
                      viewMode === "grid"
                        ? "bg-white text-[var(--brand-accent)] shadow-sm"
                        : "text-slate-400 hover:text-[var(--brand-navy)]"
                    }`}
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="3" y="3" width="7" height="7" />
                      <rect x="14" y="3" width="7" height="7" />
                      <rect x="3" y="14" width="7" height="7" />
                      <rect x="14" y="14" width="7" height="7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={`rounded-[8px] p-2 transition-colors ${
                      viewMode === "list"
                        ? "bg-white text-[var(--brand-accent)] shadow-sm"
                        : "text-slate-400 hover:text-[var(--brand-navy)]"
                    }`}
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <line x1="8" y1="6" x2="21" y2="6" />
                      <line x1="8" y1="12" x2="21" y2="12" />
                      <line x1="8" y1="18" x2="21" y2="18" />
                      <line x1="3" y1="6" x2="3.01" y2="6" />
                      <line x1="3" y1="12" x2="3.01" y2="12" />
                      <line x1="3" y1="18" x2="3.01" y2="18" />
                    </svg>
                  </button>
                </div>

                <select
                  id="sort-products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[var(--brand-navy)] focus:border-[var(--brand-accent)] focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">PTR: Low → High</option>
                  <option value="price-desc">PTR: High → Low</option>
                  <option value="margin-desc">Highest margin</option>
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Active
                </span>
                {selectedCategory !== "All" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[var(--brand-navy)] hover:border-slate-300"
                  >
                    {selectedCategory}
                    <span aria-hidden className="text-slate-400">
                      ×
                    </span>
                  </button>
                )}
                {selectedManufacturer !== "All" && (
                  <button
                    type="button"
                    onClick={() => setSelectedManufacturer("All")}
                    className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[var(--brand-navy)] hover:border-slate-300"
                  >
                    {selectedManufacturer}
                    <span aria-hidden className="text-slate-400">
                      ×
                    </span>
                  </button>
                )}
                {priceRange !== "all" && (
                  <button
                    type="button"
                    onClick={() => setPriceRange("all")}
                    className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[var(--brand-navy)] hover:border-slate-300"
                  >
                    PTR: {priceRange}
                    <span aria-hidden className="text-slate-400">
                      ×
                    </span>
                  </button>
                )}
                {gstFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setGstFilter("all")}
                    className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[var(--brand-navy)] hover:border-slate-300"
                  >
                    GST {gstFilter}%
                    <span aria-hidden className="text-slate-400">
                      ×
                    </span>
                  </button>
                )}
                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[var(--brand-navy)] hover:border-slate-300"
                  >
                    In stock
                    <span aria-hidden className="text-slate-400">
                      ×
                    </span>
                  </button>
                )}
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[var(--brand-navy)] hover:border-slate-300"
                  >
                    “{searchQuery.trim()}”
                    <span aria-hidden className="text-slate-400">
                      ×
                    </span>
                  </button>
                )}
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="mt-6 border border-slate-200 bg-white px-6 py-14 text-center">
                <p className="text-base font-bold text-[var(--brand-navy)]">
                  No products matched your criteria
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                  Adjust filters or send a bulk inquiry for a specific SKU.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="btn-primary !px-5 !py-2.5 text-xs"
                  >
                    Reset filters
                  </button>
                  <Link
                    href="/about"
                    className="btn-secondary !px-5 !py-2.5 text-xs"
                  >
                    Stock inquiry
                  </Link>
                </div>
              </div>
            ) : viewMode === "list" ? (
              <div className="mt-5 space-y-2">
                {visibleProducts.map((product) => (
                  <ProductListRow key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {filteredProducts.length > 0 && (
              <div ref={sentinelRef} className="mt-10 flex justify-center">
                {hasMore ? (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(filteredProducts.length, prev + 24)
                      )
                    }
                    className="rounded-[10px] border border-slate-200 bg-white px-6 py-2.5 text-xs font-bold text-[var(--brand-navy)] transition hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)]"
                  >
                    Load more · {filteredProducts.length - visibleProducts.length}{" "}
                    left
                  </button>
                ) : (
                  <p className="text-xs font-medium text-slate-400">
                    All {filteredProducts.length} products loaded
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
