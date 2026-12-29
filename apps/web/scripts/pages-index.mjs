import { copyFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'

const outDir = path.join(import.meta.dirname, '..', 'out')

/**
 * Next.js writes `/designs` as `designs.html` and nested routes under
 * `designs/`. GitHub Pages treats `designs` as a directory, so copy each
 * sibling HTML file to `designs/index.html`.
 */
async function copyHtmlIndexes(dir) {
  const entries = await readdir(dir, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      await copyHtmlIndexes(fullPath)
      continue
    }
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue
    if (entry.name === 'index.html' || entry.name === '404.html') continue

    const routeDir = fullPath.slice(0, -'.html'.length)
    try {
      const info = await stat(routeDir)
      if (!info.isDirectory()) continue
    } catch {
      continue
    }

    await copyFile(fullPath, path.join(routeDir, 'index.html'))
  }
}

await copyHtmlIndexes(outDir)
