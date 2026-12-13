import type { ReactNode } from 'react'
import { page } from 'vitest/browser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from '@/test-utils/act.ts'
import { renderHookInApp } from '@/test-utils/render-in-app.tsx'
import { SIDEBAR_AUTO_COLLAPSE_PX, SidebarProvider, useSidebar } from './sidebar-provider.tsx'

const WIDE = SIDEBAR_AUTO_COLLAPSE_PX + 240
const NARROW = SIDEBAR_AUTO_COLLAPSE_PX - 60

async function render() {
  return await renderHookInApp(() => useSidebar(), {
    wrapper: (children: ReactNode) => <SidebarProvider>{children}</SidebarProvider>,
  })
}

async function nextFrame(): Promise<void> {
  await new Promise((resolve) => requestAnimationFrame(resolve))
}

afterEach(async () => {
  await page.viewport(900, 600)
})

describe('SidebarProvider', () => {
  it('collapses when the viewport narrows', async () => {
    await page.viewport(WIDE, 600)
    const { result } = await render()
    expect(result.current.collapsed).toBe(false)

    await page.viewport(NARROW, 600)
    await vi.waitFor(() => expect(result.current.collapsed).toBe(true))
  })

  it('expands again when the viewport widens', async () => {
    await page.viewport(WIDE, 600)
    const { result } = await render()

    await page.viewport(NARROW, 600)
    await vi.waitFor(() => expect(result.current.collapsed).toBe(true))

    await page.viewport(WIDE, 600)
    await vi.waitFor(() => expect(result.current.collapsed).toBe(false))
  })

  it('keeps a manual collapse after widening', async () => {
    await page.viewport(WIDE, 600)
    const { result } = await render()
    await act(() => {
      result.current.toggleSidebar()
    })
    expect(result.current.collapsed).toBe(true)

    await page.viewport(NARROW, 600)
    await vi.waitFor(() => expect(window.innerWidth).toBe(NARROW))
    await page.viewport(WIDE, 600)
    await vi.waitFor(() => expect(window.innerWidth).toBe(WIDE))
    expect(result.current.collapsed).toBe(true)
  })

  it('hides again on the next narrowing after a narrow toggle', async () => {
    await page.viewport(WIDE, 600)
    const { result } = await render()

    await page.viewport(NARROW, 600)
    await vi.waitFor(() => expect(result.current.collapsed).toBe(true))
    await act(() => {
      result.current.toggleSidebar()
    })
    expect(result.current.collapsed).toBe(false)

    await page.viewport(WIDE, 600)
    await vi.waitFor(() => expect(window.innerWidth).toBe(WIDE))
    // Let the resize render land: collapsed reads false either side of it.
    await nextFrame()
    await nextFrame()
    expect(result.current.collapsed).toBe(false)

    await page.viewport(NARROW, 600)
    await vi.waitFor(() => expect(result.current.collapsed).toBe(true))
  })

  it('starts collapsed in a narrow window and expands on widening', async () => {
    await page.viewport(NARROW, 600)
    const { result } = await render()
    expect(result.current.collapsed).toBe(true)

    await page.viewport(WIDE, 600)
    await vi.waitFor(() => expect(result.current.collapsed).toBe(false))
  })

  it('still toggles by hand while narrow', async () => {
    await page.viewport(NARROW, 600)
    const { result } = await render()
    await act(() => {
      result.current.toggleSidebar()
    })
    expect(result.current.collapsed).toBe(false)
  })
})
