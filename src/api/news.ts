import type { ApiError, ArticleFilters, ArticlesPage, ArticlesResponse, NewsItem, SourcesResponse } from '../types/news'

// Same-origin proxy (vite.config.ts in dev, api/news.ts on Vercel) adds the API key server-side
export const API_BASE = '/api/news'
export const NEWSAPI_DOCS = 'https://newsapi.org/docs'
export const PAGE_SIZE = 24
// shortcut: NewsAPI Developer plan returns at most 100 results per query; drop this cap on a paid plan
export const MAX_RESULTS = 100

const ERROR_TEXT: Record<string, string> = {
  apiKeyMissing: 'ยังไม่ได้ตั้งค่า NEWSAPI_KEY (ดู README)',
  apiKeyInvalid: 'API key ไม่ถูกต้อง ตรวจสอบ NEWSAPI_KEY อีกครั้ง',
  apiKeyDisabled: 'API key ถูกปิดใช้งาน',
  rateLimited: 'ใช้ API ครบโควตาแล้ว (แผนฟรี 100 ครั้ง/วัน) ลองใหม่ภายหลัง',
  maximumResultsReached: 'แผนฟรีดูผลลัพธ์ได้ไม่เกิน 100 ข่าว',
}

function isApiError(body: unknown): body is ApiError {
  return typeof body === 'object' && body !== null && (body as { status?: unknown }).status === 'error'
}

async function getJson<T>(endpoint: string, params: Record<string, string | number>, signal?: AbortSignal): Promise<T> {
  const url = new URL(`${API_BASE}/${endpoint}`, window.location.origin)
  for (const [key, value] of Object.entries(params)) {
    if (value !== '') url.searchParams.set(key, String(value))
  }
  const res = await fetch(url, { signal })
  const body: unknown = await res.json().catch(() => null)
  if (isApiError(body)) throw new Error(ERROR_TEXT[body.code] ?? body.message)
  if (!res.ok || body === null) throw new Error(`เซิร์ฟเวอร์ตอบกลับผิดพลาด (${res.status})`)
  return body as T
}

/** Stable short ID from the article URL (FNV-1a 32-bit, base36) */
export function articleId(url: string) {
  let hash = 0x811c9dc5
  for (let i = 0; i < url.length; i++) {
    hash ^= url.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

export async function fetchArticles({ page, search, category, source }: ArticleFilters, signal?: AbortSignal): Promise<ArticlesPage> {
  const paging = { pageSize: PAGE_SIZE, page }
  // NewsAPI rules: search uses /everything; `sources` cannot be combined with `country`/`category`
  const data = search
    ? await getJson<ArticlesResponse>('everything', { q: search, sources: source, language: 'en', sortBy: 'publishedAt', ...paging }, signal)
    : source
      ? await getJson<ArticlesResponse>('top-headlines', { sources: source, ...paging }, signal)
      : await getJson<ArticlesResponse>('top-headlines', { country: 'us', category, ...paging }, signal)

  const articles: NewsItem[] = data.articles
    .filter((a) => a.title && a.title !== '[Removed]') // NewsAPI placeholder for deleted articles
    // shortcut: drops a trailing " - Publisher" (NewsAPI appends it); a real title ending in a short " - phrase" would lose it too
    .map((a) => ({ ...a, title: a.title.replace(/\s+-\s+[^-]{2,40}$/, ''), id: articleId(a.url) }))
  return { totalResults: data.totalResults, articles }
}

export function fetchSources(signal?: AbortSignal) {
  return getJson<SourcesResponse>('top-headlines/sources', { language: 'en' }, signal)
}
