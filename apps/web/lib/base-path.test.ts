import { afterEach, describe, expect, it, vi } from 'vitest'

describe('withBasePath', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('leaves local paths unchanged when no base path is set', async () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '')
    const { withBasePath } = await import('./base-path')
    expect(withBasePath('/images/paper-texture.png')).toBe(
      '/images/paper-texture.png',
    )
  })

  it('prefixes GitHub project Pages paths', async () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/tawny')
    const { withBasePath, stripBasePath } = await import('./base-path')
    expect(withBasePath('/r/art.json')).toBe('/tawny/r/art.json')
    expect(stripBasePath('/tawny/designs/desk')).toBe('/designs/desk')
  })
})
