import { useState } from 'react'

interface NewsImageProps {
  src: string
  alt: string
  className?: string
}

// Some news sites block hotlinking → show a placeholder instead of a broken image
export function NewsImage({ src, alt, className }: NewsImageProps) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className={`${className ?? ''} flex items-center justify-center bg-base-200 text-base-content/30 font-black tracking-tight text-xl`} role="img" aria-label={alt}>
        ORBIT NEWS
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" className={className} onError={() => setFailed(true)} />
}
