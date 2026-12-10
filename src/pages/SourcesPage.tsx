import { useState } from 'react'
import { Link } from 'react-router'
import { ErrorState } from '../components/Feedback'
import { CATEGORIES, categoryLabel } from '../data/categories'
import { useNewsSources } from '../hooks/useNews'
import type { Category } from '../types/news'

// Custom Extended Page: browse every news outlet NewsAPI offers, filter by category, open its headlines
export default function SourcesPage() {
  const { data: sources, isLoading, isError, error, refetch } = useNewsSources()
  const [text, setText] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const q = text.trim().toLowerCase()
  const visible = sources?.filter((s) => (!category || s.category === category) && (s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q))) ?? []

  return (
    <section className="space-y-6">
      <div className="border-b border-base-300 pb-4">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold">แหล่งข่าว</h1>
        <p className="text-base-content/70">สำนักข่าวภาษาอังกฤษทั้งหมดที่ NewsAPI รวบรวมไว้ · กดชื่อเพื่ออ่านพาดหัวข่าวล่าสุดจากแหล่งนั้น</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <input className="input input-sm w-full sm:w-72" placeholder="ค้นหาชื่อหรือคำอธิบาย..." value={text} onChange={(e) => setText(e.target.value)} aria-label="ค้นหาแหล่งข่าว" />
        <div className="flex flex-wrap gap-1" role="group" aria-label="กรองตามหมวด">
          {[{ id: '' as const, label: 'ทั้งหมด' }, ...CATEGORIES.map((c) => ({ id: c.id, label: categoryLabel(c.id) }))].map((c) => (
            <button key={c.id} className={`btn btn-xs ${category === c.id ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setCategory(c.id)} aria-pressed={category === c.id}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      {isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : (
        <>
          <p className="text-sm text-base-content/60">{isLoading ? 'กำลังโหลดรายชื่อแหล่งข่าว...' : `แสดง ${visible.length} จาก ${sources?.length ?? 0} แหล่ง`}</p>
          <div className="grid gap-x-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {isLoading
              ? Array.from({ length: 9 }, (_, i) => (
                  <div key={i} className="flex gap-3 border-t border-base-300 py-4" aria-hidden>
                    <div className="skeleton w-11 h-11 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-1/2" />
                      <div className="skeleton h-3 w-full" />
                      <div className="skeleton h-3 w-2/3" />
                    </div>
                  </div>
                ))
              : visible.map((s) => (
                  <div key={s.id} className="flex gap-3 border-t border-base-300 py-4">
                    <div className="w-11 h-11 shrink-0 flex items-center justify-center bg-base-content text-base-100 text-lg font-black">{s.name.charAt(0)}</div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <Link to={`/?source=${s.id}`} className="font-bold hover:underline block truncate">
                        {s.name}
                      </Link>
                      <p className="text-xs text-base-content/60">
                        {categoryLabel(s.category)} · {s.country.toUpperCase()} ·{' '}
                        <a href={s.url} target="_blank" rel="noreferrer" className="underline">
                          เว็บไซต์ ↗
                        </a>
                      </p>
                      <p className="text-sm text-base-content/75 line-clamp-2">{s.description}</p>
                    </div>
                  </div>
                ))}
          </div>
        </>
      )}
    </section>
  )
}
