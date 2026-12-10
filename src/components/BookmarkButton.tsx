import { useQueryClient } from '@tanstack/react-query'
import { newsKeys } from '../hooks/useNews'
import { useAppStore } from '../store/useAppStore'
import type { NewsItem } from '../types/news'

interface BookmarkButtonProps {
  article: NewsItem
  compact?: boolean // icon-only, for article cards
}

export function BookmarkButton({ article, compact = false }: BookmarkButtonProps) {
  const saved = useAppStore((s) => s.bookmarkIds.includes(article.id))
  const toggleBookmark = useAppStore((s) => s.toggleBookmark)
  const queryClient = useQueryClient()
  const label = saved ? 'ยกเลิกบันทึก' : 'บันทึกข่าว'

  function onClick() {
    // Zustand keeps only the ID; the article itself goes to the (persisted) Query cache under its detail key
    if (!saved) queryClient.setQueryData(newsKeys.detail(article.id), article)
    toggleBookmark(article.id)
  }

  const icon = (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
    </svg>
  )

  if (compact) {
    return (
      <button type="button" onClick={onClick} aria-pressed={saved} aria-label={label} title={label} className="btn btn-ghost btn-xs btn-square ms-auto">
        {icon}
      </button>
    )
  }
  return (
    <button type="button" onClick={onClick} aria-pressed={saved} className={`btn ${saved ? 'btn-primary' : 'btn-outline'}`}>
      {icon}
      {saved ? 'บันทึกแล้ว' : 'บันทึกข่าว'}
    </button>
  )
}
