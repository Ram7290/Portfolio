import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/data";
import { serverApi } from "@/lib/api-server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await serverApi.projects();

  return [
    { url: siteConfig.url, priority: 1, changeFrequency: "weekly" },
    { url: `${siteConfig.url}/about`, priority: 0.8, changeFrequency: "monthly" },
    { url: `${siteConfig.url}/projects`, priority: 0.9, changeFrequency: "weekly" },
    ...projects.map((p) => ({
      url: `${siteConfig.url}/projects/${p.slug}`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
    { url: `${siteConfig.url}/contact`, priority: 0.6, changeFrequency: "yearly" },
    { url: `${siteConfig.url}/resume`, priority: 0.5, changeFrequency: "monthly" },
  ];
}
