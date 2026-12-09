import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

import type { Budaya } from "@/app/types/budaya";

type BudayaCardProps = {
  item: Budaya;
  className?: string;
};

export default function BudayaCard({ item, className = "" }: BudayaCardProps) {
  return (
    <Link
      href={`/budaya/${item.slug}`}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream shadow-[0_1px_2px_rgba(20,38,31,0.05),0_28px_48px_-34px_rgba(20,38,31,0.5)] transition duration-500 hover:-translate-y-1.5 hover:border-ink/20 hover:shadow-[0_1px_2px_rgba(20,38,31,0.06),0_36px_60px_-32px_rgba(20,38,31,0.55)] ${className}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <Image
          src={item.gambar}
          alt={`${item.nama}, ${item.kategori} dari ${item.daerah}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-[900ms] ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />

        <span className="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur">
          {item.kategori}
        </span>

        <div className="absolute inset-x-4 bottom-4 text-cream">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/75">
            <MapPin size={12} className="text-amber" />
            {item.daerah}
          </p>
          <h3 className="mt-1.5 font-display text-2xl font-semibold leading-snug">
            {item.nama}
          </h3>
        </div>

        <span className="absolute bottom-4 right-4 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-cream text-ink opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={16} />
        </span>
      </div>
    </Link>
  );
}
