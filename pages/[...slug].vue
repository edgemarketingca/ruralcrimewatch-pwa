<script setup lang="ts">
// Loads the markdown page for this URL directly. (Document-driven mode used
// to do this for every route, which fired a content lookup for every link on
// the page and logged 404s for the ones without a markdown file.)
const route = useRoute()
const { data: page } = await useAsyncData(`content:${route.path}`, () =>
  queryCollection('content').path(route.path.replace(/\/+$/, '') || '/').first())

if (!page.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const toc = computed(() => page.value?.body?.toc ?? { links: [] })

// Hub resource lists (Fraud, Safety, Youth) show as cards; see cms-content.scss.
const isHub = computed(() => route.path.startsWith('/crime/'))

// Mobile "On this page": close the menu once a section is picked.
const mobileToc = ref<HTMLDetailsElement>()
function closeMobileToc() {
  if (mobileToc.value)
    mobileToc.value.open = false
}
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
      <div :key="page.id" :class="toc.links.length ? 'lg:col-span-10 col-span-12' : 'col-span-12'">
        <img class="w-full h-[30rem] object-cover rounded-lg mb-4 border border-neutral-400/20" :src="page.image" :alt="page.title">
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
      <nav v-if="toc.links.length" class="col-span-2 rounded-lg p-4 bg-white dark:bg-neutral-800 hidden lg:block">
        <div class="sticky top-24">
          <ul class="toc list-none">
            <li v-for="item in toc.links" :key="item.id">
              <h2 class="block bg-gray-200 !text-black router-link-exact-active flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-yellow-400 dark:hover:bg-yellow-400 hover:text-black dark:hover:text-black transition">
                <NuxtLink :to="`#${item.id}`">
                  {{ item.text }}
                </NuxtLink>
                <ul class="opacity-80 list-disc ml-3 my-2">
                  <li v-for="child of item.children" :key="child.id">
                    <h3 class="">
                      <NuxtLink :to="`#${child.id}`">
                        {{ child.text }}
                      </NuxtLink>
                    </h3>
                  </li>
                </ul>
              </h2>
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
  // cover the table of contents beside it.
  .toc {
    h2, h3 {
      margin-bottom: 0;
      font-size: 14px;
    }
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
  nav ul {
    list-style: none;
    padding-left: 0;
    nav li {
      margin-bottom: 0.5rem;
    }
  }
}
</style>
