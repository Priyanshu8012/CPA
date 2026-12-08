import { Suspense } from "react";
import ProductsCatalogClient from "@/components/ProductsCatalogClient";

export default function ProductsCatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading products catalog...
        </div>
      }
    >
      <ProductsCatalogClient />
    </Suspense>
  );
}
