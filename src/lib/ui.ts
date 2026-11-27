import { create } from 'zustand'
import type { ID } from './types'

/** Transient UI state (never persisted). */
interface UI {
  captureOpen: boolean
  paletteOpen: boolean
  editActionId: ID | null
  /** Sketch: "Done? → Project complete ☐ / What's the next action? ___" */
  followUpProjectId: ID | null
  /** Open the Communication composer, optionally pre-filled. */
  /** Query handed from the command palette to the Find page. */
  findQuery: string
  compose: { subject?: string; personId?: ID; projectId?: ID; fromActionId?: ID } | null
  set: (p: Partial<Omit<UI, 'set'>>) => void
}

export const useUI = create<UI>()((set) => ({
  captureOpen: false,
  paletteOpen: false,
  editActionId: null,
  followUpProjectId: null,
  compose: null,
  findQuery: '',
  set: (p) => set(p),
}))

export const ui = () => useUI.getState()
