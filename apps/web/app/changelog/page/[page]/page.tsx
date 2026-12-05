import { ChangelogFeed } from '@/components/changelog/changelog-feed'
import { getChangelogPage } from '@/lib/changelog'

export { metadata } from '../../page'

export const dynamicParams = false

export function generateStaticParams() {
  const { totalPages } = getChangelogPage(1)
  return Array.from({ length: totalPages - 1 }, (_, index) => ({
    page: String(index + 2),
  }))
}

export default async function ChangelogArchivePage({
  params,
}: {
  params: Promise<{ page: string }>
}) {
  const { page } = await params
  return <ChangelogFeed page={Number(page)} />
}
