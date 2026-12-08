"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import AdminImageField from "@/components/AdminImageField";
import AdminShell from "@/components/AdminShell";

function EditPartnerContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id ?? "";

  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetch(`/api/partners/${id}`)
      .then((res) => res.json())
      .then((data: { partner?: Record<string, unknown>; error?: string }) => {
        if (!active) return;
        if (!data.partner) {
          setError(data.error ?? "Partner not found");
          setLoading(false);
          return;
        }
        const p = data.partner;
        setName(String(p.name ?? ""));
        setLogoUrl(String(p.logo_url ?? ""));
        setIsActive(Number(p.is_active ?? 1) === 1);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError("Failed to load partner");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSavedMsg("");

    try {
      const res = await fetch(`/api/partners/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          logoUrl,
          isActive,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to update partner");
        return;
      }
      setSavedMsg("Partner updated successfully");
      setTimeout(() => {
        try {
          sessionStorage.setItem("cpa_admin_tab", "partners");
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
      activeSection="partners"
      breadcrumb="Pharma Partners / Edit Brand"
      title={name || `Edit Partner #${id}`}
      backLabel="Back to Partners"
    >
      <div className="mx-auto max-w-3xl">
        {loading && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            Loading partner details...
          </div>
        )}

        {!loading && error && !name && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-xs text-rose-700">
            {error}
          </div>
        )}

        {!loading && (name || !error) && (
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

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Partner / Manufacturer Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <AdminImageField
              folder="partners"
              label="Partner Logo (Click thumbnail to preview)"
              placeholder="Logo URL or upload brand logo"
              value={logoUrl}
              onChange={setLogoUrl}
            />

            <label className="flex items-center gap-2 pt-1 text-xs font-semibold text-[#0B1528] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#0D9488]"
              />
              Active on Storefront
            </label>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
              <Link
                href="/admin"
                onClick={() => {
                  try {
                    sessionStorage.setItem("cpa_admin_tab", "partners");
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
                {saving ? "Saving..." : "Save Partner"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminShell>
  );
}

export default function EditPartnerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 p-8 text-center text-xs text-slate-500">
          Loading editor...
        </div>
      }
    >
      <EditPartnerContent />
    </Suspense>
  );
}
