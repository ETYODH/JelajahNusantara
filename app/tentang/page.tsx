import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Compass,
  Heart,
  Layers,
  Map,
  Search,
  Sparkles,
} from "lucide-react";

import PageHero from "@/components/layout/page-hero";
import SectionHeading from "@/components/layout/section-heading";
import { budaya } from "@/app/data/budaya";
import { daerah } from "@/app/data/daerah";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tentang",
  description:
    "JelajahNusantara adalah arsip visual terbuka untuk mengenal budaya dan daerah Indonesia — dibuat untuk memudahkan siapa saja menjelajah warisan Nusantara.",
  alternates: { canonical: "/tentang" },
};

const features = [
  {
    icon: Compass,
    title: "Jelajah budaya",
    description:
      "Telusuri tarian, rumah adat, kuliner, pakaian, tradisi, dan warisan dari berbagai daerah.",
    href: "/jelajah",
    label: "Mulai jelajah",
  },
  {
    icon: Map,
    title: "Kenali daerah",
    description:
      "Lihat 38 provinsi dan budaya yang tumbuh di dalamnya, dari Sabang sampai Merauke.",
    href: "/daerah",
    label: "Lihat daerah",
  },
  {
    icon: Search,
    title: "Pencarian & filter",
    description:
      "Cari berdasarkan nama, daerah, atau kategori. Temukan yang kamu butuhkan dalam hitungan detik.",
    href: "/jelajah",
    label: "Coba pencarian",
  },
  {
    icon: Camera,
    title: "Arsip visual",
    description:
      "Gambar beresolusi tinggi dan komposisi yang rapi agar setiap budaya tampil dengan layak.",
    href: "/jelajah",
    label: "Lihat galeri",
  },
];

const stats = [
  { label: "Budaya", value: budaya.length },
  { label: "Daerah", value: daerah.length },
  { label: "Kategori", value: new Set(budaya.map((item) => item.kategori)).size },
  { label: "Provinsi", value: new Set(daerah.map((item) => item.provinsi)).size },
];

export default function TentangPage() {
  const heroImage =
    daerah.find((item) => item.nama === "Papua") ??
    daerah.find((item) => item.nama.includes("Papua")) ??
    daerah[0];

  return (
    <main>
      <PageHero
        eyebrow="Tentang kami"
        title={
          <>
            Mengenal Indonesia,{" "}
            <span className="italic text-amber">menjaga budayanya</span>.
          </>
        }
        description="JelajahNusantara hadir untuk mengajak siapa saja mengenal kekayaan budaya, daerah, dan keberagaman Indonesia lewat informasi yang mudah dipahami."
        image={
          heroImage
            ? {
                src: heroImage.gambar,
                alt: `${heroImage.nama}, ${heroImage.provinsi}`,
              }
            : undefined
        }
        stats={stats}
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/jelajah" className="btn-primary">
            Mulai menjelajah
            <ArrowRight size={16} />
          </Link>
          <Link href="/daerah" className="btn-ghost-light">
            <Map size={16} />
            Lihat daerah
          </Link>
        </div>
      </PageHero>

      {/* MENGAPA */}
      <section className="container-page mt-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <p className="eyebrow">Mengapa dibuat?</p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-4xl">
              Indonesia bukan hanya{" "}
              <span className="italic text-clay">satu budaya</span>.
            </h2>
          </div>

          <div className="space-y-5 text-base leading-8 text-ink/65">
            <p>
              Indonesia memiliki keberagaman budaya yang sangat luas. Setiap
              daerah memiliki bahasa, tradisi, kesenian, rumah adat, pakaian,
              hingga kebiasaan masyarakat yang berbeda.
            </p>
            <p>
              JelajahNusantara dibuat sebagai ruang sederhana untuk mengenal
              keberagaman tersebut — supaya informasi tentang budaya Indonesia
              lebih mudah ditemukan, dipahami, dan dinikmati.
            </p>
            <p>
              Dengan mengenal budaya, kita dapat semakin menghargai identitas
              dan keberagaman yang dimiliki Indonesia.
            </p>
          </div>
        </div>
      </section>

      {/* FITUR */}
      <section className="container-page mt-20">
        <SectionHeading
          eyebrow="Yang bisa kamu temukan"
          title="Jelajahi Indonesia dari berbagai sisi"
          description="Empat cara sederhana untuk mulai mengenal Nusantara."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.title}
                href={feature.href}
                className="group flex flex-col rounded-3xl border border-ink/10 bg-cream p-6 transition duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-lg"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-amber">
                  <Icon size={21} />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold text-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-7 text-ink/60">
                  {feature.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-clay">
                  {feature.label}
                  <ArrowRight
                    size={14}
                    className="transition group-hover:translate-x-1"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PRINSIP */}
      <section className="container-page mt-20">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-forest px-6 py-12 text-cream sm:px-10 lg:px-14 lg:py-16">
          <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-40" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[38px] border-amber/10" />

          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber">
                Prinsip kami
              </p>
              <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Mengenal adalah langkah pertama untuk menghargai.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-parchment/65 sm:text-base">
                Kami percaya bahwa semakin banyak orang mengenal keberagaman
                Indonesia, semakin besar pula rasa bangga dan kepedulian
                terhadap budaya Nusantara.
              </p>
              <Link href="/jelajah" className="btn-primary mt-8">
                Mulai menjelajah
                <Sparkles size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-cream/12 bg-cream/5 p-5 backdrop-blur">
                <Layers size={18} className="text-amber" />
                <p className="mt-4 font-display text-2xl font-semibold">
                  {budaya.length}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-cream/50">
                  Budaya
                </p>
              </div>
              <div className="rounded-2xl border border-cream/12 bg-cream/5 p-5 backdrop-blur">
                <Map size={18} className="text-amber" />
                <p className="mt-4 font-display text-2xl font-semibold">
                  {daerah.length}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-cream/50">
                  Daerah
                </p>
              </div>
              <div className="rounded-2xl border border-cream/12 bg-cream/5 p-5 backdrop-blur">
                <BookOpen size={18} className="text-amber" />
                <p className="mt-4 font-display text-2xl font-semibold">
                  {stats[2].value}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-cream/50">
                  Kategori
                </p>
              </div>
              <div className="rounded-2xl border border-cream/12 bg-cream/5 p-5 backdrop-blur">
                <Heart size={18} className="text-amber" />
                <p className="mt-4 font-display text-2xl font-semibold">1</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-cream/50">
                  Nusantara
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SUMBER */}
      <section id="sumber" className="container-page mt-20 scroll-mt-28">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <p className="eyebrow">Sumber & lisensi</p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl">
              Tentang data dan gambar
            </h2>
            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-3xl border border-ink/10">
              <Image
                src={heroImage?.gambar ?? budaya[0].gambar}
                alt="Ilustrasi kebudayaan Indonesia"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
              <p className="absolute inset-x-5 bottom-5 text-xs leading-6 text-cream/85">
                Sebagian besar gambar berasal dari Wikimedia Commons dan
                Wikipedia dengan lisensi terbuka.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="surface p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-ink">
                Data budaya
              </h3>
              <p className="mt-2 text-sm leading-7 text-ink/60">
                Data disusun dari berbagai sumber edukasi dan referensi umum,
                lalu diringkas agar mudah dipahami. Setiap entri mencantumkan
                daerah asal dan kategori budaya.
              </p>
            </div>

            <div className="surface p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-ink">
                Gambar
              </h3>
              <p className="mt-2 text-sm leading-7 text-ink/60">
                Gambar dioptimalkan ke format WebP agar ringan namun tetap
                tajam. Kredit dan tautan sumber tersedia di berkas kredit
                gambar proyek.
              </p>
              <a
                href="/images/credits.json"
                target="_blank"
                rel="noreferrer"
                className="link-arrow mt-4"
              >
                Buka kredit gambar
                <ArrowRight size={15} />
              </a>
            </div>

            <div className="rounded-3xl border border-ink/10 bg-parchment-deep/60 p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-ink">
                Proyek terbuka
              </h3>
              <p className="mt-2 text-sm leading-7 text-ink/60">
                {SITE.name} adalah proyek edukasi non-komersial. Jika kamu
                menemukan data yang perlu diperbaiki, kontribusi dan koreksi
                sangat terbuka.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page mt-20">
        <div className="rounded-[2.5rem] border border-ink/10 bg-cream px-6 py-12 text-center sm:px-10">
          <p className="eyebrow justify-center">Jelajah sekarang</p>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Mari mengenal Indonesia lebih dekat.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-ink/60">
            Mulai perjalananmu untuk mengenal berbagai budaya dan daerah yang
            membuat Indonesia begitu beragam.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/jelajah" className="btn-ink">
              Jelajah budaya
              <ArrowRight size={16} />
            </Link>
            <Link href="/daerah" className="btn-outline">
              Lihat daerah
              <Map size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
