// Vercel Function: NewsAPI's free plan rejects browser calls from deployed sites,
// so the browser calls /api/news/<endpoint> and this function adds the secret key server-side.
const ALLOWED = new Set(['top-headlines', 'everything', 'top-headlines/sources'])

export async function GET(request: Request) {
  const url = new URL(request.url)
  const endpoint = url.searchParams.get('endpoint') ?? ''
  if (!ALLOWED.has(endpoint)) {
    return Response.json({ status: 'error', code: 'endpointNotAllowed', message: 'Unknown endpoint' }, { status: 404 })
  }
  url.searchParams.delete('endpoint')
  const upstream = await fetch(`https://newsapi.org/v2/${endpoint}?${url.searchParams}`, {
    headers: { 'X-Api-Key': process.env.NEWSAPI_KEY ?? '', 'User-Agent': 'orbit-news-cs240' },
  })
  return new Response(upstream.body, {
    status: upstream.status,
    // CDN cache saves the 100 requests/day quota
    headers: { 'content-type': 'application/json', 'cache-control': 'public, s-maxage=600, stale-while-revalidate=3600' },
  })
}
