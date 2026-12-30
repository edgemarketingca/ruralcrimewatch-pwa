<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const image = useImageOptimizer()

// The search text and number of posts shown live in the address (?q=, ?show=),
// so going Back from an article returns to the same place in the list.
const query = computed(() => String(route.query.q ?? '').trim())
const shown = computed(() => Math.max(NEWS_PAGE_SIZE, Number.parseInt(String(route.query.show ?? ''), 10) || 0))
const needsAll = computed(() => Boolean(query.value) || shown.value > NEWS_PAGE_SIZE)

const { latest, all, loadAll } = await useNewsList()
const loading = ref(false)
const failed = ref(false)

async function ensureAll() {
  if (!needsAll.value || all.value)
    return
  loading.value = true
  failed.value = false
  try {
    await loadAll()
  }
  catch {
    failed.value = true
  }
  finally {
    loading.value = false
  }
}
await ensureAll()
watch(needsAll, ensureAll)

// Ignore case and accents; every word must appear in the title or summary.
function plain(text: string | null | undefined) {
  return (text ?? '').normalize('NFD').replace(/[\u0300-\u036F]/g, '').replace(/\u2019/g, '\'').toLowerCase()
}
const matches = computed(() => {
  const items = (needsAll.value && all.value) || latest.value?.items || []
  const words = plain(query.value).split(/\s+/).filter(Boolean)
  return words.length
    ? items.filter((item) => {
      const text = plain(`${item.name} ${item.description}`)
      return words.every(word => text.includes(word))
    })
    : items
})
const total = computed(() => query.value ? matches.value.length : latest.value?.total ?? 0)
const visible = computed(() => matches.value.slice(0, shown.value))
const status = computed(() => {
  if (failed.value)
    return 'Sorry, the older posts could not be loaded.'
  if (loading.value)
    return 'Loading posts…'
  if (query.value)
    return `${total.value || 'No'} ${total.value === 1 ? 'post matches' : 'posts match'} “${query.value}”`
  return `Showing ${visible.value.length} of ${total.value} posts`
})

const search = ref(query.value)
watch(query, (value) => {
  if (value !== search.value.trim())
    search.value = value
})
function applySearch() {
  const q = search.value.trim()
  if (q !== query.value)
    router.replace({ query: q ? { q } : {} })
}
watchDebounced(search, applySearch, { debounce: 300 })

// Keyboard and screen reader users carry on from the first new post.
const list = ref<HTMLElement>()
async function loadMore() {
  const firstNew = visible.value.length
  await router.replace({ query: { ...route.query, show: shown.value + NEWS_PAGE_SIZE } })
  await ensureAll()
  await nextTick()
  list.value?.querySelectorAll<HTMLElement>('.titleheading a')[firstNew]?.focus({ preventScroll: true })
}
</script>

<template>
  <main class="content-page list-page text-black dark:text-white">
    <div class="sticky top-4 z-40 flex justify-between items-center bg-primary p-2 rounded-lg mb-6">
      <NuxtLink title="Home" class="p-2" to="/">
        <Icon class="w-5 h-5 text-black" name="ph:arrow-left" />
      </NuxtLink>
      <div>
        <span class="font-bold text-xl text-black">
          News &amp; Updates from the APRCWA
        </span>
      </div>
      <div />
    </div>

    <form role="search" class="news-search" @submit.prevent="applySearch">
      <label for="news-search" class="sr-only">Search news posts</label>
      <Icon class="news-search__icon" name="ph:magnifying-glass-bold" />
      <input id="news-search" v-model="search" type="search" placeholder="Search news posts" autocomplete="off" enterkeyhint="search">
    </form>
    <p class="news-status" role="status">
      {{ status }}
    </p>

    <section ref="list" class="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-8 place-items-center items-stretch text-black dark:text-white pb-10">
      <div v-for="item in visible" :key="item.path" class="grid-cols-1 p-4 rounded-lg bg-white dark:bg-neutral-800">
        <!-- Square: almost all article thumbnails are square, so they show uncropped -->
        <div class="relative mb-4 aspect-square overflow-hidden rounded-lg border border-gray dark:border-neutral-800">
          <NuxtLink :to="item.path">
            <img
              v-if="item.thumbnail"
              class="absolute inset-0 rounded-lg opacity-100 object-cover w-full h-full"
              :alt="item.name"
              :src="image.src(cmsImageUrl(item.thumbnail), 640)"
              :srcset="image.srcset(cmsImageUrl(item.thumbnail), [384, 640, 828])"
              sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
              loading="lazy"
              decoding="async"
            >
          </NuxtLink>
        </div>
        <div class="p-2">
          <h3 class="text-2xl titleheading mb-2 block font-sans leading-[1] tracking-normal antialiased font-bold">
            <NuxtLink :to="item.path">
              {{ item.name }}
            </NuxtLink>
          </h3>
          <p class="pb-4">
            {{ item.description }}
          </p>
          <p class="flex items-center gap-1">
            <Icon class="w-5 h-5" name="ph:calendar-blank-duotone" />
            {{ formatNewsDate(item.date) }}
            |
            <NuxtLink :to="item.path">
              Read More<span class="sr-only"> about {{ item.name }}</span>
            </NuxtLink> <Icon class="w-5 h-5" name="mdi:chevron-double-right" />
          </p>
        </div>
      </div>
    </section>

    <div v-if="failed || visible.length < total" class="flex justify-center pb-10">
      <button type="button" class="news-more-btn" :disabled="loading" @click="failed ? ensureAll() : loadMore()">
        {{ failed ? 'Try again' : loading ? 'Loading…' : 'Load more posts' }}
      </button>
    </div>
  </main>
</template>

<style lang="scss">
.news-search {
  position: relative;
  max-width: 32rem;

  input {
    width: 100%;
    padding: 0.75rem 1rem 0.75rem 2.75rem;
    border: 1px solid #a3a3a3;
    border-radius: 0.5rem;
    background: #fff;
    color: #000;
    font-size: 1rem;

    &:focus {
      outline: 2px solid #facc15;
      outline-offset: 1px;
    }
  }
}
.news-search__icon {
  position: absolute;
  top: 50%;
  left: 1rem;
  transform: translateY(-50%);
  color: #525252;
  pointer-events: none;
}
.dark .news-search input {
  border-color: rgb(82 82 82);
  background: rgb(38 38 38);
  color: #fff;
}
.dark .news-search__icon {
  color: #d4d4d4;
}
.list-page .news-status {
  margin: 0.75rem 0 1.25rem;
  font-size: 0.95rem;
}
.news-more-btn {
  padding: 0.75rem 1.75rem;
  border-radius: 9999px;
  background: #facc15;
  color: #000;
  font-weight: 700;
  transition: background-color 0.15s, color 0.15s;

  &:hover:not(:disabled) {
    background: #000;
    color: #facc15;
  }
  &:focus-visible {
    outline: 2px solid #facc15;
    outline-offset: 3px;
  }
  &:disabled {
    opacity: 0.6;
  }
}
.dark .news-more-btn:hover:not(:disabled) {
  background: #fff;
  color: #000;
}
.list-page {
  .titleheading a,
  a.titleheading { text-decoration: none !important; }
  h3.text-2xl {
    font-size: 1.5rem;
    line-height: 2rem;
  }
  p + p {
    margin-bottom: 1rem;
  }
  p {
    font-size: 1rem;
    font-weight: 400;
  }
  ul {
    list-style: disc;
    padding-left: 1rem;
    li {
      margin-bottom: 0.5rem;
    }
  }
}
</style>
