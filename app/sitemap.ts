import type { MetadataRoute } from "next";
import { AREAS, SITE_URL } from "./site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/sopimusehdot`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/alue`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...AREAS.map((a) => ({ url: `${SITE_URL}/alue/${a.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
