import { parseString } from 'xml2js'
import type { Article, Channel, NewsRSS } from '~/types'

// The CMS gives dates as "2026-12-03 07:24:00". Older Safari versions
// cannot parse a date with a space, so use the ISO "T" form before comparing.
function isPublished(page: any, now = new Date()) {
  const date = page?.version?.data?.date_public
  return Boolean(date) && new Date(String(date).replace(' ', 'T')) < now
}

function isNewsArticle(page: any) {
  return Boolean(page?.path?.includes('/news/articles/'))
}

export async function useNews() {

  const now = new Date();
  const { data: news, pending, error } = await useFetch('/api/pages', {
    method: 'POST',
    //transform: (data) => data.filter((page: any) => page.path.includes('/news/articles/')).slice(0,10)
    transform: (data) => {
      return data.filter((page: any) => isNewsArticle(page) && isPublished(page, now)).slice(0, 10)
    }
  })

  // const { data: news, pending, error } = await useFetch('https://www.ruralcrimewatch.ab.ca/rss/bulletinboard', {
  //   lazy: true,
  //   transform: (xml: string) => {
  //     let raw: Channel | undefined
  //     const result: Article[] = []

  //     parseString(xml, (err, res: NewsRSS) => raw = res?.rss?.channel?.[0])

  //     raw?.item.forEach((item) => {
  //       result.push({
  //         name: item.title[0],
  //         thumbnail: getImage(item.description[0]),
  //         description: getDescription(item.description[0]),
  //         path: item.link[0].replace('https://www.ruralcrimewatch.ab.ca', ''),
  //         date_added: item.pubDate[0],
  //       })
  //     })

  //     return result
  //   },
  // })

  return {
    news,
    error,
    pending,
  }
}

export async function useNewsList() {

  const now = new Date();
  const { data: newslist, pendinglist, errorlist } = await useFetch('/api/pages', {
    method: 'POST',
    //transform: (data) => data.filter((page: any) => page.path.includes('/news/articles/')).slice(0,30)
    transform: (data) => {
      return data.filter((page: any) => isNewsArticle(page) && isPublished(page, now)).slice(0, 30)
    }
  })

  return {
    newslist,
    errorlist,
    pendinglist,
  }
}

// Finds a published news article by its path in the full page list (not the
// 30-item list the News page shows). Null when the path is not a published
// article. Call useArticle(summary.id) after it, from the page itself: Nuxt
// composables lose their context after an await inside another composable.
export async function useNewsArticleSummary(path: string) {
  const { data: summary } = await useFetch('/api/pages', {
    method: 'POST',
    key: `news-article-summary:${path}`,
    transform: (data: any[]) => data?.find((page: any) =>
      page.path === path && isNewsArticle(page) && isPublished(page),
    ) ?? null,
  })

  return {
    summary,
  }
}

export async function useArticle(id: number) {
  const { data: article, pending, error } = await useFetch(`/api/pages/${id}`, {
    method: 'POST',
  })

  return {
    article,
    error,
    pending,
  }
}

function getImage(text: string) {
  const regex = /<img src="(.*?)"/
  const match = text.match(regex)

  if (match && match[1])
    return match[1]
  else
    return 'Image source not found'
}

function getDescription(text: string) {
  return text.replace(/<p><img src=".*?" \/><\/p>/g, '')
}
