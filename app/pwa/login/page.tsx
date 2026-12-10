"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";

export default function PwaLoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        user?: { name: string; email: string; phone: string | null; role: string };
      };
      if (!res.ok || !data.user) {
        setError(data.error ?? "Invalid credentials.");
        return;
      }
      login(
        data.user.email || data.user.phone || identifier.trim(),
        data.user.name,
        data.user.role
      );
      if (data.user.role === "salesman") {
        router.push("/pwa/salesman");
      } else {
        router.push("/pwa/catalog");
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-center">
          <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1B7A4E]">
            CPA Mobile Counter
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-[#14231A]">
            PWA Sign In
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Retailer Counter &amp; Salesman Field Portal
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Mobile Number or Email
            </label>
            <input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. 8303436435 or email"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1B7A4E] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1B7A4E] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#1B7A4E] py-3 text-sm font-bold text-white hover:bg-[#145C3B] disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          New chemist counter?{" "}
          <Link href="/pwa/register" className="font-bold text-[#1B7A4E] hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
