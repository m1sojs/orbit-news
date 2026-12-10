import type { Category } from '../types/news'

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'general', label: 'หน้าแรก' },
  { id: 'business', label: 'ธุรกิจ' },
  { id: 'technology', label: 'เทคโนโลยี' },
  { id: 'science', label: 'วิทยาศาสตร์' },
  { id: 'health', label: 'สุขภาพ' },
  { id: 'sports', label: 'กีฬา' },
  { id: 'entertainment', label: 'บันเทิง' },
]

export function toCategory(value: string | null): Category {
  return CATEGORIES.find((c) => c.id === value)?.id ?? 'general'
}

export function categoryLabel(id: Category) {
  return id === 'general' ? 'ข่าวทั่วไป' : (CATEGORIES.find((c) => c.id === id)?.label ?? id)
}
