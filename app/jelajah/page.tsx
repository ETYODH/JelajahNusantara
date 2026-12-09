import type { Metadata } from "next";

import JelajahExplorer from "@/components/jelajah/explorer";
import PageHero from "@/components/layout/page-hero";
import { budaya } from "@/app/data/budaya";
import { daerah } from "@/app/data/daerah";

export const metadata: Metadata = {
  title: "Jelajah Budaya",
  description:
    "Telusuri ratusan budaya Indonesia berdasarkan kategori dan daerah: tarian, rumah adat, kuliner, pakaian, tradisi, dan banyak lagi.",
  alternates: { canonical: "/jelajah" },
};

type PageProps = {
  searchParams: Promise<{
    kategori?: string;
    daerah?: string;
  }>;
};

export default async function JelajahPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const provinsiCount = new Set(daerah.map((item) => item.provinsi)).size;
  const kategoriCount = new Set(budaya.map((item) => item.kategori)).size;

  const heroImage =
    budaya.find((item) => item.kategori === "Tarian") ?? budaya[0];

  return (
    <main>
      <PageHero
        eyebrow="Jelajah budaya"
        title={
          <>
            Temukan budaya yang ingin{" "}
            <span className="italic text-amber">kamu kenal</span>.
          </>
        }
        description="Cari berdasarkan nama, daerah, atau kategori. Semua tersusun rapi agar mudah ditelusuri."
        image={
          heroImage
            ? { src: heroImage.gambar, alt: heroImage.nama }
            : undefined
        }
        stats={[
          { label: "Budaya", value: budaya.length },
          { label: "Kategori", value: kategoriCount },
          { label: "Daerah", value: daerah.length },
          { label: "Provinsi", value: provinsiCount },
        ]}
      />

      <JelajahExplorer
        initialKategori={params.kategori}
        initialDaerah={params.daerah}
      />
    </main>
  );
}
