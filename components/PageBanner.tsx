import Link from "next/link";

interface PageBannerProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumb: string;
}

export default function PageBanner({
  eyebrow,
  title,
  description,
  breadcrumb,
}: PageBannerProps) {
  return (
    <div className="bg-[#0B1528] text-white border-b border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-400"
        >
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="font-semibold text-teal-300">{breadcrumb}</span>
        </nav>

        <span className="mt-3 inline-block text-[11px] font-bold uppercase tracking-widest text-amber-400">
          {eyebrow}
        </span>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">{description}</p>
      </div>
    </div>
  );
}
