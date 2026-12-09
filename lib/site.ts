export const SITE = {
  name: "JelajahNusantara",
  tagline: "Ensiklopedia visual budaya Indonesia",
  description:
    "Jelajahi kekayaan budaya dan keberagaman daerah Indonesia: tarian, rumah adat, kuliner, pakaian, tradisi, dan warisan dari Sabang sampai Merauke.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "https://jelajah-nusantara.vercel.app",
  ogImage: "/images/og-image.jpg",
  author: "JelajahNusantara",
} as const;
