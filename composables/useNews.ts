// The CMS gives the scheduled publish time as clock time in its server zone
// with no offset ("2026-12-11 08:00:00"). Read it in that zone, using the
// offset on the page's last-updated date, so a post appears in the app at the
// same moment as on the website.
function publishDate(page: any) {
  return parseCmsServerTime(
    page?.version?.data?.date_public,
    page?.date_last_updated ?? page?.date_added,
  )
}

function isNewsArticle(page: any) {
  return Boolean(page?.path?.includes('/news/articles/'))
}

// Published news articles, most recently published first, like the website.
// The CMS sends pages by last-updated date, so editing an old post would
// otherwise move it to the top. date_published is the date to show readers:
// date_added is only when the page was created, often days before it went out.
function publishedNews(data: any[] | null | undefined, now = new Date()) {
  return (data ?? [])
    .filter(isNewsArticle)
    .map(page => ({ page, published: publishDate(page) }))
    .filter(({ published }) => published && published < now)
    .sort((a, b) => b.published!.getTime() - a.published!.getTime())
    .map(({ page, published }) => ({ ...page, date_published: published!.toISOString() }))
}

export async function useNews() {
  const now = new Date()
  const { data: news, pending, error } = await useFetch('/api/pages', {
    method: 'POST',
    transform: (data: any[]) => publishedNews(data, now).slice(0, 10),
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

export interface NewsItem {
  path: string
  name: string
  description: string
  date: string
  thumbnail?: string
}

// Just what a news card shows; the CMS sends far more for each page.
function toNewsItem(page: any): NewsItem {
  return {
    path: page.path,
    name: page.name,
    description: page.description,
    date: page.date_published,
    thumbnail: (page.custom_attributes?.data ?? [])
      .find((attribute: any) => attribute.handle === 'thumbnail')?.value?.data?.url,
  }
}

export const NEWS_PAGE_SIZE = 30

// The News page: the latest posts and how many there are in all. The older
// ones are only fetched (loadAll) when a reader asks for more or searches.
export async function useNewsList() {
  const now = new Date()
  const all = useState<NewsItem[] | null>('news-all', () => null)

  async function loadAll() {
    if (!all.value) {
      const pages = await $fetch<any[]>('/api/pages', { method: 'POST' })
      all.value = publishedNews(pages).map(toNewsItem)
    }
  }

  const { data: latest } = await useFetch('/api/pages', {
    method: 'POST',
    key: 'news-latest',
    transform: (data: any[]) => {
      const news = publishedNews(data, now)
      return { total: news.length, items: news.slice(0, NEWS_PAGE_SIZE).map(toNewsItem) }
    },
  })

  return { latest, all, loadAll }
}

// Finds a published news article by its path in the full page list (not the
// 30-item list the News page shows). Null when the path is not a published
// article. Call useArticle(summary.id) after it, from the page itself: Nuxt
// composables lose their context after an await inside another composable.
// The latest published articles other than the one being read, for the
// "More news" row at the end of an article.
export async function useMoreNews(path: string, count = 3) {
  const now = new Date()
  const { data: moreNews } = await useFetch('/api/pages', {
    method: 'POST',
    key: `news-more:${path}`,
    transform: (data: any[]) => publishedNews(data, now)
      .filter((page: any) => page.path !== path)
      .slice(0, count)
      .map(toNewsItem),
  })

  return { moreNews }
}

export async function useNewsArticleSummary(path: string) {
  const { data: summary } = await useFetch('/api/pages', {
    method: 'POST',
    key: `news-article-summary:${path}`,
    transform: (data: any[]) => publishedNews(data).find((page: any) => page.path === path) ?? null,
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
