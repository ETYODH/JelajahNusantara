"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import DaerahCard from "@/components/cards/daerah-card";
import { daerah } from "@/app/data/daerah";
import { REGIONS, regionOf } from "@/lib/regions";

const ALL_REGIONS = "Semua wilayah";

type DaerahExplorerProps = {
  initialWilayah?: string;
};

export default function DaerahExplorer({ initialWilayah }: DaerahExplorerProps) {
  const regionNames = useMemo<string[]>(
    () => REGIONS.map((region) => region.name),
    [],
  );
  const [search, setSearch] = useState("");
  const [wilayah, setWilayah] = useState(
    initialWilayah && regionNames.includes(initialWilayah)
      ? initialWilayah
      : ALL_REGIONS,
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of daerah) {
      const region = regionOf(item.provinsi);
      map.set(region, (map.get(region) ?? 0) + 1);
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return daerah.filter((item) => {
      const matchesKeyword =
        keyword === "" ||
        item.nama.toLowerCase().includes(keyword) ||
        item.provinsi.toLowerCase().includes(keyword) ||
        item.deskripsi.toLowerCase().includes(keyword);

      const matchesRegion =
        wilayah === ALL_REGIONS || regionOf(item.provinsi) === wilayah;

      return matchesKeyword && matchesRegion;
    });
  }, [search, wilayah]);

  const hasFilter = search !== "" || wilayah !== ALL_REGIONS;

  return (
    <section className="container-page py-12">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Cari daerah atau provinsi</span>
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari daerah atau provinsi…"
            className="h-12 w-full rounded-xl border border-ink/12 bg-cream pl-11 pr-11 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-clay focus:ring-4 focus:ring-clay/10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink/45 transition hover:bg-ink/5 hover:text-ink"
            >
              <X size={15} />
            </button>
          )}
        </label>

        <p className="text-sm text-ink/55 lg:w-56 lg:text-right">
          <span className="font-bold text-ink">{filtered.length}</span> dari{" "}
          <span className="font-bold text-ink">{daerah.length}</span> daerah
        </p>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[ALL_REGIONS, ...regionNames].map((item) => {
          const active = wilayah === item;
          const count =
            item === ALL_REGIONS
              ? daerah.length
              : (counts.get(item) ?? 0);
          return (
            <button
              key={item}
              type="button"
              onClick={() => setWilayah(item)}
              aria-pressed={active}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-ink text-parchment shadow-sm"
                  : "border border-ink/12 bg-cream text-ink/65 hover:border-ink/30 hover:text-ink"
              }`}
            >
              {item}
              <span
                className={`ml-1.5 text-[10px] ${
                  active ? "text-parchment/60" : "text-ink/35"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <DaerahCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-[2rem] border border-dashed border-ink/20 bg-cream/60 px-6 py-20 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-parchment-deep text-ink/50">
            <Search size={26} />
          </span>
          <h2 className="mt-5 font-display text-2xl font-semibold text-ink">
            Daerah tidak ditemukan
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink/55">
            Coba gunakan nama daerah atau provinsi yang berbeda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setWilayah(ALL_REGIONS);
            }}
            className="btn-ink mt-6"
          >
            Tampilkan semua
          </button>
        </div>
      )}

      {(hasFilter || filtered.length === 0) && filtered.length > 0 && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setWilayah(ALL_REGIONS);
            }}
            className="link-arrow"
          >
            <X size={14} />
            Reset filter
          </button>
        </div>
      )}
    </section>
  );
}
