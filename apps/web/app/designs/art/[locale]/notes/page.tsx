import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { PostsDirectory, PostsResults } from "@/components/art/posts/posts-directory";
import { getAllPosts, getAllTags } from "@/lib/art/posts";
import { isArtLocale } from "@/lib/art/routing";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "notes" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function PostsPage({ params }: Props) {
  const { locale } = await params;
  if (!isArtLocale(locale)) notFound();

  const [all, tagStats] = await Promise.all([getAllPosts(locale), getAllTags()]);
  const directory = { locale, all, tagStats };

  return (
    <Suspense fallback={<PostsResults {...directory} />}>
      <PostsDirectory {...directory} />
    </Suspense>
  );
}
