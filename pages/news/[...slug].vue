<script lang="ts" setup>
const route = useRoute()
const path = route.path.replace(/\/+$/, '')

const { summary } = await useNewsArticleSummary(path)
if (!summary.value?.id)
  throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true })

const { article } = await useArticle(summary.value.id)
if (!article.value)
  throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true })

// CMS page attributes (meta title, meta description, thumbnail) by handle.
const attributes = computed<Record<string, any>>(() => Object.fromEntries(
  (summary.value?.custom_attributes?.data ?? []).map((attribute: any) => [attribute.handle, attribute.value]),
))

// Use the calendar date the CMS stored (Alberta time), so the server and the
// browser show the same day whatever their time zone.
const publishedDate = computed(() => {
  const [year, month, day] = String(summary.value?.date_added ?? '').slice(0, 10).split('-').map(Number)
  return year && month && day ? new Date(year, month - 1, day) : null
})
const publishedLabel = useDateFormat(() => publishedDate.value ?? new Date(), 'MMMM D, YYYY')
const publishedIso = computed(() => String(summary.value?.date_added ?? '').slice(0, 10))

const bodyHtml = computed(() => linkPhoneNumbers(article.value?.htmlContent))

// Reading time at about 200 words a minute, from the article text.
const readingMinutes = computed(() => {
  const text = (article.value?.htmlContent ?? '').replace(/<[^>]*>/g, ' ')
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
})

const { moreNews } = await useMoreNews(path)
const optimized = useImageOptimizer()

const title = computed(() => attributes.value.meta_title || article.value?.name)
const description = computed(() => attributes.value.meta_description || summary.value?.description)
const image = computed(() => attributes.value.thumbnail?.data?.url)
const requestOrigin = useRequestURL().origin

// Every article is also on the website at the same path. The canonical link
// tells search engines the website's copy is the original, so the two copies
// don't compete in search results.
const websiteUrl = computed(() => `https://www.ruralcrimewatch.ab.ca${summary.value?.path ?? path}`)

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description,
  // Full URL of the app's cached copy (see app.vue for why)
  ogImage: () => image.value ? new URL(cmsImageUrl(image.value), requestOrigin).href : undefined,
  ogType: 'article',
  ogUrl: () => websiteUrl.value,
})

useHead({
  link: [{ rel: 'canonical', href: websiteUrl }],
})
</script>

<template>
  <article class="content-page news-article text-black dark:text-white">
    <div class="sticky top-4 z-40 flex items-center gap-2 bg-primary p-2 rounded-lg mb-6">
      <NuxtLink title="Back to News & Updates" class="news-article__back flex items-center gap-2 p-2 text-black" to="/updates">
        <Icon class="w-5 h-5" name="ph:arrow-left" />
        <span class="font-bold">News &amp; Updates</span>
      </NuxtLink>
    </div>

    <header class="news-article__header">
      <h1 v-html="article.name" />
      <p v-if="publishedDate" class="news-article__meta">
        <Icon class="w-5 h-5" name="ph:calendar-blank-duotone" />
        <time :datetime="publishedIso">{{ publishedLabel }}</time>
        <span aria-hidden="true">·</span>
        <Icon class="w-5 h-5" name="ph:clock-duotone" />
        <span>{{ readingMinutes }} min read</span>
      </p>
    </header>

    <div class="news-article__body cms-content" v-html="bodyHtml" />

    <section v-if="moreNews?.length" class="news-more" aria-labelledby="news-more-heading">
      <div class="news-more__head">
        <h2 id="news-more-heading">
          More News
        </h2>
        <NuxtLink to="/updates" class="news-more__all">
          All news <Icon class="w-4 h-4" name="ph:arrow-right-bold" />
        </NuxtLink>
      </div>
      <ul class="news-more__list">
        <li v-for="item in moreNews" :key="item.path">
          <NuxtLink :to="item.path" class="news-more__card">
            <div class="news-more__img">
              <img v-if="item.thumbnail" :src="optimized.src(cmsImageUrl(item.thumbnail), 640)" :srcset="optimized.srcset(cmsImageUrl(item.thumbnail), [384, 640, 828])" sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw" alt="" loading="lazy" decoding="async">
            </div>
            <div class="news-more__text">
              <h3>{{ item.name }}</h3>
              <p>
                <Icon class="w-4 h-4" name="ph:calendar-blank-duotone" />
                {{ formatNewsDate(item.date) }}
              </p>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </article>
</template>

<style lang="scss">
.content-page a { text-decoration: underline; font-weight: bold; }

// Article page chrome: back link, title and date. The article body itself is
// styled by assets/css/cms-content.scss (class="cms-content"), shared with the
// hub pages, so both match ruralcrimewatch.ab.ca.
$heading-font: 'Barlow Condensed', 'BarlowCondensed', ui-sans-serif, system-ui, sans-serif;
$text-font: 'Inter Variable', 'Inter', ui-sans-serif, system-ui, sans-serif;

.content-page.news-article {
  font-family: $text-font;

  .news-article__back {
    text-decoration: none;
  }

  // The website's content area is at most 1140px wide (.wrap).
  .news-article__header {
    max-width: 1140px;
    margin-bottom: 1.5rem;

    h1 {
      font-family: $heading-font;
      font-weight: 600;
      font-size: clamp(2.25rem, 1.5rem + 3vw, 4.125rem);
      line-height: 1;
      margin-bottom: 0.75rem;
      text-wrap: balance;
    }
  }

  .news-article__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.375rem;
    padding: 0;
    font-size: 0.95rem;
    opacity: 0.75;
  }

  // "More News": three latest articles as cards after the article body.
  .news-more {
    max-width: 1140px;
    margin-top: 3.5rem;
    padding-top: 2.5rem;
    border-top: 1px dotted #bbb;
  }
  .news-more__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.25rem;

    h2 {
      font-family: $heading-font;
      font-weight: 600;
      font-size: 2rem;
      line-height: 1;
    }
  }
  .news-more__all {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    font-weight: 700;
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }
  .news-more__list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
    gap: 1.25rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .news-more__card {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    border: 1px solid #d4d4d4;
    border-radius: 0.75rem;
    background: #fff;
    text-decoration: none;
    font-weight: normal;
    transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;

    &:hover {
      border-color: #facc15;
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.08);
      transform: translateY(-2px);
      h3 {
        text-decoration: underline;
      }
    }
    &:focus-visible {
      outline: 2px solid #facc15;
      outline-offset: 2px;
    }
  }
  .news-more__img {
    aspect-ratio: 16 / 10;
    background: #262626;
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
  .news-more__text {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 1rem;

    h3 {
      font-family: $heading-font;
      font-weight: 600;
      font-size: 1.375rem;
      line-height: 1.1;
    }
    p {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.85rem;
      opacity: 0.75;
    }
  }
}

.dark .content-page.news-article {
  .news-more {
    border-top-color: rgb(115 115 115);
  }
  .news-more__card {
    border-color: rgb(64 64 64);
    background: rgb(38 38 38);
    &:hover {
      border-color: #facc15;
    }
  }
}
</style>
