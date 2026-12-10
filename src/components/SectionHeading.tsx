import type { ReactNode } from 'react'

export function SectionHeading({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t-2 border-base-content pt-2 mb-5">
      <h2 className="text-xl font-bold">{children}</h2>
      {aside && <div className="text-sm text-base-content/70">{aside}</div>}
    </div>
  )
}
