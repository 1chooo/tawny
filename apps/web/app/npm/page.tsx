import type { Metadata } from 'next'

const NPM_URL = 'https://www.npmjs.com/package/create-tawny'

export const metadata: Metadata = {
  title: 'create-tawny on npm',
  robots: { index: false, follow: true },
}

export default function NpmRedirectPage() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-xl flex-col justify-center px-6 py-24">
      <meta httpEquiv="refresh" content={`0;url=${NPM_URL}`} />
      <h1 className="text-2xl font-semibold tracking-tight">create-tawny</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Redirecting to the npm package.{' '}
        <a href={NPM_URL} className="underline underline-offset-2">
          Continue to npm
        </a>
      </p>
    </div>
  )
}
