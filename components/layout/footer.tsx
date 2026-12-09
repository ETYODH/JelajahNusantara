import Link from "next/link";
import { ArrowUpRight, Compass, Heart } from "lucide-react";

import BrandMark from "@/components/layout/brand-mark";
import { SITE } from "@/lib/site";

const exploreLinks = [
  { label: "Semua budaya", href: "/jelajah" },
  { label: "Semua daerah", href: "/daerah" },
  { label: "Tentang proyek", href: "/tentang" },
  { label: "Sumber gambar", href: "/tentang#sumber" },
];

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-forest text-parchment">
      <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-40" />
      <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full border-[34px] border-amber/10" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border-[40px] border-clay/15" />

      <div className="container-page relative py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_0.8fr_0.8fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandMark className="h-12 w-12" />
              <span className="flex flex-col leading-none">
                <span className="font-display text-xl font-semibold tracking-tight text-cream">
                  Jelajah<span className="text-amber">Nusantara</span>
                </span>
                <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.3em] text-parchment/50">
                  Warisan Indonesia
                </span>
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-parchment/60">
              {SITE.description}
            </p>

            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-parchment/15 px-4 py-2 text-xs font-semibold text-parchment/70">
              <Compass size={14} className="text-amber" />
              Kenali. Jelajahi. Lestarikan.
            </p>
          </div>

          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber">
              Jelajahi
            </h2>
            <ul className="mt-5 space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-parchment/65 transition hover:text-cream"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={14}
                      className="opacity-0 transition group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber">
              Catatan
            </h2>
            <p className="mt-5 text-sm leading-7 text-parchment/60">
              Proyek edukasi non-komersial untuk mengenalkan budaya Indonesia.
              Sebagian gambar berasal dari Wikimedia Commons dan Wikipedia
              dengan lisensi terbuka.
            </p>
            <Link href="/tentang#sumber" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-parchment/80 transition hover:text-cream">
              Lihat kredit gambar
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-parchment/10 pt-6 text-xs text-parchment/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. Dibuat untuk mengenal
            kekayaan budaya Indonesia.
          </p>
          <p className="inline-flex items-center gap-1.5">
            Dibuat dengan <Heart size={12} className="text-clay" /> untuk
            Nusantara.
          </p>
        </div>
      </div>
    </footer>
  );
}
