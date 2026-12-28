import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://vendafacil.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalogs = await prisma.catalogSettings.findMany({
    where: { active: true },
    select: { slug: true, updatedAt: true },
  });

  const stores = await prisma.storeSettings.findMany({
    where: { active: true },
    select: { userId: true, updatedAt: true },
  });

  const storeSlugs = stores.length
    ? await prisma.catalogSettings.findMany({
        where: { userId: { in: stores.map((s) => s.userId) } },
        select: { slug: true, userId: true },
      })
    : [];

  const storeMap = new Map(stores.map((s) => [s.userId, s.updatedAt]));

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/registrar`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
  ];

  const catalogPages: MetadataRoute.Sitemap = catalogs.map((c) => ({
    url: `${BASE_URL}/c/${c.slug}`,
    lastModified: c.updatedAt,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const storePages: MetadataRoute.Sitemap = storeSlugs.map((s) => ({
    url: `${BASE_URL}/loja/${s.slug}`,
    lastModified: storeMap.get(s.userId) || new Date(),
    changeFrequency: "daily",
    priority: 0.7,
  }));

  return [...staticPages, ...catalogPages, ...storePages];
}
