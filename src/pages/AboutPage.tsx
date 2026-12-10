import { NEWSAPI_DOCS } from '../api/news'
import { SectionHeading } from '../components/SectionHeading'
import { team } from '../data/team'

const stack = ['React 19', 'Vite', 'TypeScript', 'React Router v7', 'Zustand (persist)', 'TanStack Query v5', 'Tailwind CSS', 'DaisyUI']

export default function AboutPage() {
  return (
    <section className="space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold">เกี่ยวกับ OrbitNews</h1>
        <p className="mt-3 text-base-content/70">
          เว็บรวมข่าวล่าสุดจากทั่วโลกแบบ Single Page Application พัฒนาเป็น Final Project วิชา CS240 Frontend Development
          แยกหน้าที่ระหว่าง Client State (Zustand) และ Server State (TanStack Query) อย่างชัดเจน
        </p>
        <div className="flex flex-wrap justify-center gap-2 mt-4">
          {stack.map((s) => (
            <span key={s} className="badge badge-outline">
              {s}
            </span>
          ))}
        </div>
      </div>

      <div>
        <SectionHeading>ทีมผู้พัฒนา</SectionHeading>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((m, i) => (
            <div key={i} className="card bg-base-100 border border-base-300">
              <div className="card-body items-center text-center">
                {m.photo ? (
                  <div className="avatar">
                    <div className="w-28 rounded-full ring-2 ring-base-content ring-offset-2 ring-offset-base-100">
                      <img src={m.photo} alt={m.fullName} />
                    </div>
                  </div>
                ) : (
                  <div className="avatar avatar-placeholder">
                    <div className="bg-base-content text-base-100 w-28 rounded-full">
                      <span className="text-3xl">{m.nickname.charAt(0)}</span>
                    </div>
                  </div>
                )}
                <h3 className="card-title mt-2">{m.fullName}</h3>
                <p className="text-base-content/70">
                  ({m.nickname}) · รหัส {m.studentId}
                </p>
                <span className="badge badge-outline">{m.role}</span>
                <ul className="text-sm text-left list-disc ps-5 mt-2 space-y-1">
                  {m.responsibilities.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        <SectionHeading>ที่มาของข้อมูล (API Attribution)</SectionHeading>
        <div className="space-y-3">
          <p>
            ข้อมูลข่าวทั้งหมดมาจาก <strong>NewsAPI.org</strong> ซึ่งรวบรวมพาดหัวข่าวและบทความจากสำนักข่าวกว่า 150,000 แห่งทั่วโลก
            เว็บนี้ใช้ endpoint <code>/v2/top-headlines</code> (ข่าวเด่นตามหมวด), <code>/v2/everything</code> (ค้นหา) และ{' '}
            <code>/v2/top-headlines/sources</code> (รายชื่อแหล่งข่าว) โดยเรียกผ่าน proxy ฝั่งเซิร์ฟเวอร์เพื่อซ่อน API key
          </p>
          <ul className="list-disc ps-5 space-y-1">
            <li>
              เว็บไซต์:{' '}
              <a className="link font-bold" href="https://newsapi.org" target="_blank" rel="noreferrer">
                newsapi.org
              </a>
            </li>
            <li>
              เอกสาร API:{' '}
              <a className="link font-bold" href={NEWSAPI_DOCS} target="_blank" rel="noreferrer">
                {NEWSAPI_DOCS}
              </a>
            </li>
            <li>ลิขสิทธิ์เนื้อหาข่าวเป็นของสำนักข่าวต้นทาง ทุกข่าวมีลิงก์กลับไปยังต้นฉบับ</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
