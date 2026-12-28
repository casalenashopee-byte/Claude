import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CatalogPreview } from "@/components/catalog/CatalogPreview";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const settings = await prisma.catalogSettings.findUnique({ where: { slug } });
  if (!settings) return {};

  const title = settings.title || settings.name || "Catálogo";
  const description =
    settings.description ||
    `Veja o catálogo de produtos de ${settings.name || title}. Peça pelo WhatsApp!`;

  return {
    title: `${title} — Catálogo`,
    description,
    openGraph: {
      title: `${title} — Catálogo`,
      description,
      type: "website",
      locale: "pt_BR",
      ...(settings.banner ? { images: [{ url: settings.banner }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — Catálogo`,
      description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function PublicCatalogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const settings = await prisma.catalogSettings.findUnique({ where: { slug } });
  if (!settings || !settings.active) notFound();

  const products = await prisma.product.findMany({
    where: { userId: settings.userId, inCatalog: true, status: true },
    orderBy: { name: "asc" },
  });

  return (
    <CatalogPreview
      settings={{
        title: settings.title,
        description: settings.description,
        whatsapp: settings.whatsapp,
        instagram: settings.instagram,
        showStock: settings.showStock,
        layout: settings.layout,
        background: settings.background,
        cardColor: settings.cardColor,
        textColor: settings.textColor,
        priceColor: settings.priceColor,
        buttonColor: settings.buttonColor,
        profilePhoto: settings.profilePhoto,
        name: settings.name,
        profession: settings.profession,
        banner: settings.banner,
        highlights: JSON.parse(settings.highlights || "[]"),
        faq: JSON.parse(settings.faq || "[]"),
        removeBranding: settings.removeBranding,
      }}
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        retailPrice: p.retailPrice,
        images: JSON.parse(p.images || "[]"),
        stockQty: p.stockQty,
        type: p.type,
      }))}
    />
  );
}
