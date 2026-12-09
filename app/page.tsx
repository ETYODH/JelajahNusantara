import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Layers,
  MapPin,
  Sparkles,
} from "lucide-react";

import BudayaCard from "@/components/cards/budaya-card";
import DaerahCard from "@/components/cards/daerah-card";
import { categoryIcon } from "@/components/category-icon";
import SectionHeading from "@/components/layout/section-heading";
import { countBy, pickSpread, pickSpreadBy, topEntries } from "@/lib/collections";
import { budaya } from "./data/budaya";
import { daerah } from "./data/daerah";

export default function Home() {
  const kategoriCounts = countBy(budaya, (item) => item.kategori);
  const topKategori = topEntries(kategoriCounts, 8);
  const featuredBudaya = pickSpreadBy(budaya, 6, (item) => item.kategori);
  const featuredDaerah = pickSpread(daerah, 4);
  const heroItems = pickSpread(budaya, 3);
  const provinsiCount = new Set(daerah.map((item) => item.provinsi)).size;

  const [heroMain, heroSecond, heroThird] = heroItems;

  return (
    <main className="overflow-hidden">
      {/* HERO */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-parchment-deep/70" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-amber-soft/50 blur-3xl" />

        <div className="container-page relative grid gap-12 py-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:py-20">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream/80 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-ink/70 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-clay opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-clay" />
              </span>
              Ensiklopedia budaya Indonesia
            </p>

            <h1 className="mt-6 font-display text-[2.9rem] font-semibold leading-[0.98] tracking-[-0.02em] text-ink sm:text-6xl lg:text-[4.4rem]">
              Jelajahi{" "}
              <span className="italic text-clay">Nusantara</span>, kenali budaya
              yang hidup di dalamnya.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-ink/65 sm:text-lg">
              Dari tarian dan rumah adat sampai kuliner dan tradisi — temukan{" "}
              <span className="font-semibold text-ink">{budaya.length} budaya</span>{" "}
              dari{" "}
              <span className="font-semibold text-ink">{daerah.length} daerah</span>{" "}
              di seluruh Indonesia dalam satu arsip visual yang rapi.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/jelajah" className="btn-primary">
                Mulai menjelajah
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/daerah" className="btn-outline">
                <MapPin className="h-4 w-4 text-clay" />
                Lihat daerah
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink/60">
              <span className="inline-flex items-center gap-2">
                <Layers size={16} className="text-clay" />
                {topKategori.length}+ kategori
              </span>
              <span className="h-1 w-1 rounded-full bg-ink/25" />
              <span className="inline-flex items-center gap-2">
                <Compass size={16} className="text-clay" />
                {provinsiCount} provinsi
              </span>
              <span className="h-1 w-1 rounded-full bg-ink/25" />
              <span className="inline-flex items-center gap-2">
                <Sparkles size={16} className="text-clay" />
                Arsip visual
              </span>
            </div>
          </div>

          {/* IMAGE COLLAGE */}
          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -inset-4 rounded-[3rem] weave opacity-60" />
            <div className="relative grid h-[26rem] grid-cols-5 grid-rows-6 gap-4 sm:h-[32rem]">
              {heroMain && (
                <Link
                  href={`/budaya/${heroMain.slug}`}
                  className="group relative col-span-3 row-span-6 overflow-hidden rounded-[2rem] border border-ink/10 bg-forest shadow-[0_30px_60px_-30px_rgba(20,38,31,0.65)]"
                >
                  <Image
                    src={heroMain.gambar}
                    alt={`${heroMain.nama} dari ${heroMain.daerah}`}
                    fill
                    preload
                    loading="eager"
                    fetchPriority="high"
                    quality={82}
                    sizes="(max-width: 1024px) 60vw, 30vw"
                    className="object-cover transition duration-[1100ms] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
                  <div className="absolute inset-x-5 bottom-5 text-cream">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber">
                      {heroMain.kategori}
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-semibold leading-tight">
                      {heroMain.nama}
                    </h2>
                    <p className="mt-1 text-xs text-cream/70">
                      {heroMain.daerah}
                    </p>
                  </div>
                </Link>
              )}

              {heroSecond && (
                <Link
                  href={`/budaya/${heroSecond.slug}`}
                  className="group relative col-span-2 row-span-3 overflow-hidden rounded-[1.6rem] border border-ink/10 bg-forest"
                >
                  <Image
                    src={heroSecond.gambar}
                    alt={`${heroSecond.nama} dari ${heroSecond.daerah}`}
                    fill
                    loading="eager"
                    sizes="(max-width: 1024px) 40vw, 20vw"
                    className="object-cover transition duration-[1100ms] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                  <p className="absolute inset-x-4 bottom-4 font-display text-lg font-semibold leading-tight text-cream">
                    {heroSecond.nama}
                  </p>
                </Link>
              )}

              {heroThird && (
                <Link
                  href={`/budaya/${heroThird.slug}`}
                  className="group relative col-span-2 row-span-3 overflow-hidden rounded-[1.6rem] border border-ink/10 bg-forest"
                >
                  <Image
                    src={heroThird.gambar}
                    alt={`${heroThird.nama} dari ${heroThird.daerah}`}
                    fill
                    loading="eager"
                    sizes="(max-width: 1024px) 40vw, 20vw"
                    className="object-cover transition duration-[1100ms] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                  <p className="absolute inset-x-4 bottom-4 font-display text-lg font-semibold leading-tight text-cream">
                    {heroThird.nama}
                  </p>
                </Link>
              )}
            </div>

            <div className="absolute -bottom-6 left-4 hidden items-center gap-3 rounded-2xl border border-ink/10 bg-cream/95 px-4 py-3 shadow-lg backdrop-blur sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-amber">
                <Compass size={19} />
              </span>
              <div>
                <p className="font-display text-lg font-semibold leading-none text-ink">
                  Sabang → Merauke
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-ink/50">
                  Satu arsip Nusantara
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY MARQUEE */}
      <section className="mt-10 border-y border-ink/10 bg-forest py-4 text-parchment">
        <div className="flex w-max animate-marquee motion-reduce:animate-none">
          {[...topKategori, ...topKategori].map(([kategori], index) => (
            <span
              key={`${kategori}-${index}`}
              className="inline-flex items-center gap-3 whitespace-nowrap px-6 text-[11px] font-bold uppercase tracking-[0.24em] text-parchment/70"
            >
              <span className="h-1.5 w-1.5 rotate-45 bg-amber" />
              {kategori}
            </span>
          ))}
        </div>
      </section>

      {/* STAT BAND */}
      <section className="container-page mt-14">
        <dl className="grid grid-cols-2 gap-y-8 rounded-[2rem] border border-ink/10 bg-cream/70 px-6 py-8 sm:grid-cols-4 sm:px-8">
          {[
            { label: "Budaya", value: budaya.length },
            { label: "Daerah", value: daerah.length },
            { label: "Kategori", value: kategoriCounts.size },
            { label: "Provinsi", value: provinsiCount },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <dt className="text-[10px] font-bold uppercase tracking-[0.24em] text-ink/45">
                {stat.label}
              </dt>
              <dd className="mt-2 font-display text-4xl font-semibold text-ink">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* KATEGORI */}
      <section className="container-page mt-20">
        <SectionHeading
          eyebrow="Mulai dari sini"
          title="Pilih kategori yang paling kamu suka"
          description="Setiap kategori membuka pintu ke cerita yang berbeda — dari gerak tari sampai rasa kuliner."
          action={{ label: "Lihat semua budaya", href: "/jelajah" }}
        />

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {topKategori.map(([kategori, count]) => {
            const Icon = categoryIcon(kategori);
            return (
              <Link
                key={kategori}
                href={`/jelajah?kategori=${encodeURIComponent(kategori)}`}
                className="group flex items-center gap-4 rounded-2xl border border-ink/10 bg-cream p-4 transition duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-lg"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-parchment-deep text-forest transition group-hover:bg-forest group-hover:text-amber">
                  <Icon size={21} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">
                    {kategori}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink/50">
                    {count} budaya
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* BUDAYA PILIHAN */}
      <section className="container-page mt-24">
        <SectionHeading
          eyebrow="Budaya pilihan"
          title="Enam warisan yang layak kamu kenal"
          description="Dipilih dari berbagai kategori dan daerah agar kamu merasakan luasnya Nusantara."
          action={{ label: "Jelajah semua", href: "/jelajah" }}
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredBudaya.map((item) => (
            <BudayaCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* EDITORIAL QUOTE */}
      <section className="container-page mt-24">
        <div className="grid gap-8 overflow-hidden rounded-[2.5rem] border border-ink/10 bg-cream px-6 py-10 sm:px-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-14 lg:py-14">
          <div>
            <p className="eyebrow">Satu Indonesia, banyak cerita</p>
            <p className="mt-4 font-display text-3xl font-semibold leading-[1.15] text-ink sm:text-4xl">
              “Budaya bukan sekadar warisan masa lalu — ia cara kita memahami
              siapa diri kita hari ini.”
            </p>
          </div>
          <div className="text-base leading-8 text-ink/65">
            <p>
              JelajahNusantara merangkum keberagaman budaya Indonesia menjadi
              arsip yang mudah ditelusuri: berdasarkan kategori, daerah, maupun
              kata kunci.
            </p>
            <Link href="/tentang" className="link-arrow mt-5">
              Kenali proyek ini
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* DAERAH */}
      <section className="container-page mt-24">
        <SectionHeading
          eyebrow="Dari Sabang sampai Merauke"
          title="Jelajahi Indonesia lewat daerahnya"
          description="Kenali karakter setiap daerah dan budaya yang tumbuh di dalamnya."
          action={{ label: "Semua daerah", href: "/daerah" }}
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredDaerah.map((item) => (
            <DaerahCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page mt-24">
        <div className="relative overflow-hidden rounded-[2.75rem] bg-forest px-6 py-14 text-cream sm:px-12 lg:px-16 lg:py-20">
          <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-50" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[42px] border-amber/10" />
          <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full border-[42px] border-clay/15" />

          <div className="relative max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-amber">
              Mulai perjalananmu
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              Setiap daerah punya cerita. Temukan milikmu.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-parchment/70">
              Telusuri ratusan budaya Indonesia dengan pencarian dan filter yang
              sederhana. Gratis, terbuka, dan terus bertambah.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/jelajah" className="btn-primary">
                Mulai menjelajah
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/daerah" className="btn-ghost-light">
                Telusuri daerah
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
