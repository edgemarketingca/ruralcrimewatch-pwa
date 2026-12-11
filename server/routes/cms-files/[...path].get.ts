// Serves a file from the website's /application/files/ folder through the app,
// so visitors' browsers never meet the website host's bot check. Good
// responses are cached on Vercel's CDN, so the website is asked once per file.
//
// If the website sends anything that isn't an image (its bot check is an HTML
// page), the browser is redirected to the original URL, which is what the app
// did before, so this is never worse than linking directly.

export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path') ?? ''
  if (!path || path.split('/').some(part => !part || part === '.' || part === '..'))
    throw createError({ statusCode: 400, statusMessage: 'Bad file path' })

  const origin = cmsFileOrigin(path)
  const fallback = () => {
    setHeader(event, 'Cache-Control', 'no-store')
    return sendRedirect(event, origin, 302)
  }

  let res: Response
  try {
    res = await fetch(origin, { headers: { Accept: 'image/*' } })
  }
  catch {
    return fallback()
  }

  const type = res.headers.get('content-type') ?? ''
  if (!res.ok || !type.startsWith('image/'))
    return fallback()

  setHeader(event, 'Content-Type', type)
  // Website file URLs change when a file is replaced, so they can be cached for a long time.
  setHeader(event, 'Cache-Control', 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400')
  return new Uint8Array(await res.arrayBuffer())
})
