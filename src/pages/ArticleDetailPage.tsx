import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { ArticleCard, ArticleGrid } from '../components/ArticleCard'
import { BookmarkButton } from '../components/BookmarkButton'
import { ErrorState } from '../components/Feedback'
import { NewsImage } from '../components/NewsImage'
import { SectionHeading } from '../components/SectionHeading'
import { cachedArticles, useArticle } from '../hooks/useNews'
import { formatDate, timeAgo } from '../utils/format'

// NewsAPI truncates `content` and appends "… [+1234 chars]"
function cleanContent(content: string | null) {
  return content?.replace(/\s*\[\+\d+ chars\]$/, '') ?? ''
}

export default function ArticleDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: article, isLoading, isError, error, refetch } = useArticle(id)

  if (isLoading) return <DetailSkeleton />
  if (isError)
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <ErrorState message={error.message} onRetry={() => refetch()} />
        <Link to="/" className="btn btn-primary">
          กลับหน้าแรก
        </Link>
      </div>
    )
  if (!article) return null

  const content = cleanContent(article.content)
  // "Related" comes from articles already cached → costs no extra API request (free plan: 100/day)
  const others = cachedArticles(queryClient).filter((a, i, all) => a.id !== article.id && all.findIndex((b) => b.id === a.id) === i)
  const related = [...others.filter((a) => a.source.name === article.source.name), ...others.filter((a) => a.source.name !== article.source.name)].slice(0, 4)

  return (
    <div className="space-y-14">
      <article className="max-w-3xl mx-auto space-y-6">
        <div className="breadcrumbs text-sm text-base-content/70 py-0">
          <ul>
            <li>
              <Link to="/">หน้าแรก</Link>
            </li>
            <li>{article.source.id ? <Link to={`/?source=${article.source.id}`}>{article.source.name}</Link> : article.source.name}</li>
          </ul>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">{article.title}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-base-content/70">
          <time dateTime={article.publishedAt} title={formatDate(article.publishedAt)}>
            {timeAgo(article.publishedAt)}
          </time>
          <span className="border-l border-base-content/30 ps-3">{article.source.name}</span>
          {article.author && <span className="border-l border-base-content/30 ps-3">โดย {article.author}</span>}
        </div>
        <figure>
          <NewsImage src={article.urlToImage ?? ''} alt={article.title} className="w-full aspect-video object-cover" />
          <figcaption className="text-xs text-base-content/60 mt-2">
            ภาพ: {article.source.name} · เผยแพร่ {formatDate(article.publishedAt)}
          </figcaption>
        </figure>
        {article.description && <p className="font-serif text-xl sm:text-2xl leading-relaxed">{article.description}</p>}
        {content && content !== article.description && <p className="font-serif text-lg leading-relaxed whitespace-pre-line">{content}</p>}
        <div className="flex flex-wrap gap-3 border-t border-base-300 pt-6">
          <a href={article.url} target="_blank" rel="noreferrer" className="btn btn-primary">
            อ่านข่าวฉบับเต็มที่ {article.source.name} ↗
          </a>
          <BookmarkButton article={article} />
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>
            ← ย้อนกลับ
          </button>
        </div>
      </article>

      {related.length > 0 && (
        <section>
          <SectionHeading>ข่าวอื่นที่น่าสนใจ</SectionHeading>
          <ArticleGrid>
            {related.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </ArticleGrid>
        </section>
      )}
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-5" aria-busy>
      <div className="skeleton h-4 w-40" />
      <div className="skeleton h-12 w-full" />
      <div className="skeleton h-12 w-2/3" />
      <div className="skeleton h-4 w-1/2" />
      <div className="skeleton w-full aspect-video" />
      <div className="skeleton h-24 w-full" />
    </div>
  )
}
