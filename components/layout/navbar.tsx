"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

import BrandMark from "@/components/layout/brand-mark";

const navItems = [
  { label: "Beranda", href: "/" },
  { label: "Jelajah Budaya", href: "/jelajah" },
  { label: "Daerah", href: "/daerah" },
  { label: "Tentang", href: "/tentang" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-parchment/85 backdrop-blur-xl">
      <div className="container-page flex h-18 items-center justify-between gap-4 py-3">
        <Link
          href="/"
          className="group flex items-center gap-3"
          aria-label="JelajahNusantara — beranda"
        >
          <BrandMark className="h-11 w-11 shrink-0 transition duration-300 group-hover:-rotate-6" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.35rem] font-semibold tracking-tight text-ink">
              Jelajah<span className="text-clay">Nusantara</span>
            </span>
            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.3em] text-ink/45">
              Warisan Indonesia
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-ink text-parchment"
                    : "text-ink/65 hover:bg-ink/5 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/jelajah" className="btn-primary hidden px-5! py-3! md:inline-flex">
            Mulai Jelajah
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink/15 bg-cream text-ink md:hidden"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="menu-mobile"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="menu-mobile"
          className="border-t border-ink/10 bg-parchment md:hidden"
        >
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Navigasi seluler">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-ink text-parchment"
                      : "text-ink/70 hover:bg-ink/5 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/jelajah"
              onClick={() => setOpen(false)}
              className="btn-primary mt-2"
            >
              Mulai Jelajah
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
