'use client'

import { useSearchParams } from 'next/navigation'
import { Fragment, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { QueryLink } from '@/components/query-link'
import { designCategories } from '@/lib/data'
import { singleSearchParam, useDirectorySearch } from '@/lib/use-directory-search'
import { BlurFade } from '@tawny/ui/components/blur-fade'
import { cn } from '@tawny/ui/lib/utils'

function designsQueryString(parts: { category?: string; q?: string }) {
  const p = new URLSearchParams()
  if (parts.category && parts.category !== 'All') {
    p.set('category', parts.category)
  }
  if (parts.q?.trim()) p.set('q', parts.q.trim())
  const s = p.toString()
  return s ? `?${s}` : ''
}

type DesignRow = {
  id: string
  category: string
  searchText: string
  content: ReactNode
}

export function DesignDirectory({ rows }: { rows: DesignRow[] }) {
  return <DesignResults rows={rows} searchParams={useSearchParams()} />
}

export function DesignResults({
  rows,
  searchParams,
}: {
  rows: DesignRow[]
  searchParams?: URLSearchParams
}) {
  const category = singleSearchParam(searchParams, 'category')
  const activeCategory = designCategories.find((item) => item === category) ?? 'All'
  const currentQ = singleSearchParam(searchParams, 'q')?.trim() ?? ''
  const qLower = currentQ.toLowerCase()
  const filtered = rows.filter((row) =>
    (activeCategory === 'All' || row.category === activeCategory) &&
    row.searchText.includes(qLower),
  )

  return (
    <>
      <BlurFade delay={0.1}>
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by category"
          >
            {designCategories.map((cat) => {
              const query = designsQueryString({
                category: cat === 'All' ? undefined : cat,
                q: currentQ || undefined,
              })
              const isActive = activeCategory === cat
              return (
                <QueryLink
                  key={cat}
                  query={query}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-sm font-medium transition-all',
                    isActive
                      ? 'bg-foreground text-background'
                      : 'border border-white/8 bg-white/3 text-muted-foreground hover:border-white/15 hover:text-foreground',
                  )}
                >
                  {cat}
                </QueryLink>
              )
            })}
          </div>

          <DesignsSearch query={currentQ} />
        </div>
      </BlurFade>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No designs match
          {currentQ ? (
            <>
              {' '}
              “<span className="text-foreground">{currentQ}</span>”
            </>
          ) : null}
          {activeCategory !== 'All' ? (
            <>
              {' '}
              in <span className="text-foreground">{activeCategory}</span>
            </>
          ) : null}
          .{' '}
          <QueryLink
            query=""
            className="underline underline-offset-4 hover:text-foreground"
          >
            Clear filters
          </QueryLink>
        </p>
      ) : (
        <ul className="list-none">
          {filtered.map((row) => (
            <Fragment key={row.id}>{row.content}</Fragment>
          ))}
        </ul>
      )}
    </>
  )
}

function DesignsSearch({ query }: { query: string }) {
  const [value, setValue] = useDirectorySearch(query, 300, true)

  return (
    <label className="relative block min-w-0 flex-1 sm:max-w-xs">
      <span className="sr-only">Search designs</span>
      <Search
        size={14}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search designs…"
        autoComplete="off"
        spellCheck={false}
        className="w-full rounded-full border border-white/8 bg-white/3 py-2 pr-3 pl-9 text-sm text-foreground outline-none"
      />
    </label>
  )
}
