// The CMS gives the scheduled publish time as clock time in its server zone
// with no offset ("2026-12-11 08:00:00"). Read it in that zone, using the
// offset on the page's last-updated date, so a post appears in the app at the
// same moment as on the website.
function isPublished(page: any, now = new Date()) {
  const publishAt = parseCmsServerTime(
    page?.version?.data?.date_public,
    page?.date_last_updated ?? page?.date_added,
  )
  return Boolean(publishAt) && publishAt! < now
}

function isNewsArticle(page: any) {
  return Boolean(page?.path?.includes('/news/articles/'))
}

export async function useNews() {
  const now = new Date()
  const { data: news, pending, error } = await useFetch('/api/pages', {
    method: 'POST',
    // transform: (data) => data.filter((page: any) => page.path.includes('/news/articles/')).slice(0,10)
    transform: (data) => {
      return data.filter((page: any) => isNewsArticle(page) && isPublished(page, now)).slice(0, 10)
    },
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
  const now = new Date()
  const { data: newslist, pendinglist, errorlist } = await useFetch('/api/pages', {
    method: 'POST',
    // transform: (data) => data.filter((page: any) => page.path.includes('/news/articles/')).slice(0,30)
    transform: (data) => {
      return data.filter((page: any) => isNewsArticle(page) && isPublished(page, now)).slice(0, 30)
    },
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
// The latest published articles other than the one being read, for the
// "More news" row at the end of an article.
export async function useMoreNews(path: string, count = 3) {
  const now = new Date()
  const { data: moreNews } = await useFetch('/api/pages', {
    method: 'POST',
    key: `news-more:${path}`,
    transform: (data: any[]) => (data ?? [])
      .filter((page: any) => isNewsArticle(page) && isPublished(page, now) && page.path !== path)
      .slice(0, count)
      .map((page: any) => ({
        path: page.path as string,
        name: page.name as string,
        date: page.date_added as string,
        thumbnail: (page.custom_attributes?.data ?? [])
          .find((attribute: any) => attribute.handle === 'thumbnail')?.value?.data?.url as string | undefined,
      })),
  })

  return { moreNews }
}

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
