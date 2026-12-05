"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { QueryLink } from "@/components/query-link";
import { Link } from "@/lib/art/navigation";
import type { PostSummary, TagStat } from "@/lib/art/posts";
import { singleSearchParam, useDirectorySearch } from "@/lib/use-directory-search";

type PostsDirectoryProps = {
  locale: string;
  all: PostSummary[];
  tagStats: TagStat[];
};

export function PostsDirectory(props: PostsDirectoryProps) {
  return <PostsResults {...props} searchParams={useSearchParams()} />;
}

function formatDate(iso: string, locale: string) {
  try {
    return new Intl.DateTimeFormat(locale === "zh" ? "zh-Hant" : "en", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function postsQueryString(parts: { tag?: string; q?: string }) {
  const p = new URLSearchParams();
  if (parts.tag) p.set("tag", parts.tag);
  if (parts.q?.trim()) p.set("q", parts.q.trim());
  const s = p.toString();
  return s ? `?${s}` : "";
}

function groupPostsByYear(posts: PostSummary[]) {
  const byYear = new Map<number, PostSummary[]>();
  for (const post of posts) {
    const y = new Date(post.date).getFullYear();
    if (!byYear.has(y)) byYear.set(y, []);
    byYear.get(y)!.push(post);
  }
  return [...byYear.entries()].sort((a, b) => b[0] - a[0]);
}

export function PostsResults({
  locale,
  all,
  tagStats,
  searchParams,
}: PostsDirectoryProps & { searchParams?: URLSearchParams }) {
  const tag = singleSearchParam(searchParams, "tag");
  const currentQ = singleSearchParam(searchParams, "q")?.trim() ?? "";
  const t = useTranslations("notes");
  const qLower = currentQ.toLowerCase();

  const filtered = all
    .filter((p) => !tag || p.tags?.includes(tag))
    .filter(
      (p) =>
        !qLower ||
        `${p.title} ${p.description}`.toLowerCase().includes(qLower) ||
        p.tags?.some((tg) => tg.toLowerCase().includes(qLower)),
    );

  const grouped = groupPostsByYear(filtered);
  const hasFilters = Boolean(tag || currentQ);

  return (
    <div className="bg-art-paper w-full px-5 pb-24 pt-10 md:px-8 md:pt-16">
      <div className="mx-auto max-w-3xl">
        <header className="border-art-border mb-8 border-b pb-6 md:mb-10 md:pb-8">
          <h1 className="font-(family-name:--font-serif-display) text-art-ink mb-2 text-3xl font-bold tracking-tight md:text-4xl">
            {t("title")}
          </h1>
          <p className="text-art-ink-muted mb-2 text-sm md:text-base">
            {t("description")}
          </p>
          <p className="text-art-ink-muted text-sm md:text-base">
            {t("count", { count: filtered.length })}
          </p>
        </header>

        <div className="mb-8 space-y-6">
          <PostsSearch placeholder={t("searchPlaceholder")} query={currentQ} />

          <div>
            <p className="text-art-ink-muted mb-3 text-xs font-bold uppercase tracking-[0.12em]">
              {t("tagsHeading")}
            </p>
            <ul className="flex flex-wrap gap-2">
              <li>
                <QueryLink
                  query={postsQueryString({ q: currentQ || undefined })}
                  className={`rounded-full px-3 py-2 text-xs font-semibold tracking-wide uppercase transition-colors md:py-1.5 md:text-sm ${
                    !tag
                      ? "bg-art-accent text-art-paper"
                      : "bg-art-accent-soft text-art-accent hover:opacity-90"
                  }`}
                >
                  {t("allTags")}
                </QueryLink>
              </li>
              {tagStats.map((stat) => (
                <li key={stat.tag}>
                  <QueryLink
                    query={postsQueryString({ tag: stat.tag, q: currentQ || undefined })}
                    className={`rounded-full px-3 py-2 text-xs font-semibold tracking-wide uppercase transition-colors md:py-1.5 md:text-sm ${
                      tag === stat.tag
                        ? "bg-art-accent text-art-paper"
                        : "bg-art-accent-soft text-art-accent hover:opacity-90"
                    }`}
                  >
                    {stat.tag}{" "}
                    <span className="opacity-80">({stat.count})</span>
                  </QueryLink>
                </li>
              ))}
            </ul>
          </div>

          {hasFilters ? (
            <p>
              <QueryLink
                query=""
                className="text-art-accent text-sm font-semibold hover:underline"
              >
                {t("clearFilters")}
              </QueryLink>
            </p>
          ) : null}
        </div>

        {filtered.length === 0 ? (
          <p className="text-art-ink-muted text-center text-base">{t("empty")}</p>
        ) : (
          <div className="space-y-12">
            {grouped.map(([year, posts]) => (
              <section key={year}>
                <h2 className="font-(family-name:--font-serif-display) text-art-ink-muted mb-6 text-2xl font-bold md:mb-6">
                  {year}
                </h2>
                <ul className="flex flex-col">
                  {posts.map((post) => (
                    <li
                      key={post.slug}
                      className="border-art-border flex flex-col border-b py-6 last:border-b-0 md:py-8"
                    >
                      <p className="text-art-ink-muted order-2 mb-2 text-sm md:order-1">
                        {formatDate(post.date, locale)}
                      </p>
                      <Link
                        href={`/notes/${post.slug}`}
                        className="font-(family-name:--font-serif-display) text-art-ink hover:text-art-accent order-1 text-2xl font-bold leading-tight transition-colors md:order-2 md:text-3xl"
                      >
                        {post.title}
                      </Link>
                      <p className="text-art-ink-muted order-3 mt-3 text-base leading-relaxed">
                        {post.description}
                      </p>
                      {post.tags && post.tags.length > 0 ? (
                        <ul className="order-4 mt-4 flex flex-wrap gap-2">
                          {post.tags.map((tg) => (
                            <li key={tg}>
                              <QueryLink
                                query={postsQueryString({ tag: tg, q: currentQ || undefined })}
                                className="bg-art-accent-soft text-art-accent rounded-full px-2.5 py-1 text-xs font-medium tracking-wide uppercase hover:opacity-90"
                              >
                                {tg}
                              </QueryLink>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PostsSearch({ placeholder, query }: { placeholder: string; query: string }) {
  const [value, setValue] = useDirectorySearch(query, 350);

  return (
    <label className="block">
      <span className="sr-only">{placeholder}</span>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className="border-art-border bg-art-surface text-art-ink placeholder:text-art-ink-muted focus:border-art-accent focus:ring-art-accent/30 w-full rounded-lg border px-4 py-2.5 text-sm outline-none focus:ring-2 md:text-base"
      />
    </label>
  );
}
