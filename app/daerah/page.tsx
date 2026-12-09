import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import DaerahExplorer from "@/components/daerah/explorer";
import PageHero from "@/components/layout/page-hero";
import { budaya } from "@/app/data/budaya";
import { daerah } from "@/app/data/daerah";
import { pickSpread } from "@/lib/collections";
import { REGIONS } from "@/lib/regions";

export const metadata: Metadata = {
  title: "Daerah di Indonesia",
  description:
    "Kenali 38 provinsi Indonesia beserta kekayaan budaya yang tumbuh di dalamnya, dari Sabang sampai Merauke.",
  alternates: { canonical: "/daerah" },
};

type PageProps = {
  searchParams: Promise<{ wilayah?: string }>;
};

export default async function DaerahPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const heroImage = pickSpread(daerah, 1)[0] ?? daerah[0];

  return (
    <main>
      <PageHero
        eyebrow="Jelajah daerah"
        title={
          <>
            Kenali Indonesia lewat{" "}
            <span className="italic text-amber">daerahnya</span>.
          </>
        }
        description="Setiap provinsi menyimpan karakter, tradisi, dan budaya yang berbeda. Mulai dari wilayah yang paling membuatmu penasaran."
        image={
          heroImage
            ? {
                src: heroImage.gambar,
                alt: `${heroImage.nama}, ${heroImage.provinsi}`,
              }
            : undefined
        }
        stats={[
          { label: "Daerah", value: daerah.length },
          { label: "Wilayah", value: REGIONS.length },
          { label: "Budaya", value: budaya.length },
          { label: "Kategori", value: new Set(budaya.map((item) => item.kategori)).size },
        ]}
      />

      <DaerahExplorer initialWilayah={params.wilayah} />

      <section className="container-page pb-4">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-forest px-6 py-12 text-cream sm:px-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[34px] border-amber/10" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber">
                Sudah menemukan daerahmu?
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Lanjutkan dengan budayanya.
              </h2>
              <p className="mt-3 text-sm leading-7 text-parchment/65">
                Telusuri tarian, rumah adat, kuliner, dan tradisi dari seluruh
                Nusantara.
              </p>
            </div>
            <Link href="/jelajah" className="btn-primary shrink-0">
              Jelajah budaya
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
