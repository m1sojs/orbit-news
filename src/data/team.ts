export interface TeamMember {
  fullName: string
  nickname: string
  studentId: string
  role: string
  responsibilities: string[]
  photo?: string
}

export const team: TeamMember[] = [
  {
    fullName: 'นันทภพ รัศมีจันทร์ฉาย',
    nickname: 'บูม',
    studentId: '1680700794',
    role: 'Frontend / State Architecture',
    responsibilities: ['ตั้งค่าโปรเจกต์ Vite + TypeScript', 'Zustand store + persist', 'หน้า Collection'],
  },
  {
    fullName: 'อติวุฒิ ชัยวิเชียร',
    nickname: 'อะตอม',
    studentId: '1680703061',
    role: 'Frontend / Data Fetching',
    responsibilities: ['เชื่อมต่อ API ด้วย TanStack Query', 'หน้า Items และ Detail', 'Loading / Error states'],
  },
  {
    fullName: 'ภัทรพงศ์ แสงแก้ว',
    nickname: 'อั๋น',
    studentId: '1680703681',
    role: 'UI/UX / Routing',
    responsibilities: ['React Router + Root Layout', 'หน้าแหล่งข่าว (Extended Page)', 'หน้า About + Responsive design'],
  },
]
