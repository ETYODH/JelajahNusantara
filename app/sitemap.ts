import type { MetadataRoute } from "next";

import { budaya } from "./data/budaya";
import { daerah } from "./data/daerah";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE.url}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE.url}/jelajah`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE.url}/daerah`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE.url}/tentang`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const budayaRoutes: MetadataRoute.Sitemap = budaya.map((item) => ({
    url: `${SITE.url}/budaya/${item.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const daerahRoutes: MetadataRoute.Sitemap = daerah.map((item) => ({
    url: `${SITE.url}/daerah/${item.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...daerahRoutes, ...budayaRoutes];
}
