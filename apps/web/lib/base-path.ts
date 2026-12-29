/** GitHub project Pages prefix, empty during local dev and root deploys. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** Prefix a root-relative public path with the deploy basePath. */
export function withBasePath(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  if (basePath && (path === basePath || path.startsWith(`${basePath}/`))) {
    return path
  }
  return `${basePath}${path}`
}

/** Drop the deploy basePath from a browser pathname. */
export function stripBasePath(pathname: string): string {
  if (!basePath) return pathname
  if (pathname === basePath) return '/'
  if (pathname.startsWith(`${basePath}/`)) {
    return pathname.slice(basePath.length) || '/'
  }
  return pathname
}
