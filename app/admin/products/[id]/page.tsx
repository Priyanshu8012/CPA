"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import AdminImageField from "@/components/AdminImageField";
import AdminShell from "@/components/AdminShell";
import { CATEGORIES } from "@/data/products";

interface ProductForm {
  id: string;
  name: string;
  composition: string;
  manufacturer: string;
  category: string;
  packSize: string;
  mrp: string;
  ptr: string;
  gstPercent: string;
  hsnCode: string;
  batchNo: string;
  expiryDate: string;
  schemeOffer: string;
  description: string;
  image: string;
  inStock: boolean;
  featured: boolean;
}

function EditProductContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id ?? "";

  const [form, setForm] = useState<ProductForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetch(`/api/products/${id}`)
      .then((res) => res.json())
      .then((data: { product?: Record<string, unknown>; error?: string }) => {
        if (!active) return;
        if (!data.product) {
          setError(data.error ?? "Product not found");
          setLoading(false);
          return;
        }
        const p = data.product;
        setForm({
          id: String(p.id ?? id),
          name: String(p.name ?? ""),
          composition: String(p.composition ?? ""),
          manufacturer: String(p.manufacturer ?? ""),
          category: String(p.category ?? CATEGORIES[0].name),
          packSize: String(p.pack_size ?? ""),
          mrp: String(p.mrp ?? ""),
          ptr: String(p.ptr ?? ""),
          gstPercent: String(p.gst_percent ?? "12"),
          hsnCode: String(p.hsn_code ?? "30049099"),
          batchNo: String(p.batch_no ?? ""),
          expiryDate: String(p.expiry_date ?? ""),
          schemeOffer: String(p.scheme_offer ?? ""),
          description: String(p.description ?? ""),
          image: String(p.image ?? "/images/products/tablets.jpg"),
          inStock: Number(p.in_stock ?? 1) === 1,
          featured: Number(p.featured ?? 0) === 1,
        });
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError("Failed to load product details");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    setSavedMsg("");

    try {
      const res = await fetch(`/api/products/${form.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          composition: form.composition,
          manufacturer: form.manufacturer,
          category: form.category,
          packSize: form.packSize,
          mrp: Number(form.mrp),
          ptr: Number(form.ptr),
          gstPercent: Number(form.gstPercent),
          hsnCode: form.hsnCode,
          batchNo: form.batchNo,
          expiryDate: form.expiryDate,
          schemeOffer: form.schemeOffer.trim() || null,
          description: form.description,
          image: form.image,
          inStock: form.inStock,
          featured: form.featured,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to save changes");
        return;
      }
      setSavedMsg("Product updated successfully");
      setTimeout(() => {
        try {
          sessionStorage.setItem("cpa_admin_tab", "products");
        } catch {
          // Ignore
        }
        router.push("/admin");
      }, 600);
    } catch {
      setError("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      activeSection="products"
      breadcrumb="Products Catalog / Edit SKU"
      title={form ? form.name : `Edit Product (${id})`}
      backLabel="Back to Products"
    >
      <div className="mx-auto max-w-4xl">
        {loading && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            Loading product details...
          </div>
        )}

        {!loading && error && !form && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-xs text-rose-700">
            {error}
          </div>
        )}

        {form && (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-xl border border-slate-200 bg-white p-6"
          >
            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}
            {savedMsg && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700">
                {savedMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Medicine Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Salt Composition *
                </label>
                <input
                  required
                  value={form.composition}
                  onChange={(e) =>
                    setForm({ ...form, composition: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Manufacturer *
                </label>
                <input
                  required
                  value={form.manufacturer}
                  onChange={(e) =>
                    setForm({ ...form, manufacturer: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Pack Size *
                </label>
                <input
                  required
                  value={form.packSize}
                  onChange={(e) =>
                    setForm({ ...form, packSize: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Scheme / Free Offer
                </label>
                <input
                  placeholder="e.g. 10+1 Free"
                  value={form.schemeOffer}
                  onChange={(e) =>
                    setForm({ ...form, schemeOffer: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  MRP (&#8377;) *
                </label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  PTR Wholesale (&#8377;) *
                </label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.ptr}
                  onChange={(e) => setForm({ ...form, ptr: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  GST %
                </label>
                <select
                  value={form.gstPercent}
                  onChange={(e) =>
                    setForm({ ...form, gstPercent: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="12">12% GST</option>
                  <option value="5">5% GST</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  HSN Code
                </label>
                <input
                  value={form.hsnCode}
                  onChange={(e) =>
                    setForm({ ...form, hsnCode: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Batch No
                </label>
                <input
                  value={form.batchNo}
                  onChange={(e) =>
                    setForm({ ...form, batchNo: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Expiry Date
                </label>
                <input
                  placeholder="MM/YYYY"
                  value={form.expiryDate}
                  onChange={(e) =>
                    setForm({ ...form, expiryDate: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5 space-y-4">
              <AdminImageField
                folder="products"
                label="Product Image (Click thumbnail to preview)"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Product Description / Clinical Notes
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#14231A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.inStock}
                    onChange={(e) =>
                      setForm({ ...form, inStock: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#1B7A4E]"
                  />
                  In Stock (Available for ordering)
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#14231A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#1B7A4E]"
                  />
                  Featured Product
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
              <Link
                href="/admin"
                onClick={() => {
                  try {
                    sessionStorage.setItem("cpa_admin_tab", "products");
                  } catch {
                    // Ignore
                  }
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#1B7A4E] px-6 py-2 text-xs font-semibold text-white hover:bg-[#145C3B] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Product Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminShell>
  );
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 p-8 text-center text-xs text-slate-500">
          Loading editor...
        </div>
      }
    >
      <EditProductContent />
    </Suspense>
  );
}
