import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

import type { Daerah } from "@/app/types/daerah";

type DaerahCardProps = {
  item: Daerah;
  className?: string;
};

export default function DaerahCard({ item, className = "" }: DaerahCardProps) {
  return (
    <Link
      href={`/daerah/${item.slug}`}
      className={`group relative flex h-full min-h-[19rem] flex-col justify-end overflow-hidden rounded-3xl border border-ink/10 bg-forest p-6 text-cream shadow-[0_24px_48px_-32px_rgba(20,38,31,0.6)] transition duration-500 hover:-translate-y-1.5 ${className}`}
    >
      <Image
        src={item.gambar}
        alt={`${item.nama}, ${item.provinsi}`}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition duration-[900ms] ease-out group-hover:scale-[1.07]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/35 to-ink/5" />

      <div className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 bg-ink/25 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream/85 backdrop-blur">
          <MapPin size={12} className="text-amber" />
          {item.provinsi}
        </span>

        <div className="mt-4 flex items-end justify-between gap-4">
          <h3 className="font-display text-3xl font-semibold leading-tight">
            {item.nama}
          </h3>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-ink transition duration-300 group-hover:bg-amber">
            <ArrowUpRight size={17} />
          </span>
        </div>
      </div>
    </Link>
  );
}
