'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps } from 'react'
import { stripBasePath, withBasePath } from '@/lib/base-path'

export function QueryLink({
  query,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  query: string
}) {
  const href = `${usePathname()}${query}`

  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onNavigate={(event) => {
        event.preventDefault()
        const current = `${stripBasePath(window.location.pathname)}${window.location.search}`
        if (href !== current) {
          window.history.pushState(null, '', withBasePath(href))
        }
      }}
    />
  )
}
