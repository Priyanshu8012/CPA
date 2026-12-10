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
    <div className="border-b border-slate-800 bg-[#0B0B0B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-400"
        >
          <Link href="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-200">{breadcrumb}</span>
        </nav>

        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
          {description}
        </p>
      </div>
    </div>
  );
}
