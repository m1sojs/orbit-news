import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

export default function NotFoundPage() {
  const error = useRouteError()
  const notFound = !error || (isRouteErrorResponse(error) && error.status === 404)
  return (
    <div className="hero min-h-[60vh]">
      <div className="hero-content text-center">
        <div>
          <p className="text-7xl font-black mb-4">404</p>
          <h1 className="font-serif text-3xl font-bold">{notFound ? 'ไม่พบหน้านี้ (404)' : 'เกิดข้อผิดพลาดที่ไม่คาดคิด'}</h1>
          <p className="py-4 text-base-content/70">หน้านี้อาจหลุดวงโคจรไปแล้ว</p>
          <Link to="/" className="btn btn-primary">
            กลับหน้าแรก
          </Link>
        </div>
      </div>
    </div>
  )
}
