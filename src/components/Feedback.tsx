import type { ReactNode } from 'react'

interface ErrorStateProps {
  message?: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="alert alert-error alert-soft flex flex-col sm:flex-row items-start sm:items-center">
      <div className="flex-1">
        <h3 className="font-bold">โหลดข้อมูลไม่สำเร็จ</h3>
        <p className="text-sm">{message ?? 'ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่อีกครั้ง'}</p>
      </div>
      <button className="btn btn-sm btn-error" onClick={onRetry}>
        ลองใหม่อีกครั้ง
      </button>
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="text-center py-16 px-4 border border-base-300">
      <h3 className="text-lg font-bold mb-2">{title}</h3>
      <div className="text-base-content/70">{children}</div>
    </div>
  )
}
