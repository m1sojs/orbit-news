import { Link } from 'react-router'
import { ArticleCard, ArticleCardSkeleton, ArticleGrid } from '../components/ArticleCard'
import { EmptyState, ErrorState } from '../components/Feedback'
import { useArticlesByIds } from '../hooks/useNews'
import { useAppStore } from '../store/useAppStore'

// Zustand holds only the saved IDs; each article is read from (or fetched into) the Query cache
export default function CollectionPage() {
  const ids = useAppStore((s) => s.bookmarkIds)
  const removeBookmark = useAppStore((s) => s.removeBookmark)
  const clearBookmarks = useAppStore((s) => s.clearBookmarks)
  const queries = useArticlesByIds(ids)

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-base-300 pb-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">ข่าวที่บันทึกไว้</h1>
          <p className="text-base-content/70">บันทึกไว้ {ids.length} ข่าว · เก็บในเครื่องของคุณ (LocalStorage)</p>
        </div>
        {ids.length > 0 && (
          <button
            className="btn btn-outline btn-error btn-sm"
            onClick={() => window.confirm('ต้องการลบข่าวที่บันทึกไว้ทั้งหมดใช่ไหม?') && clearBookmarks()}
          >
            ลบทั้งหมด
          </button>
        )}
      </div>

      {ids.length === 0 ? (
        <EmptyState title="ยังไม่มีข่าวที่บันทึกไว้">
          กดปุ่ม “บันทึกข่าว” บนข่าวที่สนใจ แล้วจะแสดงที่นี่{' '}
          <Link to="/" className="link font-bold">
            ไปดูข่าวทั้งหมด
          </Link>
        </EmptyState>
      ) : (
        <ArticleGrid>
          {queries.map((q, i) => {
            const id = ids[i]
            if (q.isLoading) return <ArticleCardSkeleton key={id} />
            if (q.isError)
              return (
                <div key={id} className="space-y-2">
                  <ErrorState message={`ข่าวนี้หมดอายุจากแคชแล้ว: ${q.error.message}`} onRetry={() => q.refetch()} />
                  <button className="btn btn-xs btn-ghost" onClick={() => removeBookmark(id)}>
                    ลบออกจากรายการ
                  </button>
                </div>
              )
            return q.data ? <ArticleCard key={id} article={q.data} /> : null
          })}
        </ArticleGrid>
      )}
    </section>
  )
}
