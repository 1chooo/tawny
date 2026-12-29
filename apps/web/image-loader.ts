import { withBasePath } from './lib/base-path'

type LoaderProps = {
  src: string
  width: number
  quality?: number
}

/** Prefix local image paths so GitHub project Pages can find `/tawny/...` assets. */
export default function tawnyImageLoader({ src }: LoaderProps) {
  return withBasePath(src)
}
