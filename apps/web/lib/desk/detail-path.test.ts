import { describe, expect, it } from 'vitest'
import { parseDeskDetailPath } from './detail-path'

describe('parseDeskDetailPath', () => {
  it('reads showcase and preview detail ids', () => {
    expect(parseDeskDetailPath('/designs/desk/projects/api')).toEqual({
      mount: 'designs',
      kind: 'projects',
      id: 'api',
    })
    expect(parseDeskDetailPath('/view/desk/tasks/t3')).toEqual({
      mount: 'view',
      kind: 'tasks',
      id: 't3',
    })
  })

  it('ignores list pages and unrelated routes', () => {
    expect(parseDeskDetailPath('/designs/desk/projects')).toBeNull()
    expect(parseDeskDetailPath('/designs/vale/products/speckled-cup')).toBeNull()
  })
})
