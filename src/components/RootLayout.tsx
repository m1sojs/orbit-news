import { useEffect } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useSearchParams } from 'react-router'
import { CATEGORIES } from '../data/categories'
import { useAppStore } from '../store/useAppStore'

const pages = [
  { to: '/sources', label: 'แหล่งข่าว' },
  { to: '/collection', label: 'ข่าวที่บันทึก' },
  { to: '/about', label: 'เกี่ยวกับเรา' },
]

function tabClass(active: boolean) {
  return `relative block whitespace-nowrap py-3 text-sm hover:underline ${
    active ? 'font-bold after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:bg-base-content' : ''
  }`
}

function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`text-2xl sm:text-3xl font-black tracking-tight leading-none ${className}`}>
      ORBIT<span className="font-light">NEWS</span>
    </span>
  )
}

export function RootLayout() {
  const theme = useAppStore((s) => s.theme)
  const toggleTheme = useAppStore((s) => s.toggleTheme)
  const count = useAppStore((s) => s.bookmarkIds.length)
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  // a category tab is active only on the plain category feed (not while searching / filtering by source)
  const activeCategory = pathname === '/' && !params.get('q') && !params.get('source') ? (params.get('category') ?? 'general') : null

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <div className="min-h-screen flex flex-col bg-base-100">
      <header className="bg-base-100 border-b border-base-300 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 h-16 grid grid-cols-[1fr_auto_1fr] items-center">
          <button className="btn btn-ghost btn-sm btn-square justify-self-start" onClick={toggleTheme} aria-label="สลับธีมสว่าง/มืด" title="สลับธีมสว่าง/มืด">
            {theme === 'light' ? (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            )}
          </button>
          <Link to="/" aria-label="OrbitNews หน้าแรก">
            <Logo />
          </Link>
          <Link to="/collection" className="btn btn-primary btn-sm justify-self-end">
            <span className="hidden sm:inline">ข่าวที่บันทึก</span>
            <svg viewBox="0 0 24 24" className="w-4 h-4 sm:hidden" fill="currentColor" aria-label="ข่าวที่บันทึก">
              <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
            </svg>
            {count > 0 && <span className="badge badge-sm">{count}</span>}
          </Link>
        </div>
        <nav className="border-t border-base-300" aria-label="เมนูหลัก">
          <ul className="max-w-7xl mx-auto px-4 flex items-center gap-5 overflow-x-auto lg:justify-center">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <Link to={c.id === 'general' ? '/' : `/?category=${c.id}`} className={tabClass(activeCategory === c.id)}>
                  {c.label}
                </Link>
              </li>
            ))}
            <li className="h-4 border-l border-base-300" aria-hidden />
            {pages.map((p) => (
              <li key={p.to}>
                <NavLink to={p.to} className={({ isActive }) => tabClass(isActive)}>
                  {p.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      <footer className="bg-neutral text-neutral-content mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-5">
          <Logo />
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {[{ to: '/', label: 'หน้าแรก' }, ...pages].map((p) => (
              <li key={p.to}>
                <Link to={p.to} className="hover:underline">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-xs opacity-70 border-t border-neutral-content/20 pt-4">
            Powered by{' '}
            <a className="underline" href="https://newsapi.org" target="_blank" rel="noreferrer">
              NewsAPI.org
            </a>{' '}
            · ลิขสิทธิ์เนื้อหาข่าวเป็นของสำนักข่าวต้นทาง · CS240 Final Project
          </p>
        </div>
      </footer>
      <ScrollRestoration />
    </div>
  )
}
