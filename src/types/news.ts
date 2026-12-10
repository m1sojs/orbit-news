// Types for NewsAPI v2 — https://newsapi.org/docs

export type Category = 'general' | 'business' | 'entertainment' | 'health' | 'science' | 'sports' | 'technology'

export interface ArticleSource {
  id: string | null
  name: string
}

export interface Article {
  source: ArticleSource
  author: string | null
  title: string
  description: string | null
  url: string
  urlToImage: string | null
  publishedAt: string
  content: string | null
}

/** NewsAPI has no article IDs — we add one derived from the article URL */
export interface NewsItem extends Article {
  id: string
}

export interface ArticlesResponse {
  status: 'ok'
  totalResults: number
  articles: Article[]
}

export interface ArticlesPage {
  totalResults: number
  articles: NewsItem[]
}

export interface NewsSource {
  id: string
  name: string
  description: string
  url: string
  category: Category
  language: string
  country: string
}

export interface SourcesResponse {
  status: 'ok'
  sources: NewsSource[]
}

export interface ApiError {
  status: 'error'
  code: string
  message: string
}

export interface ArticleFilters {
  page: number
  search: string
  category: Category
  source: string
}
