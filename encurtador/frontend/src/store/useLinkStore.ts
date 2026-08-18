import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LinkItem } from '../types'

interface LinkStore {
  links: LinkItem[]
  addLink: (link: LinkItem) => void
  removeLink: (code: string) => void
  deactivateLink: (code: string) => void
}

export const useLinkStore = create<LinkStore>()(
  persist(
    (set) => ({
      links: [],
      addLink: (link) =>
        set((state) => ({
          links: [link, ...state.links.filter((l) => l.code !== link.code)],
        })),
      removeLink: (code) =>
        set((state) => ({ links: state.links.filter((l) => l.code !== code) })),
      deactivateLink: (code) =>
        set((state) => ({
          links: state.links.map((l) =>
            l.code === code ? { ...l, isActive: false } : l,
          ),
        })),
    }),
    { name: 'linkcut-links' },
  ),
)