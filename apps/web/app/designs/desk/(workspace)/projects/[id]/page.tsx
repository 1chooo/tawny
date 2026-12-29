import { ProjectDetail } from '@/components/desk/views/project-detail'
import { deskProjectStaticParams } from '@/lib/desk/static-params'

export function generateStaticParams() {
  return deskProjectStaticParams()
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ProjectDetail key={id} id={id} />
}
