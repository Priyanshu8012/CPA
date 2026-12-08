"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/data/products";

export default function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!isAuthenticated) {
      router.push(
        `/login?reason=cart&redirect=${encodeURIComponent(pathname)}`
      );
      return;
    }
    const ok = addToCart(product, qty);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    }
  };

  return (
    <div className="mt-6 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex w-fit items-center rounded-xl border border-slate-300 bg-white">
          <button
            type="button"
            disabled={!product.inStock || qty <= 1}
            onClick={() => setQty((prev) => Math.max(1, prev - 1))}
            aria-label="Decrease quantity"
            className="px-4 py-3 text-base font-bold text-slate-700 hover:bg-slate-100 rounded-l-xl disabled:opacity-40"
          >
            &minus;
          </button>
          <span className="min-w-10 text-center text-sm font-bold text-[#0B1528]">
            {qty}
          </span>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => setQty((prev) => prev + 1)}
            aria-label="Increase quantity"
            className="px-4 py-3 text-base font-bold text-slate-700 hover:bg-slate-100 rounded-r-xl disabled:opacity-40"
          >
            +
          </button>
        </div>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={handleAdd}
          className={`w-full sm:w-auto sm:flex-1 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all ${!product.inStock
            ? "cursor-not-allowed bg-slate-300 text-slate-500 shadow-none"
            : added
              ? "bg-emerald-600"
              : "bg-gradient-to-r from-[#0D9488] to-[#0F766E] hover:from-[#0F766E] hover:to-[#115E59]"
            }`}
        >
          {!product.inStock
            ? "Currently Out of Stock"
            : !isAuthenticated
              ? `Add to Cart \u2014 \u20B9${(product.ptr * qty).toFixed(2)}`
              : !isAuthenticated
                ? `Add to Cart \u2014 \u20B9${(product.ptr * qty).toFixed(2)}`
                : added
                  ? `Added ${qty} to Order Cart`
                  : `Add to Cart \u2014 \u20B9${(product.ptr * qty).toFixed(2)}`}
        </button>
      </div>





      {!product.inStock && (
        <p className="text-xs text-rose-600 font-medium">
          This item is temporarily out of stock.{" "}
          <Link href="/about" className="underline font-semibold">
            Request restock alert / bulk inquiry
          </Link>
          .
        </p>
      )}
    </div>
  );
}
