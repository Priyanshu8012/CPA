"use client";

import { useState, type ChangeEvent } from "react";

interface AdminImageFieldProps {
  value: string;
  onChange: (url: string) => void;
  folder: "products" | "banners" | "partners" | "general";
  label?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export default function AdminImageField({
  value,
  onChange,
  folder,
  label,
  placeholder = "Image URL or upload file",
  required = false,
  className = "",
}: AdminImageFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Upload failed");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500">
          {label}
        </label>
      )}
      <div className="flex items-center gap-2">
        {value ? (
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            title="Click to preview image"
            className="group relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-[#1B7A4E]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Preview"
              className="h-full w-full object-cover transition-transform group-hover:scale-110"
            />
          </button>
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        <input
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#14231A] focus:border-[#1B7A4E] focus:outline-none"
        />
        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#1B7A4E] transition-colors hover:bg-emerald-100">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          <span>{uploading ? "Uploading..." : "Upload"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            onChange={(e) => void handleFileChange(e)}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>
      {error && <p className="text-[11px] font-medium text-rose-600">{error}</p>}
      {previewOpen && value && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="relative max-w-3xl w-full overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#14231A]">
                  {label || "Image Preview"}
                </p>
                <p className="truncate text-[11px] text-slate-500">{value}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <div className="flex max-h-[75vh] items-center justify-center bg-slate-100 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt={label || "Image Preview"}
                className="max-h-[68vh] max-w-full rounded-xl object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
