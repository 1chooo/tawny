import { NextResponse } from 'next/server'
import { designs, getDesign } from '@/lib/data'
import { buildRegistryItem } from '@/lib/registry-item'

export const runtime = 'nodejs'
export const dynamic = 'force-static'

type RouteContext = {
  params: Promise<{ name: string }>
}

export function generateStaticParams() {
  return designs.flatMap(({ id }) => [{ name: `${id}.json` }, { name: id }])
}

/**
 * Public registry item for Open in v0: `/r/<designId>.json`.
 * The design id is resolved from the catalog before any template is read.
 */
export async function GET(_request: Request, context: RouteContext) {
  const { name } = await context.params
  const id = name.endsWith('.json') ? name.slice(0, -'.json'.length) : name
  const design = getDesign(id)
  if (!design) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json(await buildRegistryItem(design))
}
