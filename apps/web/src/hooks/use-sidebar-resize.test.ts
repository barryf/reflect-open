import { describe, expect, it } from 'vitest'
import { effectiveSidebarWidths } from './use-sidebar-resize.ts'

describe('effectiveSidebarWidths', () => {
  it('honors both preferences when the viewport has room', () => {
    expect(effectiveSidebarWidths(1600, 480, 480)).toEqual({ workspace: 480, context: 480 })
    expect(effectiveSidebarWidths(1024, 260, 320)).toEqual({ workspace: 260, context: 320 })
  })

  it('scales both rails proportionally when they cannot both fit', () => {
    // 1024 - 360 editor reserve = a 664px budget for 960px of preferences.
    expect(effectiveSidebarWidths(1024, 480, 480)).toEqual({ workspace: 332, context: 332 })
  })

  it('counts the context rail at every width', () => {
    // 900 - 360 editor reserve = a 540px budget for 880px of preferences.
    expect(effectiveSidebarWidths(900, 480, 400)).toEqual({ workspace: 294, context: 245 })
  })

  it('never shrinks a rail below its range minimum', () => {
    // A 500px window leaves a 140px budget; both rails floor at their range
    // minimums and the editor gives way instead.
    expect(effectiveSidebarWidths(500, 480, 480)).toEqual({ workspace: 200, context: 240 })
  })

  it('clamps out-of-range preferences before budgeting', () => {
    expect(effectiveSidebarWidths(1600, 9000, 100)).toEqual({ workspace: 480, context: 240 })
  })
})
