import { keepPreviousData, useQueries, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { fetchArticles, fetchSources } from '../api/news'
import type { ArticleFilters, ArticlesPage, NewsItem } from '../types/news'

const MINUTE = 60_000

export const newsKeys = {
  lists: ['articles', 'list'] as const,
  list: (filters: ArticleFilters) => ['articles', 'list', filters] as const,
  detail: (id: string) => ['articles', 'detail', id] as const,
  sources: ['sources'] as const,
}

// 15 min staleTime: news moves fast, but the free plan only allows 100 requests/day
export function useArticles(filters: ArticleFilters) {
  return useQuery({
    queryKey: newsKeys.list(filters),
    queryFn: ({ signal }) => fetchArticles(filters, signal),
    staleTime: 15 * MINUTE,
    placeholderData: keepPreviousData,
  })
}

/** Every article currently held in the list caches (restored from localStorage after reload) */
export function cachedArticles(queryClient: QueryClient): NewsItem[] {
  return queryClient.getQueriesData<ArticlesPage>({ queryKey: newsKeys.lists }).flatMap(([, page]) => page?.articles ?? [])
}

// NewsAPI has no "get article by id" endpoint, so a detail query is resolved from the list caches.
// Once resolved it lives in the (persisted) Query cache under its own key, so saved articles survive reloads.
function detailOptions(queryClient: QueryClient, id: string) {
  const find = () => cachedArticles(queryClient).find((a) => a.id === id)
  return {
    queryKey: newsKeys.detail(id),
    queryFn: () => {
      const hit = find()
      if (!hit) throw new Error('ไม่พบข่าวนี้ในแคช (NewsAPI ไม่มีการดึงข่าวรายตัว) กลับไปเปิดจากหน้ารายการข่าวอีกครั้ง')
      return hit
    },
    initialData: find,
    staleTime: Infinity, // a published article does not change
    retry: false,
  }
}

export function useArticle(id: string) {
  const queryClient = useQueryClient()
  return useQuery(detailOptions(queryClient, id))
}

// Collection page: one query per saved ID → shares cache with the Detail page
export function useArticlesByIds(ids: string[]) {
  const queryClient = useQueryClient()
  return useQueries({ queries: ids.map((id) => detailOptions(queryClient, id)) })
}

export function useNewsSources() {
  return useQuery({
    queryKey: newsKeys.sources,
    queryFn: ({ signal }) => fetchSources(signal),
    staleTime: 24 * 60 * MINUTE,
    select: (res) => res.sources,
  })
}
