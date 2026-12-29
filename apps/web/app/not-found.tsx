import Link from 'next/link'
import { DeskDetailFallback } from '@/components/desk/desk-detail-fallback'

function DefaultNotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-xl flex-col justify-center px-6 py-24">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        That URL is not on Tawny.{' '}
        <Link href="/" className="underline underline-offset-2">
          Back home
        </Link>
      </p>
    </div>
  )
}

export default function NotFound() {
  return <DeskDetailFallback fallback={<DefaultNotFound />} />
}
