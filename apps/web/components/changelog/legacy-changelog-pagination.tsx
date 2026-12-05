'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { changelogPageHref } from '@/lib/changelog-page-href'

export function LegacyChangelogPagination({ totalPages }: { totalPages: number }) {
  const router = useRouter()
  const requested = Number.parseInt(useSearchParams().get('page') ?? '1', 10)
  const page = Math.min(requested, totalPages)

  useEffect(() => {
    if (Number.isFinite(requested) && page > 1) {
      router.replace(changelogPageHref(page))
    }
  }, [page, requested, router])

  return null
}
