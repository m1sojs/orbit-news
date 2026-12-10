import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'light' | 'dark'

interface AppState {
  bookmarkIds: string[]
  theme: Theme
}

interface AppActions {
  toggleBookmark: (id: string) => void
  removeBookmark: (id: string) => void
  clearBookmarks: () => void
  toggleTheme: () => void
}

export const useAppStore = create<AppState & AppActions>()(
  persist(
    (set) => ({
      bookmarkIds: [],
      theme: 'light',
      toggleBookmark: (id) =>
        set((s) => ({
          bookmarkIds: s.bookmarkIds.includes(id) ? s.bookmarkIds.filter((x) => x !== id) : [id, ...s.bookmarkIds],
        })),
      removeBookmark: (id) => set((s) => ({ bookmarkIds: s.bookmarkIds.filter((x) => x !== id) })),
      clearBookmarks: () => set({ bookmarkIds: [] }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
    }),
    {
      name: 'orbit-news-store',
      version: 1,
      migrate: () => ({ bookmarkIds: [], theme: 'light' as Theme }),
    },
  ),
)
