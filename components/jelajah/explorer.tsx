"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import BudayaCard from "@/components/cards/budaya-card";
import { budaya } from "@/app/data/budaya";

const ALL_KATEGORI = "Semua";
const ALL_DAERAH = "Semua Daerah";

type JelajahExplorerProps = {
  initialKategori?: string;
  initialDaerah?: string;
};

export default function JelajahExplorer({
  initialKategori,
  initialDaerah,
}: JelajahExplorerProps) {
  const kategoriList = useMemo(
    () => [ALL_KATEGORI, ...Array.from(new Set(budaya.map((item) => item.kategori)))],
    [],
  );

  const daerahList = useMemo(
    () =>
      Array.from(new Set(budaya.map((item) => item.daerah))).sort((a, b) =>
        a.localeCompare(b, "id"),
      ),
    [],
  );

  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState(
    initialKategori && kategoriList.includes(initialKategori)
      ? initialKategori
      : ALL_KATEGORI,
  );
  const [daerahFilter, setDaerahFilter] = useState(
    initialDaerah && daerahList.includes(initialDaerah)
      ? initialDaerah
      : ALL_DAERAH,
  );

  const deferredSearch = useDeferredValue(search);

  const filtered = useMemo(() => {
    const keyword = deferredSearch.trim().toLowerCase();

    return budaya.filter((item) => {
      const matchesKeyword =
        keyword === "" ||
        item.nama.toLowerCase().includes(keyword) ||
        item.daerah.toLowerCase().includes(keyword) ||
        item.kategori.toLowerCase().includes(keyword) ||
        item.deskripsi.toLowerCase().includes(keyword);

      const matchesKategori =
        kategori === ALL_KATEGORI || item.kategori === kategori;

      const matchesDaerah =
        daerahFilter === ALL_DAERAH || item.daerah === daerahFilter;

      return matchesKeyword && matchesKategori && matchesDaerah;
    });
  }, [deferredSearch, kategori, daerahFilter]);

  const hasFilter =
    search !== "" || kategori !== ALL_KATEGORI || daerahFilter !== ALL_DAERAH;

  const reset = () => {
    setSearch("");
    setKategori(ALL_KATEGORI);
    setDaerahFilter(ALL_DAERAH);
  };

  return (
    <>
      {/* FILTER BAR */}
      <section className="sticky top-[4.5rem] z-40 border-y border-ink/10 bg-parchment/90 backdrop-blur-xl">
        <div className="container-page py-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">Cari budaya, daerah, atau kategori</span>
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari budaya, daerah, atau kategori…"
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

            <label className="relative lg:w-64">
              <span className="sr-only">Filter daerah</span>
              <MapPin
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40"
              />
              <select
                value={daerahFilter}
                onChange={(event) => setDaerahFilter(event.target.value)}
                className="h-12 w-full appearance-none rounded-xl border border-ink/12 bg-cream pl-11 pr-10 text-sm font-medium text-ink outline-none transition focus:border-clay focus:ring-4 focus:ring-clay/10"
              >
                <option value={ALL_DAERAH}>{ALL_DAERAH}</option>
                {daerahList.map((daerah) => (
                  <option key={daerah} value={daerah}>
                    {daerah}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink/40"
              />
            </label>
          </div>

          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="inline-flex shrink-0 items-center gap-1.5 pr-1 text-[11px] font-bold uppercase tracking-[0.16em] text-ink/40">
              <SlidersHorizontal size={14} />
              Kategori
            </span>
            {kategoriList.map((item) => {
              const active = kategori === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setKategori(item)}
                  aria-pressed={active}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-ink text-parchment shadow-sm"
                      : "border border-ink/12 bg-cream text-ink/65 hover:border-ink/30 hover:text-ink"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* RESULTS */}
      <section className="container-page py-12">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink/55">
            Menampilkan{" "}
            <span className="font-bold text-ink">{filtered.length}</span> dari{" "}
            <span className="font-bold text-ink">{budaya.length}</span> budaya
            {kategori !== ALL_KATEGORI && (
              <>
                {" "}
                dalam kategori{" "}
                <span className="font-semibold text-ink">{kategori}</span>
              </>
            )}
            {daerahFilter !== ALL_DAERAH && (
              <>
                {" "}
                dari <span className="font-semibold text-ink">{daerahFilter}</span>
              </>
            )}
          </p>

          {hasFilter && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-clay transition hover:text-clay-dark"
            >
              <X size={14} />
              Reset filter
            </button>
          )}
        </div>

        {filtered.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => (
              <BudayaCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-[2rem] border border-dashed border-ink/20 bg-cream/60 px-6 py-20 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-parchment-deep text-ink/50">
              <Search size={26} />
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold text-ink">
              Budaya tidak ditemukan
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink/55">
              Coba kata kunci lain, atau longgarkan filter kategori dan daerah
              yang sedang aktif.
            </p>
            <button type="button" onClick={reset} className="btn-ink mt-6">
              Tampilkan semua
            </button>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="container-page pb-4">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-forest px-6 py-12 text-cream sm:px-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[34px] border-amber/10" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber">
                Masih ingin menjelajah?
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Setiap daerah punya ceritanya sendiri.
              </h2>
              <p className="mt-3 text-sm leading-7 text-parchment/65">
                Temukan daerah dan kenali budaya yang tumbuh di dalamnya.
              </p>
            </div>
            <Link href="/daerah" className="btn-primary shrink-0">
              Jelajah daerah
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
