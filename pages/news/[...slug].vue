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

const title = computed(() => attributes.value.meta_title || article.value?.name)
const description = computed(() => attributes.value.meta_description || summary.value?.description)
const image = computed(() => attributes.value.thumbnail?.data?.url)

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description,
  ogImage: () => image.value || undefined,
  ogType: 'article',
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
      </p>
    </header>

    <div class="news-article__body" v-html="bodyHtml" />
  </article>
</template>

<style lang="scss">
.content-page a { text-decoration: underline; font-weight: bold; }

// Article styles live here, and are specific enough to win over the
// .content-page rules other pages define, so articles look the same however
// the visitor arrived.
.content-page.news-article {
  .news-article__back {
    text-decoration: none;
  }

  .news-article__header {
    margin-bottom: 1.5rem;

    h1 {
      font-size: clamp(2rem, 1.4rem + 2.4vw, 2.5rem);
      line-height: 1.15;
      margin-bottom: 0.75rem;
      text-wrap: balance;
    }
  }

  .news-article__meta {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0;
    font-size: 0.95rem;
    opacity: 0.75;
  }

  .news-article__body {
    // Keep running text to a comfortable line length; cards and images keep
    // the full width.
    p,
    ul,
    ol,
    h2,
    h3,
    h4 {
      max-width: 70ch;
    }

    h2,
    h3,
    h4 {
      line-height: 1.2;
    }

    ul,
    ol {
      padding-left: 1.25rem;
      margin: 0.5rem 0 1rem;
    }

    ul {
      list-style: disc;
    }

    ol {
      list-style: decimal;
    }

    li {
      margin-bottom: 0.5rem;
      line-height: 1.5;
    }

    a.tel-link {
      white-space: nowrap;
    }
  }
}
</style>
