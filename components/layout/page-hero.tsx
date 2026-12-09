import Image from "next/image";
import type { ReactNode } from "react";

type PageHeroStat = {
  label: string;
  value: ReactNode;
};

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  description: string;
  image?: { src: string; alt: string };
  stats?: PageHeroStat[];
  children?: ReactNode;
};

export default function PageHero({
  eyebrow,
  title,
  description,
  image,
  stats,
  children,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-forest text-cream">
      {image && (
        <>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            preload
            loading="eager"
            fetchPriority="high"
            quality={82}
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-forest/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-forest/85 to-forest/40" />
        </>
      )}

      <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-30" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[38px] border-amber/10" />

      <div className="container-page relative py-14 sm:py-16 lg:py-20">
        <div className="max-w-3xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-amber">
            {eyebrow}
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-tight sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-parchment/70 sm:text-lg">
            {description}
          </p>

          {children && <div className="mt-8">{children}</div>}
        </div>

        {stats && stats.length > 0 && (
          <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-6 border-t border-parchment/15 pt-7 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dd className="font-display text-3xl font-semibold text-cream">
                  {stat.value}
                </dd>
                <dt className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-parchment/50">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
