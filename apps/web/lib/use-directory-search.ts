'use client'

import { useEffect, useState } from 'react'

export function singleSearchParam(params: URLSearchParams | undefined, key: string) {
  const values = params?.getAll(key)
  return values?.length === 1 ? values[0] : undefined
}

export function useDirectorySearch(query: string, delay: number, clearPage = false) {
  const [value, setValue] = useState(query)
  const [previousQuery, setPreviousQuery] = useState(query)
  if (query !== previousQuery) {
    setPreviousQuery(query)
    setValue(query)
  }

  useEffect(() => {
    const trimmed = value.trim()
    if (trimmed === query) return

    const timeout = window.setTimeout(() => {
      const url = new URL(window.location.href)
      if (trimmed) url.searchParams.set('q', trimmed)
      else url.searchParams.delete('q')
      if (clearPage) url.searchParams.delete('page')
      window.history.replaceState(null, '', url)
    }, delay)

    return () => window.clearTimeout(timeout)
  }, [clearPage, delay, query, value])

  return [value, setValue] as const
}
