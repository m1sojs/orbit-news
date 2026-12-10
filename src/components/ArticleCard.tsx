import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { NewsItem } from '../types/news'
import { timeAgo } from '../utils/format'
import { BookmarkButton } from './BookmarkButton'
import { NewsImage } from './NewsImage'

export type CardVariant = 'lead' | 'standard' | 'text'

const headlineSize: Record<CardVariant, string> = {
  lead: 'text-2xl sm:text-3xl lg:text-4xl',
  standard: 'text-lg',
  text: 'text-lg',
}

export function ArticleCard({ article, variant = 'standard' }: { article: NewsItem; variant?: CardVariant }) {
  const href = `/article/${article.id}`
  return (
    <article className="group flex flex-col gap-2">
      {variant !== 'text' && (
        <Link to={href} tabIndex={-1}>
          <NewsImage src={article.urlToImage ?? ''} alt={article.title} className="w-full aspect-video object-cover" />
        </Link>
      )}
      <Link to={href} className={`font-serif font-bold leading-snug group-hover:underline ${headlineSize[variant]}`}>
        {article.title}
      </Link>
      <p className={`text-sm text-base-content/75 ${variant === 'lead' ? 'sm:text-base line-clamp-4' : 'line-clamp-3'}`}>{article.description}</p>
      <ArticleMeta article={article} />
    </article>
  )
}

export function ArticleMeta({ article }: { article: NewsItem }) {
  return (
    <div className="mt-auto flex items-center gap-2 text-xs text-base-content/60">
      <time dateTime={article.publishedAt}>{timeAgo(article.publishedAt)}</time>
      <span className="border-l border-base-content/30 ps-2 truncate">{article.source.name}</span>
      <BookmarkButton article={article} compact />
    </div>
  )
}

export function ArticleCardSkeleton({ variant = 'standard' }: { variant?: CardVariant }) {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      {variant !== 'text' && <div className="skeleton w-full aspect-video" />}
      <div className={`skeleton w-full ${variant === 'lead' ? 'h-9' : 'h-5'}`} />
      <div className={`skeleton w-4/5 ${variant === 'lead' ? 'h-9' : 'h-5'}`} />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-3 w-1/3" />
    </div>
  )
}

export function ArticleGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
}
