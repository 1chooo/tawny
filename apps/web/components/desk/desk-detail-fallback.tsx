'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { DeskRootShell } from '@/components/desk/desk-root-shell'
import { DeskViewFrame } from '@/components/desk/desk-view-frame'
import { DeskAppShell } from '@/components/desk/desk-shell'
import { DeskProvider } from '@/components/desk/desk-store'
import { MemberDetail } from '@/components/desk/views/member-detail'
import { ProjectDetail } from '@/components/desk/views/project-detail'
import { TaskDetail } from '@/components/desk/views/task-detail'
import { ProductFrame } from '@/components/product-frame'
import { ViewBackLink } from '@/components/view-back-link'
import { getDesign } from '@/lib/data'
import {
  parseDeskDetailPath,
  type DeskDetailMatch,
} from '@/lib/desk/detail-path'

const design = getDesign('desk')!

function DeskDetailBody({ match }: { match: DeskDetailMatch }) {
  if (match.kind === 'projects') {
    return <ProjectDetail key={match.id} id={match.id} />
  }
  if (match.kind === 'tasks') {
    return <TaskDetail key={match.id} id={match.id} />
  }
  return <MemberDetail key={match.id} id={match.id} />
}

function DeskShowcaseFallback({ match }: { match: DeskDetailMatch }) {
  return (
    <div className="relative min-h-screen px-6 pt-28 pb-24">
      <div className="relative z-10 mx-auto max-w-7xl">
        <Link
          href="/designs"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Designs
        </Link>
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h1 className="text-balance text-3xl font-semibold tracking-[-0.03em] text-foreground md:text-4xl">
              {design.title}
            </h1>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">
              {design.description} Navigate inside the frame — you are still on
              Tawny.
            </p>
          </div>
          <Link
            href={design.viewPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm text-foreground/80 transition-colors hover:border-border hover:bg-muted hover:text-foreground"
          >
            Open in new tab
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <ProductFrame
          title="designs/desk"
          contentClassName="flex h-[min(56rem,calc(100dvh-8rem))] min-h-144 flex-col overflow-hidden bg-[#f7f6f3]"
        >
          <DeskRootShell className="flex min-h-0 flex-1 flex-col">
            <DeskProvider>
              <DeskAppShell>
                <DeskDetailBody match={match} />
              </DeskAppShell>
            </DeskProvider>
          </DeskRootShell>
        </ProductFrame>
      </div>
    </div>
  )
}

/**
 * GitHub Pages serves 404.html for Desk records created in the browser.
 * Rebuild the matching detail view from the original URL.
 */
export function DeskDetailFallback({
  fallback,
}: {
  fallback: ReactNode
}) {
  const [match, setMatch] = useState<DeskDetailMatch | null | undefined>(
    undefined,
  )

  useEffect(() => {
    setMatch(parseDeskDetailPath(window.location.pathname))
  }, [])

  if (match === undefined) return null
  if (!match) return fallback

  if (match.mount === 'view') {
    return (
      <>
        <DeskViewFrame>
          <DeskDetailBody match={match} />
        </DeskViewFrame>
        <ViewBackLink href={design.demoPath} />
      </>
    )
  }

  return <DeskShowcaseFallback match={match} />
}
