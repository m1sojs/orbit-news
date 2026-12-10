# OrbitNews — เว็บรวมข่าวล่าสุดจากทั่วโลก (CS240 Final Project)

Modern Decoupled SPA: **React 19 + Vite + TypeScript + React Router v7 + Zustand + TanStack Query v5 + Tailwind CSS + DaisyUI**

ข้อมูลจาก [NewsAPI.org](https://newsapi.org/docs) — UI สไตล์เว็บข่าว (lead story, หัวข่าว serif, ขาวดำ)

## วิธีรัน

1. สมัครฟรีที่ https://newsapi.org/register แล้วคัดลอก API key
2. เปิดไฟล์ `.env.local` แล้ววาง key: `NEWSAPI_KEY=xxxxxxxx` (ไฟล์นี้ไม่ถูก commit)
3. รัน

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # ตรวจ TypeScript + build production
```

## ทำไมต้องมี proxy `/api/news`

แผนฟรี (Developer) ของ NewsAPI **ไม่อนุญาตให้เบราว์เซอร์เรียกตรงจากเว็บที่ deploy แล้ว** (ได้แค่ localhost) และ API key ไม่ควรอยู่ในโค้ดฝั่ง client
จึงให้เบราว์เซอร์เรียก `/api/news/<endpoint>` แล้วให้ฝั่งเซิร์ฟเวอร์แนบ key ไปเรียก NewsAPI แทน (เป็นแค่ตัวส่งต่อ ไม่ได้สร้างข้อมูลเอง)

| สภาพแวดล้อม | ตัวส่งต่อ |
|---|---|
| `npm run dev` | `server.proxy` ใน `vite.config.ts` |
| Vercel | Vercel Function `api/news.ts` (อนุญาตเฉพาะ 3 endpoint + cache 10 นาทีที่ CDN เพื่อประหยัดโควตา) |

## หน้าทั้งหมด (5 หน้า + 404)

| Route | หน้า | รายละเอียด |
|---|---|---|
| `/` | Items | พาดหัวข่าว 24 ข่าว/หน้า แยกหมวด (`?category=`), ค้นหา (`?q=`), กรองแหล่งข่าว (`?source=`), แบ่งหน้า |
| `/article/:id` | Detail | Dynamic Route (`useParams`) รายละเอียดข่าว + ข่าวอื่นที่น่าสนใจ |
| `/collection` | Collection | ข่าวที่บันทึกไว้ (Persist ลง LocalStorage) |
| `/about` | About | ข้อมูลสมาชิก + API Attribution |
| `/sources` | Extended Page | รายชื่อสำนักข่าวทั้งหมดของ NewsAPI กรองตามหมวด/ค้นหา กดเพื่ออ่านข่าวจากแหล่งนั้น |
| `*` | 404 | หน้าไม่พบ |

## โครงสร้างโฟลเดอร์

```
api/news.ts                Vercel Function (proxy แนบ API key)
src/
├── api/news.ts            เรียก NewsAPI ผ่าน proxy, แปลง error, สร้าง id จาก URL
├── hooks/useNews.ts       TanStack Query hooks + queryKeys + staleTime
├── store/useAppStore.ts   Zustand store (bookmarkIds + theme) + persist
├── types/news.ts          Interface ของข้อมูล API ทั้งหมด (ไม่มี any)
├── data/                  team.ts (สมาชิก), categories.ts (หมวดข่าว)
├── components/            RootLayout, ArticleCard, BookmarkButton, Feedback, NewsImage, SectionHeading
├── pages/                 ArticlesPage, ArticleDetailPage, CollectionPage, SourcesPage, AboutPage, NotFoundPage
├── utils/format.ts        วันที่ภาษาไทย + "x ชั่วโมงที่ผ่านมา"
├── router.tsx             createBrowserRouter
└── main.tsx               PersistQueryClientProvider + RouterProvider
sample-data/               ไฟล์ .json ตัวอย่างจาก API
screenshots/               ภาพหน้าจอทุกหน้า
```

## การแบ่งหน้าที่ State (Architecture Integrity)

| | Zustand (Client State) | TanStack Query (Server State) |
|---|---|---|
| เก็บอะไร | `bookmarkIds: string[]`, `theme` | รายการข่าว, รายละเอียดข่าว, รายชื่อแหล่งข่าว |
| เก็บที่ไหน | LocalStorage (`persist`, key `orbit-news-store`) | Query Cache (persist ด้วย `@tanstack/react-query-persist-client`) |
| staleTime | – | รายการข่าว 15 นาที · รายละเอียดข่าว Infinity · แหล่งข่าว 24 ชม. |

**ปัญหาของ NewsAPI และวิธีแก้**
- บทความ **ไม่มี id** → สร้าง id สั้น ๆ จาก hash ของ URL ข่าว (`articleId()` ใน `src/api/news.ts`)
- **ไม่มี endpoint ดึงข่าวรายตัว** → หน้า Detail ใช้ `useQuery` key `['articles','detail',id]` ที่หาข่าวจาก list cache (`initialData`)
  และหน้า Collection ใช้ `useQueries` ด้วย key เดียวกัน → ใช้ cache ร่วมกัน
- ให้ข่าวที่บันทึกไว้อยู่รอดหลังรีเฟรช → **persist Query Cache** ลง localStorage (เป็น Server State cache ไม่ใช่ Zustand)
  ปุ่มบันทึกจะ `setQueryData` ข่าวนั้นเข้า cache ส่วน Zustand ยังเก็บแค่ **ID** ตามข้อกำหนด
- โควตา **100 requests/วัน** → staleTime 15 นาที, ข่าวที่เกี่ยวข้องดึงจาก cache (ไม่ยิง request เพิ่ม), CDN cache ที่ Vercel
- แผนฟรีดูผลลัพธ์ได้สูงสุด 100 ข่าว/คำค้น → จำกัดการแบ่งหน้าไว้ 4 หน้า

## Loading / Error

- Skeleton ระหว่างโหลดหน้าแรก / รายการ / ข่าวที่บันทึก / รายละเอียด / แหล่งข่าว
- ทุกจุดที่เรียก API มีข้อความ error ภาษาไทย (เช่น key ผิด, โควตาหมด) + ปุ่ม **ลองใหม่อีกครั้ง**

## Deploy (Vercel)

1. push ขึ้น GitHub → vercel.com → Add New Project → เลือก repo (Framework: Vite)
2. **Settings → Environment Variables** เพิ่ม `NEWSAPI_KEY` = key ของคุณ
3. Deploy — `vercel.json` ตั้ง rewrite ให้ `/api/news/*` ไปที่ function และ SPA fallback ไว้แล้ว

> หมายเหตุ: ข้อตกลงแผนฟรีของ NewsAPI ระบุว่าใช้เพื่อการพัฒนา/ทดสอบ ซึ่งเหมาะกับงานในชั้นเรียน

## ก่อนส่งงาน

1. แก้ข้อมูลสมาชิกใน `src/data/team.ts` และใส่รูปใน `public/team/`
2. ลบ `node_modules/` และ `dist/` แล้ว zip เป็น `FinalProject_รหัสนักศึกษา_OrbitNews.zip` (อย่าใส่ `.env.local` ที่มี key)
