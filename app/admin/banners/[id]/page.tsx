"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import AdminImageField from "@/components/AdminImageField";
import AdminShell from "@/components/AdminShell";

interface BannerForm {
  id: number;
  image: string;
  badge: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  shortLabel: string;
  sortOrder: string;
  isActive: boolean;
}

function EditBannerContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id ?? "";

  const [form, setForm] = useState<BannerForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetch(`/api/banners/${id}`)
      .then((res) => res.json())
      .then((data: { banner?: Record<string, unknown>; error?: string }) => {
        if (!active) return;
        if (!data.banner) {
          setError(data.error ?? "Banner not found");
          setLoading(false);
          return;
        }
        const b = data.banner;
        setForm({
          id: Number(b.id),
          image: String(b.image ?? "/images/hero-banner.jpg"),
          badge: String(b.badge ?? ""),
          titlePrefix: String(b.title_prefix ?? ""),
          titleHighlight: String(b.title_highlight ?? ""),
          titleSuffix: String(b.title_suffix ?? ""),
          description: String(b.description ?? ""),
          primaryCtaLabel: String(b.primary_cta_label ?? ""),
          primaryCtaHref: String(b.primary_cta_href ?? ""),
          secondaryCtaLabel: String(b.secondary_cta_label ?? ""),
          secondaryCtaHref: String(b.secondary_cta_href ?? ""),
          shortLabel: String(b.short_label ?? ""),
          sortOrder: String(b.sort_order ?? 0),
          isActive: Number(b.is_active ?? 1) === 1,
        });
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError("Failed to load banner");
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
      const res = await fetch(`/api/banners/${form.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: form.image,
          badge: form.badge,
          titlePrefix: form.titlePrefix,
          titleHighlight: form.titleHighlight,
          titleSuffix: form.titleSuffix,
          description: form.description,
          primaryCtaLabel: form.primaryCtaLabel,
          primaryCtaHref: form.primaryCtaHref,
          secondaryCtaLabel: form.secondaryCtaLabel,
          secondaryCtaHref: form.secondaryCtaHref,
          shortLabel: form.shortLabel,
          sortOrder: Number(form.sortOrder) || 0,
          isActive: form.isActive,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to update banner");
        return;
      }
      setSavedMsg("Banner updated successfully");
      setTimeout(() => {
        try {
          sessionStorage.setItem("cpa_admin_tab", "banners");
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
      activeSection="banners"
      breadcrumb="Hero Banners / Edit Slide"
      title={form ? form.shortLabel : `Edit Banner #${id}`}
      backLabel="Back to Banners"
    >
      <div className="mx-auto max-w-4xl">
        {loading && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            Loading banner details...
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
            className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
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

            <AdminImageField
              folder="banners"
              required
              label="Banner Background Image (Click thumbnail to preview)"
              value={form.image}
              onChange={(url) => setForm({ ...form, image: url })}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Slide Short Label *
                </label>
                <input
                  required
                  value={form.shortLabel}
                  onChange={(e) =>
                    setForm({ ...form, shortLabel: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600">
                  Top Badge Text
                </label>
                <input
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Headline Prefix
                </label>
                <input
                  value={form.titlePrefix}
                  onChange={(e) =>
                    setForm({ ...form, titlePrefix: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Headline Highlight (Teal)
                </label>
                <input
                  value={form.titleHighlight}
                  onChange={(e) =>
                    setForm({ ...form, titleHighlight: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600">
                  Headline Suffix
                </label>
                <input
                  value={form.titleSuffix}
                  onChange={(e) =>
                    setForm({ ...form, titleSuffix: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600">
                  Description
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
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Primary Button Label
                </label>
                <input
                  value={form.primaryCtaLabel}
                  onChange={(e) =>
                    setForm({ ...form, primaryCtaLabel: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Primary Button Link
                </label>
                <input
                  value={form.primaryCtaHref}
                  onChange={(e) =>
                    setForm({ ...form, primaryCtaHref: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Secondary Button Label
                </label>
                <input
                  value={form.secondaryCtaLabel}
                  onChange={(e) =>
                    setForm({ ...form, secondaryCtaLabel: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Secondary Button Link
                </label>
                <input
                  value={form.secondaryCtaHref}
                  onChange={(e) =>
                    setForm({ ...form, secondaryCtaHref: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 pt-1 text-xs font-semibold text-[#0B1528] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="h-4 w-4 accent-[#0D9488]"
              />
              Show this banner on Homepage
            </label>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
              <Link
                href="/admin"
                onClick={() => {
                  try {
                    sessionStorage.setItem("cpa_admin_tab", "banners");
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
                className="rounded-lg bg-[#0D9488] px-6 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Banner Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminShell>
  );
}

export default function EditBannerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 p-8 text-center text-xs text-slate-500">
          Loading editor...
        </div>
      }
    >
      <EditBannerContent />
    </Suspense>
  );
}
