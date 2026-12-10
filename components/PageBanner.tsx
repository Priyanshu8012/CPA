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
    <div className="border-b border-white/10 bg-[var(--brand-navy)] text-white">
      <div className="page-enter mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-400"
        >
          <Link
            href="/"
            className="transition-colors duration-[var(--duration-fast)] hover:text-[var(--brand-accent)]"
          >
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-200">{breadcrumb}</span>
        </nav>

        <p className="section-label mt-4">{eyebrow}</p>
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
