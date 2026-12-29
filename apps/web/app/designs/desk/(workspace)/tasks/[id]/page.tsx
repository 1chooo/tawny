import { TaskDetail } from '@/components/desk/views/task-detail'
import { deskTaskStaticParams } from '@/lib/desk/static-params'

export function generateStaticParams() {
  return deskTaskStaticParams()
}

export default async function TaskPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <TaskDetail key={id} id={id} />
}
