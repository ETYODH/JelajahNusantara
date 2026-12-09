import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Landmark,
  MapPin,
  Sparkles,
} from "lucide-react";

import BudayaCard from "@/components/cards/budaya-card";
import { budaya } from "@/app/data/budaya";
import { daerah } from "@/app/data/daerah";
import { isSameRegion } from "@/lib/match";
import { regionOf } from "@/lib/regions";
import { SITE } from "@/lib/site";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function findItem(slug: string) {
  return daerah.find((item) => item.slug === slug);
}

function trim(text: string, length = 155) {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trimEnd()}…`;
}

export function generateStaticParams() {
  return daerah.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = findItem(slug);

  if (!item) {
    return { title: "Daerah tidak ditemukan" };
  }

  const description = trim(item.deskripsi);

  return {
    title: `${item.nama} — Budaya & Kekayaan Daerah`,
    description,
    alternates: { canonical: `/daerah/${item.slug}` },
    openGraph: {
      type: "article",
      title: `${item.nama} — Budaya & Kekayaan Daerah`,
      description,
      url: `/daerah/${item.slug}`,
      images: [{ url: item.gambar, alt: item.nama }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.nama} — Budaya & Kekayaan Daerah`,
      description,
      images: [item.gambar],
    },
  };
}

export default async function DetailDaerahPage({ params }: PageProps) {
  const { slug } = await params;
  const item = findItem(slug);

  if (!item) notFound();

  const budayaDaerah = budaya.filter(
    (entry) =>
      isSameRegion(entry.daerah, item.nama) ||
      isSameRegion(entry.daerah, item.provinsi),
  );

  const region = regionOf(item.provinsi);
  const otherRegions = daerah
    .filter(
      (entry) =>
        entry.id !== item.id && regionOf(entry.provinsi) === region,
    )
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AdministrativeArea",
    name: item.nama,
    description: item.deskripsi,
    image: `${SITE.url}${item.gambar}`,
    containedInPlace: { "@type": "Country", name: "Indonesia" },
    isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HERO */}
      <section className="relative min-h-[30rem] overflow-hidden bg-forest text-cream lg:min-h-[34rem]">
        <Image
          src={item.gambar}
          alt={`${item.nama}, ${item.provinsi}`}
          fill
          preload
          loading="eager"
          fetchPriority="high"
          quality={82}
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/15" />

        <div className="container-page relative flex min-h-[30rem] flex-col justify-between py-6 lg:min-h-[34rem] lg:py-8">
          <nav aria-label="Breadcrumb" className="text-xs text-cream/60">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="transition hover:text-cream">
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/daerah" className="transition hover:text-cream">
                  Daerah
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-cream/85">{item.nama}</li>
            </ol>
          </nav>

          <div className="max-w-3xl pb-4">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-clay px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream">
                <MapPin size={12} />
                {item.provinsi}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 bg-ink/25 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream/85 backdrop-blur">
                <Landmark size={12} className="text-amber" />
                {region}
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
              {item.nama}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-cream/70 sm:text-base">
              Mengenal lebih dekat daerah dan kekayaan budaya Nusantara.
            </p>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="container-page -mt-10 pb-4 lg:-mt-14">
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <article className="surface p-6 sm:p-8 lg:p-10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-amber">
                <Landmark size={20} />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-clay">
                  Tentang daerah
                </p>
                <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                  {item.nama}
                </h2>
              </div>
            </div>

            <div className="mt-6 h-px w-full bg-ink/10" />

            <p className="mt-6 text-base leading-8 text-ink/75 sm:text-[1.05rem]">
              {item.deskripsi}
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-parchment p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/40">
                  Nama daerah
                </p>
                <p className="mt-2 font-display text-xl font-semibold text-ink">
                  {item.nama}
                </p>
              </div>
              <div className="rounded-2xl bg-parchment p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/40">
                  Provinsi
                </p>
                <p className="mt-2 font-display text-xl font-semibold text-ink">
                  {item.provinsi}
                </p>
                <p className="mt-2 text-xs text-ink/50">Wilayah {region}</p>
              </div>
            </div>
          </article>

          <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:h-fit">
            <div className="rounded-3xl bg-forest p-6 text-cream shadow-lg">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">
                Kekayaan daerah
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold">
                Budaya {item.nama}
              </h2>
              <p className="mt-3 text-sm leading-6 text-cream/60">
                Temukan budaya yang berasal dari daerah ini.
              </p>

              <div className="my-6 h-px bg-cream/15" />

              <div className="flex items-center justify-between">
                <span className="text-sm text-cream/60">Budaya ditemukan</span>
                <span className="font-display text-3xl font-semibold text-cream">
                  {budayaDaerah.length}
                </span>
              </div>

              <Link
                href={`/jelajah?daerah=${encodeURIComponent(item.nama)}`}
                className="btn-primary mt-7 w-full py-3!"
              >
                <Sparkles size={16} />
                Jelajah budaya
              </Link>
            </div>

            <Link
              href="/daerah"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink/60 transition hover:text-ink"
            >
              <ArrowLeft size={15} />
              Kembali ke semua daerah
            </Link>
          </aside>
        </div>
      </section>

      {/* BUDAYA */}
      <section className="container-page mt-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Warisan budaya</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Budaya dari {item.nama}
            </h2>
          </div>
          {budayaDaerah.length > 3 && (
            <Link
              href={`/jelajah?daerah=${encodeURIComponent(item.nama)}`}
              className="link-arrow"
            >
              Lihat semua
              <ArrowRight size={16} />
            </Link>
          )}
        </div>

        {budayaDaerah.length === 0 ? (
          <div className="mt-8 rounded-[2rem] border border-dashed border-ink/20 bg-cream/60 p-10 text-center">
            <Sparkles size={36} className="mx-auto text-clay" />
            <h3 className="mt-4 font-display text-xl font-semibold">
              Belum ada data budaya
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink/55">
              Data budaya untuk daerah ini belum tersedia. Jelajahi daerah lain
              untuk menemukan lebih banyak cerita.
            </p>
            <Link href="/daerah" className="btn-ink mt-6">
              Jelajah daerah lain
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {budayaDaerah.slice(0, 8).map((entry) => (
              <BudayaCard key={entry.id} item={entry} />
            ))}
          </div>
        )}
      </section>

      {/* DAERAH LAIN DI WILAYAH YANG SAMA */}
      {otherRegions.length > 0 && (
        <section className="container-page mt-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Satu wilayah</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Daerah lain di {region}
              </h2>
            </div>
            <Link href={`/daerah?wilayah=${encodeURIComponent(region)}`} className="link-arrow">
              Lihat wilayah
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {otherRegions.map((entry) => (
              <Link
                key={entry.id}
                href={`/daerah/${entry.slug}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 transition hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-md"
              >
                <div>
                  <p className="font-display text-lg font-semibold text-ink">
                    {entry.nama}
                  </p>
                  <p className="mt-0.5 text-xs text-ink/50">{entry.provinsi}</p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-parchment-deep text-ink transition group-hover:bg-forest group-hover:text-amber">
                  <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
