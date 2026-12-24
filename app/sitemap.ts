import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: siteConfig.url, lastModified, priority: 1 },
    { url: `${siteConfig.url}/walk-in`, lastModified, priority: 0.8 },
  ];
}
