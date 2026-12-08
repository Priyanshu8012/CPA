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

const CATEGORY_IMAGES: Record<ProductCategory, string> = {
  "Tablets & Capsules": "/images/products/tablets.jpg",
  "Syrups & Suspensions": "/images/products/syrup.jpg",
  Injections: "/images/products/injection.jpg",
  "Ointments & Creams": "/images/products/ointment.jpg",
  "Surgical & Diagnostics": "/images/products/diagnostics.jpg",
  "Ayurvedic & OTC": "/images/products/ayurvedic.jpg",
};

function normalizeCompany(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(pvt\.?|private|ltd\.?|limited|pharmaceuticals?|pharma|laboratories|labs|healthcare)\b/g, "")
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
      ? Math.max(0, Math.round(((product.mrp - product.ptr) / product.mrp) * 100))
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
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-teal-300 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4 min-w-0">
        <Link
          href={`/products/${product.id}`}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="80px"
            className="object-contain p-1.5"
          />
        </Link>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0D9488]">
              {product.category}
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              {product.packSize}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                product.inStock
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {product.inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <Link
            href={`/products/${product.id}`}
            className="mt-1 block truncate text-base font-bold text-[#0B1528] hover:text-[#0D9488]"
          >
            {product.name}
          </Link>
          <p className="truncate text-xs text-slate-500">
            {product.composition} &bull;{" "}
            <strong className="text-slate-700">{product.manufacturer}</strong>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0 sm:justify-end">
        <div className="text-left sm:text-right">
          <div className="flex items-baseline gap-2 sm:justify-end">
            <span className="text-lg font-extrabold text-[#0B1528]">
              &#8377;{product.ptr.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 line-through">
              &#8377;{product.mrp.toFixed(2)}
            </span>
          </div>
          <div className="text-[11px] font-semibold text-emerald-700">
            {marginPercent}% Margin &bull;{" "}
            <span className="text-[#D97706]">+{product.gstPercent}% GST</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50">
            <button
              type="button"
              disabled={!product.inStock || qty <= 1}
              onClick={() => setQty((prev) => Math.max(1, prev - 1))}
              aria-label="Decrease quantity"
              className="px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200/60 disabled:opacity-40"
            >
              &minus;
            </button>
            <span className="min-w-6 text-center text-xs font-bold text-[#0B1528]">
              {qty}
            </span>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => setQty((prev) => prev + 1)}
              aria-label="Increase quantity"
              className="px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200/60 disabled:opacity-40"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAdd}
            className={`rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors ${
              !product.inStock
                ? "cursor-not-allowed bg-slate-200 text-slate-500"
                : added
                ? "bg-emerald-600"
                : "bg-[#0D9488] hover:bg-[#0F766E]"
            }`}
          >
            {!product.inStock
              ? "Unavailable"
              : added
              ? "Added!"
              : "Add to Cart"}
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
      .catch(() => {
        // Fallback to static PRODUCTS
      });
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
        selectedCategory === "All" ||
        product.category === (selectedCategory as ProductCategory);

      const normProduct = normalizeCompany(product.manufacturer);
      const matchesManufacturer =
        selectedManufacturer === "All" ||
        product.manufacturer.toLowerCase() ===
          selectedManufacturer.toLowerCase() ||
        (normFilter.length > 0 && normProduct === normFilter);

      const matchesPrice =
        priceRange === "all" ||
        (priceRange === "under-100" && product.ptr < 100) ||
        (priceRange === "100-250" &&
          product.ptr >= 100 &&
          product.ptr <= 250) ||
        (priceRange === "above-250" && product.ptr > 250);

      const matchesGst =
        gstFilter === "all" || String(product.gstPercent) === gstFilter;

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

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.ptr - b.ptr;
      if (sortBy === "price-desc") return b.ptr - a.ptr;
      if (sortBy === "margin-desc") {
        const marginA = a.mrp > 0 ? (a.mrp - a.ptr) / a.mrp : 0;
        const marginB = b.mrp > 0 ? (b.mrp - b.ptr) / b.mrp : 0;
        return marginB - marginA;
      }
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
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

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const hasMore = visibleCount < filteredProducts.length;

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

  const filterControls = (
    <div className="space-y-5">
      {/* Category Filter */}
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Category
        </h3>
        <div className="mt-2.5 space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition-all ${
              selectedCategory === "All"
                ? "bg-teal-50 font-bold text-[#0D9488] ring-1 ring-teal-200"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <span>All Categories</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                selectedCategory === "All"
                  ? "bg-white text-[#0D9488]"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {categoryCounts.All}
            </span>
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition-all ${
                selectedCategory === cat.name
                  ? "bg-teal-50 font-bold text-[#0D9488] ring-1 ring-teal-200"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span className="truncate pr-2">{cat.name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  selectedCategory === cat.name
                    ? "bg-white text-[#0D9488]"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {categoryCounts[cat.name]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Manufacturer Filter */}
      <div className="border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="sidebar-manufacturer"
            className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
          >
            Pharma Partner / Mfr
          </label>
          {selectedManufacturer !== "All" && (
            <button
              type="button"
              onClick={() => setSelectedManufacturer("All")}
              className="text-[11px] font-semibold text-[#0D9488] hover:underline"
            >
              Reset
            </button>
          )}
        </div>
        <select
          id="sidebar-manufacturer"
          value={selectedManufacturer}
          onChange={(e) => setSelectedManufacturer(e.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-[#0B1528] focus:border-[#0D9488] focus:bg-white focus:outline-none"
        >
          <option value="All">All 49+ Partners</option>
          {manufacturers.map((mfr) => (
            <option key={mfr} value={mfr}>
              {mfr}
            </option>
          ))}
        </select>
      </div>

      {/* PTR Price Range */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          PTR Price Range
        </h3>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {[
            { value: "all", label: "All Prices" },
            { value: "under-100", label: "Under \u20B9100" },
            { value: "100-250", label: "\u20B9100 \u2013 \u20B9250" },
            { value: "above-250", label: "Above \u20B9250" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setPriceRange(opt.value as PriceRange)}
              className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${
                priceRange === opt.value
                  ? "border-[#0D9488] bg-teal-50 text-[#0D9488]"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* GST Slab */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          GST Slab
        </h3>
        <div className="mt-2.5 flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          {[
            { value: "all", label: "All" },
            { value: "5", label: "5% GST" },
            { value: "12", label: "12% GST" },
          ].map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => setGstFilter(g.value as "all" | "5" | "12")}
              className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                gstFilter === g.value
                  ? "bg-white text-[#0D9488] shadow-2xs"
                  : "text-slate-600 hover:text-[#0B1528]"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability Toggle Switch */}
      <div className="border-t border-slate-100 pt-4">
        <button
          type="button"
          role="switch"
          aria-checked={inStockOnly}
          onClick={() => setInStockOnly((prev) => !prev)}
          className="flex w-full items-center justify-between text-xs font-semibold text-[#0B1528]"
        >
          <span>In Stock Only</span>
          <span
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
              inStockOnly ? "bg-[#0D9488]" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                inStockOnly ? "translate-x-4.5" : "translate-x-1"
              }`}
            />
          </span>
        </button>
      </div>
    </div>
  );

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedManufacturer("All");
    setPriceRange("all");
    setGstFilter("all");
    setInStockOnly(false);
    setSortBy("featured");
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Top Amazon/Flipkart-style Category Strip */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                selectedCategory === "All"
                  ? "border-[#0D9488] bg-teal-50 text-[#0D9488] shadow-2xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1528] text-[10px] font-bold text-white">
                ALL
              </span>
              <div className="text-left">
                <div className="leading-tight">All Products</div>
                <div className="text-[10px] font-normal text-slate-500">
                  {categoryCounts.All} items
                </div>
              </div>
            </button>

            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                    active
                      ? "border-[#0D9488] bg-teal-50 text-[#0D9488] shadow-2xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                    <Image
                      src={CATEGORY_IMAGES[cat.name]}
                      alt={cat.name}
                      fill
                      sizes="32px"
                      className="object-contain p-0.5"
                    />
                  </div>
                  <div className="text-left">
                    <div className="leading-tight whitespace-nowrap">
                      {cat.name}
                    </div>
                    <div className="text-[10px] font-normal text-slate-500">
                      {categoryCounts[cat.name]} items
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main E-Commerce Layout: Sidebar + Product Grid */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Breadcrumb + Search Bar */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-slate-500"
            >
              <Link href="/" className="hover:text-[#0D9488]">
                Home
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#0B1528]">
                Products Catalog
              </span>
              {selectedCategory !== "All" && (
                <>
                  <span>/</span>
                  <span className="font-semibold text-[#0D9488]">
                    {selectedCategory}
                  </span>
                </>
              )}
            </nav>
            <h1 className="mt-1 text-xl font-bold text-[#0B1528] sm:text-2xl">
              {selectedManufacturer !== "All"
                ? `${selectedManufacturer} \u2014 Products`
                : selectedCategory === "All"
                ? "Wholesale Medicine & Pharmacy Catalog"
                : selectedCategory}
            </h1>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:w-1/2">
            <div className="relative flex-1">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicine, salt composition, or company..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-[#0B1528] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              aria-label="Open product filters"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1528] shadow-2xs hover:border-[#0D9488] hover:text-[#0D9488] transition-colors lg:hidden"
            >
              <svg
                className="h-4 w-4 text-[#0D9488]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="7" y1="12" x2="17" y2="12" />
                <line x1="10" y1="18" x2="14" y2="18" />
              </svg>
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0D9488] px-1 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Over Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-[#0B1528]/55 backdrop-blur-xs"
            />
            <aside
              role="dialog"
              aria-modal="true"
              aria-label="Product Filters"
              className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between bg-[#0B1528] px-5 py-4 text-white">
                <div className="flex items-center gap-2">
                  <svg
                    className="h-4 w-4 text-teal-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="4" y1="6" x2="20" y2="6" />
                    <line x1="7" y1="12" x2="17" y2="12" />
                    <line x1="10" y1="18" x2="14" y2="18" />
                  </svg>
                  <h2 className="text-sm font-bold">Filter Products</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <svg
                    className="h-5 w-5"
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
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 rounded-xl bg-[#0D9488] py-2.5 text-xs font-semibold text-white hover:bg-[#0F766E]"
                >
                  Show {filteredProducts.length} Products
                </button>
              </div>
            </aside>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <svg
                    className="h-4 w-4 text-[#0D9488]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="4" y1="6" x2="20" y2="6" />
                    <line x1="7" y1="12" x2="17" y2="12" />
                    <line x1="10" y1="18" x2="14" y2="18" />
                  </svg>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#0B1528]">
                    Filters
                  </h2>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-[#0D9488] hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {filterControls}
            </div>
          </aside>

          {/* Right Product Grid Area */}
          <div className="lg:col-span-9">
            {/* Sort & Active Chips Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
              <div className="text-xs font-medium text-slate-600">
                Showing{" "}
                <strong className="text-[#0B1528]">
                  {visibleProducts.length}
                </strong>{" "}
                of{" "}
                <strong className="text-[#0B1528]">
                  {filteredProducts.length}
                </strong>{" "}
                matching ({products.length} total products)
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={`rounded-md p-1.5 transition-colors ${
                      viewMode === "grid"
                        ? "bg-white text-[#0D9488] shadow-2xs"
                        : "text-slate-500 hover:text-[#0B1528]"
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
                    className={`rounded-md p-1.5 transition-colors ${
                      viewMode === "list"
                        ? "bg-white text-[#0D9488] shadow-2xs"
                        : "text-slate-500 hover:text-[#0B1528]"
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

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="sort-products"
                    className="hidden sm:inline text-xs font-semibold text-slate-500"
                  >
                    Sort by:
                  </label>
                  <select
                    id="sort-products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B1528] focus:border-[#0D9488] focus:outline-none"
                  >
                    <option value="featured">Featured &amp; Popular</option>
                    <option value="price-asc">PTR: Low to High</option>
                    <option value="price-desc">PTR: High to Low</option>
                    <option value="margin-desc">Highest Margin %</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {selectedCategory !== "All" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0D9488] ring-1 ring-teal-200"
                  >
                    Category: {selectedCategory} &times;
                  </button>
                )}
                {selectedManufacturer !== "All" && (
                  <button
                    type="button"
                    onClick={() => setSelectedManufacturer("All")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-[#B45309] ring-1 ring-amber-200"
                  >
                    Partner: {selectedManufacturer} &times;
                  </button>
                )}
                {priceRange !== "all" && (
                  <button
                    type="button"
                    onClick={() => setPriceRange("all")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    Price: {priceRange} &times;
                  </button>
                )}
                {gstFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setGstFilter("all")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    GST: {gstFilter}% &times;
                  </button>
                )}
                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                  >
                    In Stock Only &times;
                  </button>
                )}
              </div>
            )}

            {/* Product Cards Grid */}
            {filteredProducts.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <p className="text-base font-bold text-[#0B1528]">
                  No products matched your current filters.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Looking for a specific medicine or bulk partner stock? Reset
                  filters or send us an inquiry.
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-xl bg-[#0D9488] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0F766E]"
                  >
                    Reset All Filters
                  </button>
                  <Link
                    href="/about"
                    className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-semibold text-[#0B1528] hover:bg-slate-50"
                  >
                    Request Stock Inquiry
                  </Link>
                </div>
              </div>
            ) : viewMode === "list" ? (
              <div className="mt-5 space-y-3">
                {visibleProducts.map((product) => (
                  <ProductListRow key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {filteredProducts.length > 0 && (
              <div ref={sentinelRef} className="mt-8 flex justify-center">
                {hasMore ? (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(filteredProducts.length, prev + 24)
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-xs font-bold text-[#0B1528] shadow-2xs transition hover:border-[#0D9488] hover:text-[#0D9488]"
                  >
                    Load More Products ({filteredProducts.length - visibleProducts.length} remaining)
                  </button>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-500">
                    All {filteredProducts.length} products loaded
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
