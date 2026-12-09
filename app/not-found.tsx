import Link from "next/link";
import { ArrowRight, Compass, Home, MapPin } from "lucide-react";

import BrandMark from "@/components/layout/brand-mark";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-5 py-20">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-amber-soft/50 blur-3xl" />

      <div className="relative w-full max-w-xl text-center">
        <div className="flex justify-center">
          <BrandMark className="h-16 w-16" />
        </div>

        <p className="mt-8 font-display text-[6rem] font-semibold leading-none tracking-tight text-clay/25 sm:text-[8rem]">
          404
        </p>

        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Halaman tidak ditemukan
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-ink/60 sm:text-base">
          Sepertinya halaman atau budaya yang kamu cari belum tersedia. Mari
          kembali menjelajah dari tempat yang tepat.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-ink">
            <Home size={16} />
            Kembali ke beranda
          </Link>
          <Link href="/jelajah" className="btn-outline">
            <Compass size={16} className="text-clay" />
            Jelajah budaya
          </Link>
          <Link href="/daerah" className="btn-outline">
            <MapPin size={16} className="text-clay" />
            Lihat daerah
          </Link>
        </div>

        <Link
          href="/jelajah"
          className="mt-10 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-ink/40 transition hover:text-clay"
        >
          Mulai dari awal
          <ArrowRight size={14} />
        </Link>
      </div>
    </main>
  );
}
