import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { MAX_RESULTS, PAGE_SIZE } from '../api/news'
import { ArticleCard, ArticleCardSkeleton, ArticleGrid } from '../components/ArticleCard'
import { EmptyState, ErrorState } from '../components/Feedback'
import { SectionHeading } from '../components/SectionHeading'
import { useArticles, useNewsSources } from '../hooks/useNews'
import { categoryLabel, toCategory } from '../data/categories'
import type { NewsItem } from '../types/news'
import { todayLabel } from '../utils/format'

// Filters live in the URL (?category=&q=&source=&page=) so they survive refresh and can be shared
export default function ArticlesPage() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)
  const search = params.get('q') ?? ''
  const source = params.get('source') ?? ''
  const category = toCategory(params.get('category'))
  const isFront = page === 1 && !search && !source

  const { data, isLoading, isError, error, refetch, isFetching, isPlaceholderData } = useArticles({ page, search, category, source })
  const sources = useNewsSources()
  const sourceName = sources.data?.find((s) => s.id === source)?.name ?? source
  const totalPages = data ? Math.max(1, Math.min(Math.ceil(data.totalResults / PAGE_SIZE), Math.floor(MAX_RESULTS / PAGE_SIZE))) : 1

  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value)
      else merged.delete(key)
    }
    setParams(merged)
  }

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = new FormData(e.currentTarget).get('q')
    update({ q: typeof q === 'string' ? q.trim() : '', page: '' })
  }

  const title = search ? `ผลการค้นหา “${search}”${source ? ` จาก ${sourceName}` : ''}` : sourceName || 'ข่าวล่าสุด'

  return (
    <section className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-base-300 pb-4">
        <div>
          {isFront && category !== 'general' && <h1 className="font-serif text-3xl font-bold">{categoryLabel(category)}</h1>}
          <p className="text-sm font-bold">{todayLabel()}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <form onSubmit={onSearch} className="join" role="search">
            <input key={search} name="q" defaultValue={search} placeholder="ค้นหาข่าว เช่น Apple, Bitcoin, NBA..." className="input input-sm join-item w-full sm:w-64" aria-label="ค้นหาข่าว" />
            <button className="btn btn-sm btn-primary join-item">ค้นหา</button>
          </form>
          <select
            className="select select-sm sm:w-52"
            value={source}
            onChange={(e) => update({ source: e.target.value, category: '', page: '' })}
            disabled={sources.isLoading}
            aria-label="กรองตามแหล่งข่าว"
          >
            <option value="">{sources.isLoading ? 'กำลังโหลดแหล่งข่าว...' : 'ทุกแหล่งข่าว'}</option>
            {sources.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : isLoading ? (
        isFront ? <FrontPageSkeleton /> : <GridSkeleton />
      ) : data && data.articles.length === 0 ? (
        <EmptyState title="ไม่พบข่าวที่ตรงกับเงื่อนไข">ลองเปลี่ยนคำค้นหรือแหล่งข่าวดูนะ</EmptyState>
      ) : (
        <div className={`transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}>
          {isFront ? (
            <FrontPage articles={data?.articles ?? []} />
          ) : (
            <>
              <SectionHeading
                aside={
                  <>
                    {data?.totalResults.toLocaleString('th-TH')} ข่าว ·{' '}
                    <button className="link" onClick={() => setParams({})}>
                      ล้างตัวกรอง
                    </button>
                  </>
                }
              >
                {title}
              </SectionHeading>
              <ArticleGrid>
                {data?.articles.map((a) => (
                  <ArticleCard key={a.id} article={a} />
                ))}
              </ArticleGrid>
            </>
          )}
        </div>
      )}

      {data && totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 border-t border-base-300 pt-6">
          <button className="btn btn-sm btn-outline" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>
            ‹ ก่อนหน้า
          </button>
          <span className="text-sm">
            หน้า {page} / {totalPages.toLocaleString('th-TH')}
          </span>
          <button className="btn btn-sm btn-outline" disabled={page >= totalPages} onClick={() => update({ page: String(page + 1) })}>
            ถัดไป ›
          </button>
          {isFetching && <span className="loading loading-spinner loading-sm" aria-label="กำลังโหลด" />}
        </div>
      )}
    </section>
  )
}

// Front page: lead story centre, 2 picture stories left, 5 headlines right, the rest below.
// Picture slots take articles that have an image (NewsAPI often sends urlToImage: null).
function FrontPage({ articles }: { articles: NewsItem[] }) {
  const pictured = articles.filter((a) => a.urlToImage)
  const lead = pictured[0] ?? articles[0]
  const side = pictured.slice(1, 3)
  const rest = articles.filter((a) => a !== lead && !side.includes(a))
  const headlines = rest.slice(0, 5)
  const latest = rest.slice(5)
  return (
    <div className="space-y-12">
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr_1fr]">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 lg:content-start">
          {side.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
        <div className="order-first lg:order-none">{lead && <ArticleCard article={lead} variant="lead" />}</div>
        <div className="divide-y divide-base-300 *:py-4 *:first:pt-0">
          {headlines.map((a) => (
            <ArticleCard key={a.id} article={a} variant="text" />
          ))}
        </div>
      </div>
      {latest.length > 0 && (
        <section>
          <SectionHeading>ข่าวล่าสุด</SectionHeading>
          <ArticleGrid>
            {latest.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </ArticleGrid>
        </section>
      )}
    </div>
  )
}

function FrontPageSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_2fr_1fr]" aria-busy>
      <div className="space-y-6">
        <ArticleCardSkeleton />
        <ArticleCardSkeleton />
      </div>
      <div className="order-first lg:order-none">
        <ArticleCardSkeleton variant="lead" />
      </div>
      <div className="space-y-6">
        {Array.from({ length: 4 }, (_, i) => (
          <ArticleCardSkeleton key={i} variant="text" />
        ))}
      </div>
    </div>
  )
}

function GridSkeleton() {
  return (
    <ArticleGrid>
      {Array.from({ length: 8 }, (_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </ArticleGrid>
  )
}
