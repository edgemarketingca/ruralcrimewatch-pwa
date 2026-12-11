<script setup lang="ts">
// Loads the markdown page for this URL directly. (Document-driven mode used
// to do this for every route, which fired a content lookup for every link on
// the page and logged 404s for the ones without a markdown file.)
const route = useRoute()
const { data: page } = await useAsyncData(`content:${route.path}`, () =>
  queryCollection('content').path(route.path.replace(/\/+$/, '') || '/').first())

if (!page.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const image = useImageOptimizer()

const toc = computed(() => page.value?.body?.toc ?? { links: [] })

// Hub resource lists (Fraud, Safety, Youth) show as cards; see cms-content.scss.
const isHub = computed(() => /^\/(?:fraud|safety|youth)-hub$/.test(route.path.replace(/\/+$/, '')))

// Mobile "On this page": close the menu once a section is picked.
const mobileToc = ref<HTMLDetailsElement>()
function closeMobileToc() {
  if (mobileToc.value)
    mobileToc.value.open = false
}

// Desktop contents: highlight the last section heading that has scrolled up
// past the sticky title bar (about 120px from the top). The last sections may
// be too short to ever get there, so at the bottom of the page the last one
// is highlighted, and a clicked item stays highlighted until the reader
// scrolls by hand.
const activeId = ref<string>()
const tocIds = computed(() => toc.value.links.flatMap((link: any) => [link.id, ...(link.children ?? []).map((child: any) => child.id)]))
let pickedId: string | undefined
function updateActiveSection() {
  if (pickedId) {
    activeId.value = pickedId
    return
  }
  const ids = tocIds.value
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
  if (atBottom && ids.length) {
    activeId.value = ids[ids.length - 1]
    return
  }
  let current: string | undefined
  for (const id of ids) {
    const heading = document.getElementById(id)
    if (heading && heading.getBoundingClientRect().top <= 120)
      current = id
  }
  activeId.value = current
}
function pickSection(id: string) {
  pickedId = id
  activeId.value = id
}
function releasePick() {
  if (!pickedId)
    return
  pickedId = undefined
  updateActiveSection()
}
let frame = 0
function onScroll() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(updateActiveSection)
}
const manualScrollEvents = ['wheel', 'touchmove', 'keydown'] as const
onMounted(() => {
  updateActiveSection()
  window.addEventListener('scroll', onScroll, { passive: true })
  for (const name of manualScrollEvents)
    window.addEventListener(name, releasePick, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  for (const name of manualScrollEvents)
    window.removeEventListener(name, releasePick)
})
</script>

<template>
  <main v-if="page" class="content-page text-black dark:text-white">
    <!-- z-40: page content (resource cards) scrolls behind the title bar -->
    <div class="sticky top-4 z-40 flex justify-between items-center bg-primary p-2 rounded-lg mb-6">
      <NuxtLink title="Home" class="p-2" to="/">
        <Icon class="w-5 h-5 text-black" name="ph:arrow-left" />
      </NuxtLink>
      <div>
        <span class="font-bold text-xl text-black">
          {{ page.title }}
        </span>
      </div>
      <div />
    </div>
    <section class="grid grid-cols-12 gap-6">
      <div :key="page.id" :class="toc.links.length ? 'col-span-12 lg:col-span-9' : 'col-span-12'">
        <img class="w-full h-[30rem] object-cover rounded-lg mb-4 border border-neutral-400/20" :src="image.src(page.image, 1080)" :srcset="image.srcset(page.image, [640, 828, 1080, 1600])" sizes="(min-width: 1024px) 75vw, 100vw" :alt="page.title" fetchpriority="high">
        <!-- Below 1024px the side contents list is hidden, so offer it as a menu -->
        <details v-if="toc.links.length" ref="mobileToc" class="mobile-toc lg:hidden mb-4 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700">
          <summary class="flex items-center justify-between gap-2 p-4 font-bold cursor-pointer select-none">
            <span class="flex items-center gap-2">
              <Icon class="w-5 h-5" name="ph:list-bullets-bold" />
              On this page
            </span>
            <Icon class="mobile-toc__chevron w-5 h-5" name="ph:caret-down-bold" />
          </summary>
          <ul class="px-2 pb-2">
            <li v-for="item in toc.links" :key="item.id">
              <NuxtLink :to="`#${item.id}`" class="block rounded-md px-3 py-2.5 hover:bg-primary hover:text-black transition" @click="closeMobileToc">
                {{ item.text }}
              </NuxtLink>
            </li>
          </ul>
        </details>
        <!-- Same content styles as news articles (assets/css/cms-content.scss) -->
        <ContentRenderer :value="page" class="cms-content cms-content--markdown" :class="{ 'cms-content--resources': isHub }" />
      </div>
      <!-- Desktop contents: sticks below the title bar; the section being read is highlighted -->
      <nav v-if="toc.links.length" aria-label="On this page" class="hub-toc hidden lg:block lg:col-span-3">
        <div class="hub-toc__panel">
          <p class="hub-toc__title">
            <Icon class="w-4 h-4" name="ph:list-bullets-bold" />
            On this page
          </p>
          <ul class="hub-toc__list">
            <li v-for="item in toc.links" :key="item.id">
              <NuxtLink
                :to="`#${item.id}`"
                class="hub-toc__link"
                :class="{ 'is-active': activeId === item.id }"
                :aria-current="activeId === item.id ? 'location' : undefined"
                @click="pickSection(item.id)"
              >
                {{ item.text }}
              </NuxtLink>
              <ul v-if="item.children?.length" class="hub-toc__sublist">
                <li v-for="child of item.children" :key="child.id">
                  <NuxtLink
                    :to="`#${child.id}`"
                    class="hub-toc__link hub-toc__link--sub"
                    :class="{ 'is-active': activeId === child.id }"
                    @click="pickSection(child.id)"
                  >
                    {{ child.text }}
                  </NuxtLink>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </nav>
    </section>
  </main>
</template>

<style lang="scss">
.content-page {
  // Hub content (headings, text, lists, dividers) is styled by
  // assets/css/cms-content.scss, shared with news articles. These rules only
  // cover the tables of contents.

  // Desktop sidebar
  .hub-toc__panel {
    position: sticky;
    top: 6rem;
    padding: 1rem 0.75rem 0.75rem;
    border: 1px solid #d4d4d4;
    border-radius: 0.75rem;
    background: #fff;
  }
  .hub-toc__title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0 0.5rem 0.75rem;
    padding: 0 0 0.75rem;
    border-bottom: 1px solid #e5e5e5;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    opacity: 0.7;
  }
  .hub-toc__list,
  .hub-toc__sublist {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .hub-toc__sublist {
    margin: 0.25rem 0 0.25rem 0.75rem;
  }
  .hub-toc__link {
    display: block;
    padding: 0.625rem 0.75rem;
    border-left: 3px solid transparent;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.3;
    text-decoration: none;
    transition: background-color 0.15s, color 0.15s, border-color 0.15s;

    &:hover {
      background: #facc15;
      color: #000;
    }
    &:focus-visible {
      outline: 2px solid #facc15;
      outline-offset: 2px;
    }
    &.is-active {
      border-left-color: #facc15;
      background: #fef9c3;
      color: #000;
    }
    &.is-active:hover {
      background: #facc15;
    }
  }
  .hub-toc__link--sub {
    padding-top: 0.4rem;
    padding-bottom: 0.4rem;
    font-weight: 500;
    font-size: 0.8125rem;
  }

  .mobile-toc {
    summary::-webkit-details-marker {
      display: none;
    }
    summary {
      list-style: none;
    }
    .mobile-toc__chevron {
      transition: transform 0.2s;
    }
    &[open] .mobile-toc__chevron {
      transform: rotate(180deg);
    }
    summary:hover {
      color: #a16207;
    }
    ul {
      list-style: none;
      margin: 0;
    }
  }
  .dark & .mobile-toc summary:hover {
    color: #facc15;
  }
  .dark & {
    .hub-toc__panel {
      border-color: rgb(64 64 64);
      background: rgb(38 38 38);
    }
    .hub-toc__title {
      border-bottom-color: rgb(64 64 64);
    }
    .hub-toc__link.is-active {
      background: rgb(66 56 14);
      color: #fff;
    }
    .hub-toc__link:hover,
    .hub-toc__link.is-active:hover {
      background: #facc15;
      color: #000;
    }
  }
}
</style>
