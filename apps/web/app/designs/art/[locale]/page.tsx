import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { HomeBento } from "@/components/art/bento/home-bento";
import { isArtLocale } from "@/lib/art/routing";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isArtLocale(locale)) notFound();
  setRequestLocale(locale);
  return <HomeBento />;
}
