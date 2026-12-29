import { stripBasePath } from '@/lib/base-path'

export type DeskDetailMatch = {
  mount: 'designs' | 'view'
  kind: 'projects' | 'tasks' | 'team'
  id: string
}

const DETAIL_PATH =
  /^\/(designs|view)\/desk\/(projects|tasks|team)\/([^/]+)\/?$/

/** Parse a Desk detail URL, including GitHub Pages `/tawny` prefixes. */
export function parseDeskDetailPath(pathname: string): DeskDetailMatch | null {
  const match = stripBasePath(pathname).match(DETAIL_PATH)
  if (!match) return null
  return {
    mount: match[1] as DeskDetailMatch['mount'],
    kind: match[2] as DeskDetailMatch['kind'],
    id: decodeURIComponent(match[3]),
  }
}
