import { MemberDetail } from '@/components/desk/views/member-detail'
import { deskMemberStaticParams } from '@/lib/desk/static-params'

export function generateStaticParams() {
  return deskMemberStaticParams()
}

export default async function MemberPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <MemberDetail key={id} id={id} />
}
