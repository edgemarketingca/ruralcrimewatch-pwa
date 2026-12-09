import { getToken } from '~/server/utils/token'

const PAGES_URL = 'https://www.ruralcrimewatch.ab.ca/ccm/api/1.0/pages'
const PAGE_SIZE = 100 // the CMS API's maximum per request
const MAX_BATCHES = 50 // safety stop: 5,000 pages

interface PagesResponse {
  data?: any[]
  meta?: { cursor?: { next?: number | string | null } }
}

// The CMS returns at most 100 pages per request, newest first, with a cursor
// (meta.cursor.next) for the next batch. Follow it so older pages are included.
async function fetchAllPages() {
  const token = await getToken()
  const pages: any[] = []
  let after: number | string | null | undefined

  for (let batch = 0; batch < MAX_BATCHES; batch++) {
    const res = await $fetch<PagesResponse>(PAGES_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      query: {
        limit: PAGE_SIZE,
        includes: 'custom_attributes',
        ...(after ? { after } : {}),
      },
    })

    pages.push(...(res?.data ?? []))
    after = res?.meta?.cursor?.next
    if (!after || !res?.data?.length)
      break
  }

  return pages
}

// Every page view calls this endpoint, so cache the list for a few minutes
// instead of walking the whole CMS each time. (The endpoint is a POST, which
// cached event handlers skip, so the fetch itself is cached.)
const getAllPages = defineCachedFunction(fetchAllPages, {
  name: 'cms-pages',
  maxAge: 60 * 5,
  swr: true,
  getKey: () => 'all',
})

export default defineEventHandler(() => getAllPages())
