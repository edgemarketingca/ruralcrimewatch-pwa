<script lang="ts" setup>
// Same fonts as ruralcrimewatch.ab.ca: Inter for text, Barlow Condensed for
// headings. Self-hosted, so no requests to outside font services.
import '@fontsource-variable/inter'
import '@fontsource/barlow-condensed/600.css'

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

// Article styles match the CMS theme on ruralcrimewatch.ab.ca (theme_aprcwa23:
// main.css and the checkpoint-box layout template). The article body is the
// same HTML the website renders, with the same layout classes, so these rules
// target those classes. Colours follow the app's light/dark theme instead of
// the website's white page.
//
// The website switches to columns at a 1000px *window*; here the sidebar
// takes part of the window, so layouts switch on the article's own width
// (container queries) at about the width the website's content has then.
// They are specific enough to win over the .content-page rules other pages
// define, so articles look the same however the visitor arrived.
$heading-font: 'Barlow Condensed', 'BarlowCondensed', ui-sans-serif, system-ui, sans-serif;
$text-font: 'Inter Variable', 'Inter', ui-sans-serif, system-ui, sans-serif;
$card-gap: 24px;
$column-gap: 2rem;

.content-page.news-article {
  font-family: $text-font;

  .news-article__back {
    text-decoration: none;
  }

  // The website's content area is at most 1140px wide (.wrap).
  .news-article__header,
  .news-article__body {
    max-width: 1140px;
  }

  .news-article__header {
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
    align-items: center;
    gap: 0.375rem;
    padding: 0;
    font-size: 0.95rem;
    opacity: 0.75;
  }

  .news-article__body {
    container-type: inline-size;
    font-size: 16px;

    // The CMS wraps content in page-layout containers; the app supplies its
    // own page padding and width.
    .cntpad,
    .wrap {
      width: auto;
      padding: 0;
    }

    .clearit {
      clear: both;
    }

    h1,
    h2,
    h3,
    h4,
    h5 {
      font-family: $heading-font;
      font-weight: 600;
      line-height: 1;
      margin: 5px 0;
    }

    h2 {
      font-size: 2rem;
    }

    h3 {
      font-size: 2rem;
    }

    h4 {
      font-size: 1.5rem;
    }

    p {
      margin: 0;
      padding: 10px 0;
      line-height: 1.5em;
    }

    ul,
    ol {
      padding-left: 1.25rem;
      margin: 0;
    }

    ul {
      list-style: disc;
    }

    ol {
      list-style: decimal;
    }

    li {
      padding: 5px 0;
      line-height: 24px;
    }

    img {
      max-width: 100%;
      height: auto;
      vertical-align: middle;
      border-radius: 3px;
    }

    blockquote {
      padding: 10px 20px;
      margin: 0 0 20px;
      font-size: 17.5px;
      border-left: 5px solid rgb(229 231 235);
    }

    // Centred dotted divider between sections.
    hr {
      position: relative;
      clear: both;
      border: 0;
      overflow: visible;
      max-width: 60%;
      border-bottom: 1px dotted #bbb;
      margin: 0 auto 55px auto;
      padding: 55px 0 0 0;
    }

    // Framed images (e.g. the article photo beside the introduction).
    .image-full,
    .image-left,
    .image-right {
      display: block;
      padding: 0;
      background: #fff;
      border: 1px solid #efefef;
      margin: 0 auto 45px auto;
      clear: both;
    }

    // ---- Column layouts ----------------------------------------------------
    // The CMS uses these layouts: .halfhalf-layout (2 x .half-half),
    // .thirds-layout (3 x .thirds), .quarters-layout (4 x .quarters),
    // .onethird-layout / .twothird-layout (.one-third + .two-third),
    // .fullwidth-layout (.full-width), and older .ccm-layout-column-wrapper
    // layouts (any number of .ccm-layout-column).
    //
    // All of them sit on a grid: one column on narrow screens and the CMS's
    // column count when there is room. Columns are separated by a gap rather
    // than side margins, so every row's outer edges line up with the text and
    // cards above and below it.
    .ccm-layout,
    .ccm-layout-column-wrapper {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: $column-gap;
      margin: 1.5rem 0;
      // Start below a floated article photo instead of being squeezed beside
      // it, so the columns always span the full article width.
      clear: both;
    }

    .flextiles,
    .chkbx,
    .countit {
      clear: both;
    }

    // Plain columns are just text, like on the website. (Resets the rounded
    // grey boxes that public/appstyles.css gives every .ccm-layout-column;
    // the card layouts below set their own surface.)
    .ccm-layout-column {
      float: none !important;
      width: auto !important;
      min-width: 0;
      margin: 0;
      padding: 0;
      position: relative;
      background: none;
      border: 0;
      border-radius: 0;
      box-shadow: none;
    }

    .ccm-layout-column-inner {
      margin: 0 !important;
    }

    // ---- Card layouts --------------------------------------------------------
    //  .flextiles: each column is a white card
    //  .chkbx:     a card with a check-mark badge
    //  .countit:   a card with a number badge (1, 2, 3...)
    // Cards use a smaller gap, and consecutive card blocks are spaced by the
    // same gap, so stacked rows form one even grid.
    .flextiles,
    .chkbx,
    .countit {
      margin: 35px 0;

      &:has(+ .flextiles),
      &:has(+ .chkbx),
      &:has(+ .countit) {
        margin-bottom: 0;
      }

      & + .flextiles,
      & + .chkbx,
      & + .countit {
        margin-top: $card-gap;
      }

      .ccm-layout,
      .ccm-layout-column-wrapper {
        gap: $card-gap;
        margin: 0;
      }

      .ccm-layout-column {
        background: #fff;
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.25);
        border: 0;
        padding: 35px;
        color: #272727;
        border-radius: 0;
        box-sizing: border-box;
      }
    }

    // Badge: black symbol in a brand-yellow box, readable in both themes
    // (a yellow symbol alone would be too faint on a white card).
    .chkbx .ccm-layout-column::before,
    .countit .ccm-layout-column::before {
      line-height: 1;
      width: 2.75rem;
      height: 2.75rem;
      margin: 0 0 15px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 0.5rem;
      background: #facc15;
      color: #000;
    }

    .chkbx .ccm-layout-column::before {
      content: '\f00c';
      font-family: 'Font Awesome 6 Free';
      font-weight: 900;
      font-size: 1.25rem;
    }

    .countit {
      counter-reset: section;

      .ccm-layout-column {
        counter-increment: section;

        &::before {
          content: counter(section);
          font-family: $heading-font;
          font-weight: 600;
          font-size: 1.5rem;
        }
      }
    }

    // Long URLs shown as link text can wrap instead of widening the page.
    a {
      overflow-wrap: anywhere;
    }

    a.tel-link {
      white-space: nowrap;
    }

    // Medium width: four-column layouts become 2 x 2; older layouts with two
    // or more columns go two across.
    @container (min-width: 560px) {
      .quarters-layout,
      .ccm-layout-column-wrapper:has(> :nth-child(2)) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    // Website at >= 1000px window: content area is about 850px wide.
    @container (min-width: 850px) {
      .image-left {
        float: left;
        margin: 0 25px 25px 0;
      }

      .image-right {
        float: right;
        margin: 0 0 25px 25px;
      }

      .halfhalf-layout {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .thirds-layout,
      .ccm-layout-column-wrapper:has(> :nth-child(3):last-child) {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }

      .onethird-layout {
        grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
      }

      .twothird-layout {
        grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
      }
    }

    // Wide: four-column layouts go four across.
    @container (min-width: 970px) {
      .quarters-layout,
      .ccm-layout-column-wrapper:has(> :nth-child(4):last-child) {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }

    // Website at >= 1140px window: larger section headings.
    @container (min-width: 970px) {
      h2 {
        font-size: 4.125rem;
      }

      h3 {
        font-size: 2.125rem;
      }
    }
  }
}

// Dark theme: same layout, dark surfaces.
.dark .content-page.news-article .news-article__body {
  blockquote {
    border-left-color: rgb(64 64 64);
  }

  hr {
    border-bottom-color: rgb(115 115 115);
  }

  .image-full,
  .image-left,
  .image-right {
    background: rgb(38 38 38);
    border-color: rgb(64 64 64);
  }

  .flextiles .ccm-layout-column,
  .chkbx .ccm-layout-column,
  .countit .ccm-layout-column {
    background: rgb(38 38 38);
    color: #fff;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.6);
  }
}
</style>
