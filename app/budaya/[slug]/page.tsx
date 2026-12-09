import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  MapPin,
  Tag,
} from "lucide-react";

import BudayaCard from "@/components/cards/budaya-card";
import { budaya } from "@/app/data/budaya";
import { SITE } from "@/lib/site";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function findItem(slug: string) {
  return budaya.find((item) => item.slug === slug);
}

function trim(text: string, length = 155) {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trimEnd()}…`;
}

export function generateStaticParams() {
  return budaya.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = findItem(slug);

  if (!item) {
    return { title: "Budaya tidak ditemukan" };
  }

  const description = trim(item.deskripsi);

  return {
    title: `${item.nama} — ${item.daerah}`,
    description,
    alternates: { canonical: `/budaya/${item.slug}` },
    openGraph: {
      type: "article",
      title: `${item.nama} — ${item.daerah}`,
      description,
      url: `/budaya/${item.slug}`,
      images: [{ url: item.gambar, alt: item.nama }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.nama} — ${item.daerah}`,
      description,
      images: [item.gambar],
    },
  };
}

export default async function DetailBudayaPage({ params }: PageProps) {
  const { slug } = await params;
  const item = findItem(slug);

  if (!item) notFound();

  const related = budaya
    .filter((entry) => entry.id !== item.id && entry.daerah === item.daerah)
    .slice(0, 4);

  const fallbackRelated = budaya.filter(
    (entry) => entry.id !== item.id && entry.kategori === item.kategori,
  );

  const relatedItems = (related.length >= 3 ? related : fallbackRelated).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: item.nama,
    description: item.deskripsi,
    image: `${SITE.url}${item.gambar}`,
    about: item.kategori,
    locationCreated: {
      "@type": "Place",
      name: item.daerah,
      address: { "@type": "PostalAddress", addressCountry: "ID" },
    },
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
          alt={`${item.nama}, ${item.kategori} dari ${item.daerah}`}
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
                <Link href="/jelajah" className="transition hover:text-cream">
                  Jelajah
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-cream/85">{item.nama}</li>
            </ol>
          </nav>

          <div className="max-w-3xl pb-4">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-clay px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream">
                <Tag size={12} />
                {item.kategori}
              </span>
              <Link
                href={`/jelajah?daerah=${encodeURIComponent(item.daerah)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 bg-ink/25 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream/85 backdrop-blur transition hover:bg-ink/40"
              >
                <MapPin size={12} className="text-amber" />
                {item.daerah}
              </Link>
            </div>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
              {item.nama}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-cream/70 sm:text-base">
              Mengenal lebih dekat salah satu kekayaan budaya Indonesia.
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
                <BookOpen size={20} />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-clay">
                  Tentang budaya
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
                  Asal daerah
                </p>
                <p className="mt-2 font-display text-xl font-semibold text-ink">
                  {item.daerah}
                </p>
                <Link
                  href={`/jelajah?daerah=${encodeURIComponent(item.daerah)}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-clay hover:text-clay-dark"
                >
                  Lihat budaya {item.daerah}
                  <ArrowRight size={13} />
                </Link>
              </div>

              <div className="rounded-2xl bg-parchment p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/40">
                  Kategori
                </p>
                <p className="mt-2 font-display text-xl font-semibold text-ink">
                  {item.kategori}
                </p>
                <Link
                  href={`/jelajah?kategori=${encodeURIComponent(item.kategori)}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-clay hover:text-clay-dark"
                >
                  Jelajahi kategori ini
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>

            <div className="mt-8 flex items-start gap-4 rounded-2xl border border-ink/10 bg-cream p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-soft text-ink">
                <Compass size={19} />
              </span>
              <div>
                <h3 className="font-semibold text-ink">
                  Kenali, lalu lestarikan
                </h3>
                <p className="mt-1 text-sm leading-6 text-ink/60">
                  Mengenal budaya adalah langkah pertama untuk menghargainya.
                  Bagikan cerita ini agar warisan Nusantara tetap hidup.
                </p>
              </div>
            </div>
          </article>

          <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:h-fit">
            <div className="rounded-3xl bg-forest p-6 text-cream shadow-lg">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber">
                Sekilas
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold">
                {item.nama}
              </h2>

              <div className="my-6 h-px bg-cream/15" />

              <dl className="space-y-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream/10">
                    <MapPin size={17} />
                  </span>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-cream/45">
                      Daerah
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold">{item.daerah}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream/10">
                    <Tag size={17} />
                  </span>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-cream/45">
                      Kategori
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold">{item.kategori}</dd>
                  </div>
                </div>
              </dl>

              <Link href="/jelajah" className="btn-primary mt-7 w-full py-3!">
                <Compass size={16} />
                Jelajah budaya lain
              </Link>
            </div>

            <Link
              href="/jelajah"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink/60 transition hover:text-ink"
            >
              <ArrowLeft size={15} />
              Kembali menjelajah
            </Link>
          </aside>
        </div>
      </section>

      {/* RELATED */}
      {relatedItems.length > 0 && (
        <section className="container-page mt-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Masih satu cerita</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {related.length >= 3
                  ? `Budaya lain dari ${item.daerah}`
                  : `Budaya ${item.kategori} lainnya`}
              </h2>
            </div>
            <Link
              href={`/jelajah?${related.length >= 3 ? "daerah" : "kategori"}=${encodeURIComponent(
                related.length >= 3 ? item.daerah : item.kategori,
              )}`}
              className="link-arrow"
            >
              Lihat semua
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedItems.map((entry) => (
              <BudayaCard key={entry.id} item={entry} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
