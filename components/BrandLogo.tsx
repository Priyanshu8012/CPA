import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
  /** Larger lockup for hero / institutional placements */
  hero?: boolean;
}

export function BrandEmblem({
  className = "h-10 w-auto",
  padded = false,
}: {
  className?: string;
  padded?: boolean;
}) {
  const img = (
    <Image
      src="/cpa_logo_blue.png"
      alt="Chitranshu Pharmaceuticals Logo"
      width={56}
      height={40}
      className={`${className} object-contain shrink-0`}
      priority
    />
  );

  if (padded) {
    return (
      <div className="inline-flex items-center justify-center rounded-[10px] bg-white p-1.5">
        {img}
      </div>
    );
  }

  return img;
}

export default function BrandLogo({
  variant = "light",
  compact = false,
  hero = false,
}: BrandLogoProps) {
  const titleColor = variant === "dark" ? "text-white" : "text-[var(--brand-navy)]";
  const size = hero ? "text-2xl sm:text-3xl" : compact ? "text-base" : "text-[17px] sm:text-[19px]";
  const emblem = hero ? "h-12 w-auto sm:h-14" : compact ? "h-8 w-auto" : "h-10 w-auto";

  const lockup = (
    <>
      <BrandEmblem className={emblem} padded={variant === "dark"} />
      <div className="flex flex-col leading-none">
        <span
          className={`${size} font-extrabold tracking-[-0.03em] ${titleColor}`}
        >
          Chitranshu
        </span>
        <span
          className={`${
            hero ? "text-[11px] sm:text-xs tracking-[0.22em]" : "text-[9.5px] sm:text-[10.5px] tracking-[0.16em]"
          } font-bold text-[var(--brand-accent)] uppercase mt-1`}
        >
          Pharmaceuticals
        </span>
      </div>
    </>
  );

  if (hero) {
    return (
      <div className="flex items-center gap-3.5 shrink-0" aria-label="Chitranshu Pharmaceuticals">
        {lockup}
      </div>
    );
  }

  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0">
      {lockup}
    </Link>
  );
}
