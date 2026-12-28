import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StoreClient } from "./StoreClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await prisma.catalogSettings.findUnique({ where: { slug } });
  if (!catalog) return {};

  const store = await prisma.storeSettings.findUnique({
    where: { userId: catalog.userId },
  });
  if (!store || !store.active) return {};

  const title = catalog.name || catalog.title || "Loja";
  const description = `Loja online de ${title}. Escolha seus produtos e finalize pelo WhatsApp!`;

  return {
    title: `${title} — Loja Virtual`,
    description,
    openGraph: {
      title: `${title} — Loja Virtual`,
      description,
      type: "website",
      locale: "pt_BR",
      ...(catalog.banner ? { images: [{ url: catalog.banner }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — Loja Virtual`,
      description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function PublicStorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const catalog = await prisma.catalogSettings.findUnique({ where: { slug } });
  if (!catalog) notFound();

  const store = await prisma.storeSettings.findUnique({ where: { userId: catalog.userId } });
  if (!store || !store.active) notFound();

  const products = await prisma.product.findMany({
    where: { userId: catalog.userId, inStore: true, status: true },
    orderBy: { name: "asc" },
  });

  return (
    <StoreClient
      slug={slug}
      storeName={catalog.name || catalog.title || "Loja"}
      whatsapp={catalog.whatsapp}
      banner={catalog.banner}
      background={catalog.background}
      sections={JSON.parse(store.sections || "[]")}
      shippingFixed={store.shippingFixed}
      paymentInfo={store.paymentInfo}
      coupons={JSON.parse(store.coupons || "[]")}
      termsText={store.termsText}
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
