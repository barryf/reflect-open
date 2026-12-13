import {
  createContext,
  useCallback,
  use,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from 'react'

interface SidebarContextValue {
  collapsed: boolean
  toggleSidebar: () => void
}

const SidebarContext = createContext<SidebarContextValue | null>(null)

/**
 * Below this window width the sidebar hides itself, leaving the note pane the
 * room to read comfortably.
 */
export const SIDEBAR_AUTO_COLLAPSE_PX = 900

const NARROW_QUERY = `(max-width: ${SIDEBAR_AUTO_COLLAPSE_PX - 1}px)`

// Resize as well as the query's change event: a quick narrow-and-back can
// skip the change event, and the snapshot reads the live match either way.
function subscribeNarrow(listener: () => void): () => void {
  const query = window.matchMedia(NARROW_QUERY)
  query.addEventListener('change', listener)
  window.addEventListener('resize', listener)
  return () => {
    query.removeEventListener('change', listener)
    window.removeEventListener('resize', listener)
  }
}

function readNarrow(): boolean {
  return window.matchMedia(NARROW_QUERY).matches
}

/**
 * Side-panel visibility, one per workspace. Session-only: a relaunch starts
 * expanded.
 *
 * A window narrower than {@link SIDEBAR_AUTO_COLLAPSE_PX} hides the sidebar,
 * and widening it shows whatever the user last chose at full width. The
 * toggle still works while narrow; that choice lasts until the window next
 * goes narrow, and never changes the full-width choice.
 */
export function SidebarProvider({ children }: { children: ReactNode }): ReactElement {
  const narrow = useSyncExternalStore(subscribeNarrow, readNarrow)
  const [collapsedWhenWide, setCollapsedWhenWide] = useState(false)
  const [openWhenNarrow, setOpenWhenNarrow] = useState(false)

  // Each time the window goes narrow the sidebar starts hidden again.
  const [wasNarrow, setWasNarrow] = useState(narrow)
  if (narrow !== wasNarrow) {
    setWasNarrow(narrow)
    if (narrow) {
      setOpenWhenNarrow(false)
    }
  }

  const collapsed = narrow ? !openWhenNarrow : collapsedWhenWide

  const toggleSidebar = useCallback(() => {
    if (readNarrow()) {
      setOpenWhenNarrow((current) => !current)
    } else {
      setCollapsedWhenWide((current) => !current)
    }
  }, [])

  const value = useMemo<SidebarContextValue>(
    () => ({ collapsed, toggleSidebar }),
    [collapsed, toggleSidebar],
  )
  return <SidebarContext value={value}>{children}</SidebarContext>
}

export function useSidebar(): SidebarContextValue {
  const context = use(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider')
  }
  return context
}
