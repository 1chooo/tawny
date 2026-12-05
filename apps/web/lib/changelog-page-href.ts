export function changelogPageHref(page: number): string {
  return page <= 1 ? '/changelog' : `/changelog/page/${page}`
}
