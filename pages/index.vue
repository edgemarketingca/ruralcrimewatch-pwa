<script setup lang="ts">
import { Carousel, Navigation, Pagination, Slide } from 'vue3-carousel'
import 'vue3-carousel/dist/carousel.css'

const { data: crime } = await useAsyncData('crime', async () =>
  (await queryCollection('content').where('path', 'LIKE', '/crime/%').order('stem', 'ASC').all())
    .map(page => ({ ...page, _path: page.path })))

const { news, pending } = await useNews()

// vue3-carousel 0.3 only re-measures its slides on window resize, so
// collapsing the sidebar (which narrows the content area without resizing
// the window) left the slides misaligned. Re-measure whenever the
// carousel's own box changes size.
const carousel = ref<InstanceType<typeof Carousel> | null>(null)
const carouselBox = ref<HTMLElement | null>(null)
useResizeObserver(carouselBox, () => {
  requestAnimationFrame(() => carousel.value?.updateSlideWidth())
})

function getThumbnail(item: {} | undefined) {
  if (item) {
    const thumbnail: any = Object.values(item).find((value: any) => value.handle === 'thumbnail')
    if (thumbnail) {
      return thumbnail?.value?.data
    }
  }
}
</script>

<template>

    <main class="">  
    <div class="top-4 flex justify-center items-center bg-primary p-2 rounded-lg mb-6">
      <NuxtLink title="Report Suspicous Activity" class="p-2" to="tel:310-7267">
         <span class="font-bold text-l justify-center items-center text-black">Report suspicious activity in Alberta :: Call 310-RCMP (7267)</span>
      </NuxtLink>
    </div>
    </main>
    <!--
      Desktop: the carousel is a 2x2 square; Crime Map and Local Support sit
      on its right, and the three hubs fill the row below.
      Tablet: carousel full width, tiles two per row.
      Phone: one column.
    -->
    <main class="home-grid grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-6 items-stretch text-white pb-10">
    <div ref="carouselBox" class="home-carousel w-full md:col-span-2 lg:row-span-2 h-96 md:h-auto md:aspect-[16/10] lg:aspect-square">
    <Carousel ref="carousel" :autoplay="8000" :wrapAround="true" :pauseAutoplayOnHover="true" class="w-full h-full">
      <Slide v-for="item in news" :key="item.path" class="group w-full h-full rounded-lg relative">
        <NuxtLink :to="item.path">
          <div class="bg-neutral-800 absolute inset-0 -z-20 mx-2 rounded-lg" />
          <div class="absolute inset-0 pointer-events-none -z-10 mx-2 rounded-lg group-hover:border border-primary">
          <!-- <img
            v-if="item.thumbnail"
            class="rounded-lg opacity-50 object-cover w-full h-full"
            :alt="item.name"
            :src="item.thumbnail"
          > -->
          <img
            v-if="getThumbnail(item.custom_attributes?.data)"
            class="rounded-lg opacity-50 object-cover w-full h-full"
            :alt="item.name"
            :src="getThumbnail(item.custom_attributes.data)?.url"
          >
          <div class="absolute inset-0 w-full h-full to-bg-black-10 bg-gradient-to-t from-black/80 via-black/50" />
        </div>
        <div class="p-8 flex flex-col gap-4">
          <h2 class="mb-2 block font-sans leading-[1.5] tracking-normal text-white antialiased font-bold drop-shadow-lg text-2xl">
              {{ item.name }}
          </h2>
          <p class="line-clamp-2 text-xs text-gray-200 drop-shadow-lg">
            {{ item.description }}
          </p>
          <p class="absolute left-4 bottom-4 text-xs flex items-center gap-1 justify-center">
            <Icon class="w-5 h-5" name="ph:calendar-blank-duotone" />
            {{ formatNewsDate(item.date_added) }}
          </p>
          <p class="absolute right-4 bottom-4 text-xs flex items-center gap-1 justify-right">
            <!-- Not a link: the whole slide already links to the article, and
                 a link inside a link is invalid HTML that broke hydration. -->
            <span class="flex items-center gap-1">
              Read More <Icon class="w-5 h-5" name="mdi:chevron-double-right" />
            </span>
          </p>
          <!--
          <NuxtLink
            class="absolute right-1/2 bottom-4  -translate-x-1/2 bg-primary p-2 rounded-lg opacity-80 group-hover:opacity-100 transition-all !text-black"
            :to="item.path">
            Read more
          </NuxtLink>
          -->
        </div>
      </NuxtLink>
      </Slide>
      <!-- vue3-carousel 0.3 renders these differently on the server and
           client, which caused a hydration mismatch; render them client-side. -->
      <template #addons>
        <ClientOnly>
          <Navigation />
          <Pagination />
        </ClientOnly>
      </template>
    </Carousel>
    </div>
    <AppCard :item="{
      _path: '/map',
      title: 'RCMP Crime Map',
      description: 'Keep current with your region\'s recent thefts, mischief, and break-and-enter reports.',
      image: '/rcmp-banner.webp'
    }" />
    <AppCard :item="{
      _path: 'https://ab.211.ca/',
      title: `Get Local Support, You're Not Alone`,
      description: 'Alberta 211 | Free. Confidential. Live Answer 24/7',
      target: '_blank',
      image: '/help-banner.webp'
    }" />
    <!-- Fraud, Safety and Youth Hub; on tablets the last one spans the full row -->
    <AppCard v-for="item of crime" :key="item._path" :item="item" class="md:last:col-span-2 lg:last:col-span-1" />
  </main>
</template>

<style>
/* .carousel__item {
  min-height: 200px;
  width: 100%;
  background-color: var(--vc-clr-primary);
  color: var(--vc-clr-white);
  font-size: 20px;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.carousel__slide {
  padding: 10px;
}

.carousel__prev,
.carousel__next {
  box-sizing: content-box;
  border: 5px solid white;
} */

.carousel__viewport {
  @apply rounded-lg;
}

/* Let the carousel fill its grid cell: slides take the height left after
   the pagination dots. */
.home-carousel .carousel {
  display: flex;
  flex-direction: column;
}
.home-carousel .carousel__viewport {
  flex: 1 1 auto;
  min-height: 0;
}
.home-carousel .carousel__track {
  height: 100%;
}

/* Desktop: rows are 300-400px tall. The carousel is square where that fits
   and otherwise fills its two rows, so it never overflows into the hub row
   or leaves a gap below it. */
@media (min-width: 1024px) {
  .home-grid {
    grid-auto-rows: minmax(300px, 400px);
  }
  .home-carousel {
    min-height: 100%;
    max-height: 100%;
  }
}
.carousel__icon { 
  fill: #fff; 
}
.dark .carousel__pagination-button:after { 
  background-color: #777;
}
.dark .carousel__pagination-button--active:after, 
.carousel__pagination-button--active:after {
  background-color: #facc15;
}
.dark .carousel__pagination-button:hover:after {
  background-color: #e5e7eb;
}
.carousel__pagination-button:hover:after {
  background-color: #222;
}
</style>
