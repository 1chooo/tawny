import createMDX from '@next/mdx'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./lib/art/request.ts')

const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-gfm'],
  },
})

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
const isDev = process.env.NODE_ENV === 'development'

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isDev ? {} : { output: 'export' }),
  ...(basePath ? { basePath } : {}),
  pageExtensions: [
    'js',
    'jsx',
    'md',
    'mdx',
    'ts',
    'tsx',
    ...(isDev ? ['dev.ts', 'dev.tsx'] : []),
  ],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: isDev
    ? { unoptimized: true }
    : {
        loader: 'custom',
        loaderFile: './image-loader.ts',
      },
  transpilePackages: ['@tawny/ui', 'embed-card'],
}

export default withNextIntl(withMDX(nextConfig))
