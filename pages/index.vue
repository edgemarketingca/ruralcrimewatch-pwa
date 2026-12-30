<script setup lang="ts">
import { Carousel, Navigation, Pagination, Slide } from 'vue3-carousel'
import 'vue3-carousel/carousel.css'

const { data: crime } = await useAsyncData('crime', async () =>
  (await queryCollection('content').where('path', 'LIKE', '/%-hub').order('stem', 'ASC').all())
    .map(page => ({ ...page, _path: page.path })))

const { news } = await useNews()

// Jamie artwork from the website's uploads, served through the app's cache.
const jamieImage = cmsImageUrl('https://www.ruralcrimewatch.ab.ca/application/files/1917/5614/6202/Meet_Jamie.png')
const image = useImageOptimizer()

function getThumbnail(item: Record<string, any> | undefined) {
  if (item) {
    const thumbnail: any = Object.values(item).find((value: any) => value.handle === 'thumbnail')
    if (thumbnail) {
      return thumbnail?.value?.data
    }
  }
}

// Slideshow: a visible pause button (moving content needs one for
// accessibility), and no autoplay while a keyboard user is inside it or for
// people who ask their device for reduced motion.
const playing = ref(true)
const focusInside = ref(false)
const autoplay = computed(() => (playing.value && !focusInside.value ? 8000 : 0))
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    playing.value = false
})
// Keyboard focus only: a mouse click on the play button also focuses it, and
// that must not stop the slideshow it just started.
function onCarouselFocusIn(event: FocusEvent) {
  focusInside.value = (event.target as HTMLElement).matches(':focus-visible')
}

// Only the current slide and its neighbours load their image; a slide keeps
// its image once loaded. Saves downloading every thumbnail on page load.
// The page opens with just the first slide's image (the largest thing on the
// page), so it doesn't share the connection; the neighbours follow once the
// page has finished loading.
const currentSlide = ref(0)
const loadedSlides = ref(new Set<number>([0]))
const neighboursReady = ref(false)
watchEffect(() => {
  const count = news.value?.length ?? 0
  if (!count)
    return
  const i = currentSlide.value
  loadedSlides.value.add(i)
  if (neighboursReady.value) {
    loadedSlides.value.add((i + 1) % count)
    loadedSlides.value.add((i - 1 + count) % count)
  }
})
onMounted(() => {
  const ready = () => setTimeout(() => (neighboursReady.value = true), 300)
  if (document.readyState === 'complete')
    ready()
  else
    window.addEventListener('load', ready, { once: true })
})
</script>

<template>
  <main class="">
    <!--
      Emergencies go to 911; the RCMP non-emergency line is for suspicious
      activity. Each question stays next to its call button when the bar wraps.
    -->
    <div class="top-4 flex flex-col sm:flex-row flex-wrap justify-center items-center gap-x-8 gap-y-2 bg-primary p-2 rounded-lg mb-6 text-black">
      <div class="flex flex-wrap justify-center items-center gap-x-4 gap-y-1">
        <strong>Emergency?</strong>
        <a href="tel:911" class="call-button emergency-911 flex items-center gap-2 px-3 py-1.5 rounded-md bg-black text-white font-bold whitespace-nowrap">
          <Icon class="w-5 h-5 shrink-0 text-primary" name="ph:siren-fill" />
          Call 911
        </a>
      </div>
      <div class="flex flex-wrap justify-center items-center gap-x-4 gap-y-1">
        <strong>Reporting Suspicious Activity?</strong>
        <a href="tel:310-7267" class="call-button report-310 flex items-center gap-2 px-3 py-1.5 rounded-md bg-black text-white font-bold whitespace-nowrap">
          <Icon class="w-5 h-5 shrink-0 text-primary" name="ph:phone-fill" />
          Call 310-RCMP (7267)
        </a>
      </div>
    </div>
  </main>
  <!--
      Desktop: the carousel is a 2x2 square; Crime Map and Local Support sit
      on its right, and the three hubs fill the row below.
      Tablet: carousel full width, tiles two per row.
      Phone: one column.
    -->
  <main class="home-grid grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-6 items-stretch text-white pb-10">
    <div
      class="home-carousel relative w-full md:col-span-2 lg:row-span-2 h-96 md:h-auto md:aspect-[16/10] lg:aspect-square"
      @focusin="onCarouselFocusIn"
      @focusout="focusInside = false"
    >
      <Carousel v-model="currentSlide" :autoplay="autoplay" :wrap-around="true" :pause-autoplay-on-hover="true" height="100%" class="w-full">
        <Slide v-for="(item, index) in news" :key="item.path" class="group w-full h-full rounded-lg relative">
          <!-- The card is inset 8px (mx-2) from the slide edge; text padding below
             is measured from the slide, so subtract 8px for the card edge. -->
          <NuxtLink :to="item.path" class="flex h-full w-full items-center justify-center">
            <div class="bg-neutral-800 absolute inset-0 -z-20 mx-2 rounded-lg" />
            <!-- overflow-hidden clips the image and gradient to the rounded corners -->
            <div class="absolute inset-0 pointer-events-none -z-10 mx-2 rounded-lg overflow-hidden group-hover:border border-primary">
              <!-- <img
            v-if="item.thumbnail"
            class="rounded-lg opacity-50 object-cover w-full h-full"
            :alt="item.name"
            :src="item.thumbnail"
          > -->
              <img
                v-if="loadedSlides.has(index) && getThumbnail(item.custom_attributes?.data)"
                class="rounded-lg opacity-50 object-cover w-full h-full"
                alt=""
                :src="image.src(cmsImageUrl(getThumbnail(item.custom_attributes.data)?.url), 828, 55)"
                :srcset="image.srcset(cmsImageUrl(getThumbnail(item.custom_attributes.data)?.url), [384, 640, 828], 55)"
                sizes="(min-width: 1024px) 50vw, 100vw"
                :fetchpriority="index === 0 ? 'high' : 'auto'"
                decoding="async"
              >
              <div class="absolute inset-0 w-full h-full to-bg-black-10 bg-gradient-to-t from-black/80 via-black/50" />
            </div>
            <!-- Same column on every slide: centred, at most 42rem wide, with fixed
             side padding (40px from the card edge on phones, 48px on larger
             screens, about 10px clear of the arrows) and room at the bottom
             for the date / Read More row. -->
            <div class="w-full max-w-2xl px-12 sm:px-14 pt-6 pb-16 flex flex-col gap-4">
              <h2 class="line-clamp-3 font-sans leading-[1.5] tracking-normal text-white antialiased font-bold drop-shadow-lg text-2xl">
                {{ item.name }}
              </h2>
              <p class="line-clamp-2 text-xs text-gray-200 drop-shadow-lg">
                {{ item.description }}
              </p>
              <p class="absolute left-8 bottom-6 text-xs flex items-center gap-1 justify-center">
                <Icon class="w-5 h-5" name="ph:calendar-blank-duotone" />
                {{ formatNewsDate(item.date_published) }}
              </p>
              <p class="absolute right-8 bottom-6 text-xs flex items-center gap-1 justify-right">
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
        <template #addons>
          <Navigation />
          <Pagination />
        </template>
      </Carousel>
      <!-- Sits at the right end of the pagination dots row -->
      <button
        type="button"
        class="carousel-toggle"
        :class="{ 'carousel-toggle--paused': !playing }"
        :aria-label="playing ? 'Pause slideshow' : 'Play slideshow'"
        :title="playing ? 'Pause slideshow' : 'Play slideshow'"
        @click="playing = !playing"
      >
        <Icon class="w-4 h-4" :name="playing ? 'ph:pause-fill' : 'ph:play-fill'" />
      </button>
    </div>
    <AppCard
      :item="{
        _path: '/map',
        title: 'RCMP Crime Map',
        description: 'Keep current with your region\'s recent thefts, mischief, and break-and-enter reports.',
        image: '/rcmp-banner.webp',
      }"
    />
    <AppCard
      :item="{
        _path: 'https://ab.211.ca/',
        title: `Get Local Support, You're Not Alone`,
        description: 'Alberta 211 | Free. Confidential. Live Answer 24/7',
        target: '_blank',
        image: '/help-banner.webp',
      }"
    />
    <!-- Ask Jamie and Find Your Chapter: a full-width row split 50/50
         (stacked on phones), above the hub tiles. These two rows are shorter
         than the carousel's (min 14rem; 15rem rows on desktop, see below). -->
    <div class="col-span-full grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Jamie's artwork is a square portrait, so it sits whole beside the
           text on Jamie's purple instead of being cropped as a background.
           (Above the text until the tile is wide enough, at 1280px.) -->
      <NuxtLink to="/jamie" class="jamie-tile group relative flex w-full h-full min-h-56 flex-col xl:flex-row items-center justify-center gap-3 xl:gap-6 overflow-hidden rounded-xl p-6 text-center xl:text-left hover:border border-primary">
        <img
          class="h-24 w-24 xl:h-40 xl:w-40 shrink-0 rounded-xl object-cover shadow-lg transition-transform duration-300 group-hover:scale-105"
          :src="image.src(jamieImage, 384)"
          alt=""
          width="384"
          height="384"
          loading="lazy"
          decoding="async"
        >
        <div class="max-w-xs">
          <h2 class="mb-2 block font-sans leading-[1.5] tracking-normal text-white antialiased font-bold drop-shadow-lg text-2xl">
            Ask Jamie
          </h2>
          <p class="text-xs text-gray-100 drop-shadow-lg">
            A friendly AI chat buddy for youth aged 11 to 17. Ask about bullying, online safety, mental health and more.
          </p>
        </div>
      </NuxtLink>
      <AppCard
        :item="{
          _path: '/find-your-chapter',
          title: 'Find Your Chapter',
          description: 'See the Rural Crime Watch chapters and zones across Alberta, with contact details for each chapter.',
          image: '/association-banner.webp',
        }"
        class="!min-h-56"
      />
    </div>
    <!-- Fraud, Safety and Youth Hub; on tablets the last one spans the full row -->
    <AppCard v-for="item of crime" :key="item._path" :item="item" class="!min-h-56 md:last:col-span-2 lg:last:col-span-1" />
  </main>
</template>

<style>
/* Ask Jamie tile: the same purple as the Ask Jamie page */
.jamie-tile {
  background: linear-gradient(135deg, #312e81 0%, #6d28d9 55%, #a855f7 100%);
}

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
   the pagination dots, which sit below the slides (0.19 overlays them on
   the slide by default, over the date and Read More row). */
.home-carousel .carousel {
  display: flex;
  flex-direction: column;
}
.home-carousel .carousel__viewport {
  flex: 1 1 auto;
  min-height: 0;
}
.home-carousel .carousel__pagination {
  position: static;
  transform: none;
  height: 40px;
  align-items: center;
  /* keep the dots clear of the pause button (on the right) */
  padding: 0 44px 0 8px;
  gap: 0;
}
@media (min-width: 640px) {
  .home-carousel .carousel__pagination {
    padding: 0 44px;
  }
}

/* Each dot looks the same (16 x 4) but has a 24 x 24 tap area, so dots are
   easy to tap and don't crowd each other (touch target guidelines). */
.home-carousel .carousel__pagination-button {
  box-sizing: content-box;
  width: 16px;
  height: 4px;
  padding: 10px 4px;
  background-clip: content-box;
}

/* Pause / Play button: a 32px circle centred in the 40px dots row,
   right-aligned with the slide card. Playing: outlined. Paused: solid yellow,
   so it stands out as the way to start the slideshow again. Hover fills it,
   with a shadow lift; a click presses it in. */
.home-carousel .carousel-toggle {
  position: absolute;
  /* above the carousel (z-index 1), whose dots row covers this spot */
  z-index: 2;
  right: 8px;
  bottom: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #a3a3a3;
  border-radius: 9999px;
  color: #262626;
  background-color: #fff;
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.1s;
}
.home-carousel .carousel-toggle:hover {
  border-color: #facc15;
  background-color: #facc15;
  color: #000;
  box-shadow: 0 2px 6px rgb(0 0 0 / 0.25);
}
.home-carousel .carousel-toggle:active {
  transform: scale(0.95);
}
.home-carousel .carousel-toggle:focus-visible {
  outline: 2px solid #facc15;
  outline-offset: 2px;
}
.dark .home-carousel .carousel-toggle {
  border-color: #737373;
  color: #fff;
  background-color: #262626;
}
.dark .home-carousel .carousel-toggle:hover {
  border-color: #facc15;
  background-color: #facc15;
  color: #000;
}

/* Paused */
.home-carousel .carousel-toggle--paused,
.dark .home-carousel .carousel-toggle--paused {
  border-color: #facc15;
  background-color: #facc15;
  color: #000;
}
.home-carousel .carousel-toggle--paused:hover,
.dark .home-carousel .carousel-toggle--paused:hover {
  border-color: #facc15;
  background-color: #000;
  color: #facc15;
}

/* Emergency bar call buttons: clear hover so they read as tappable.
   911 turns red; the RCMP line turns dark grey. */
.call-button {
  text-decoration: none;
  transition: background-color 0.15s, color 0.15s;
}
.emergency-911:hover {
  background-color: #b91c1c;
}
.report-310:hover {
  background-color: #3e3e3e;
}

/* Carousel colours (vue3-carousel 0.19 CSS variables). */
.home-carousel {
  --vc-nav-color: #fff;
  --vc-nav-color-hover: #facc15;
  --vc-pgn-active-color: #facc15;
  --vc-pgn-background-color: #ccc;
}
.dark .home-carousel {
  --vc-pgn-background-color: #777;
}

/* Arrows sit inside the slide card (which is inset 8px from the slide edge):
   on its edge on phones, 8px in on larger screens, clear of the text. */
.home-carousel .carousel__prev {
  left: 8px;
}
.home-carousel .carousel__next {
  right: 8px;
}
@media (min-width: 640px) {
  .home-carousel .carousel__prev {
    left: 16px;
  }
  .home-carousel .carousel__next {
    right: 16px;
  }
}
.home-carousel .carousel__pagination-button:not(.carousel__pagination-button--active):hover {
  background-color: #222;
}
.dark .home-carousel .carousel__pagination-button:not(.carousel__pagination-button--active):hover {
  background-color: #e5e7eb;
}

/* Desktop: the first two rows (carousel beside Crime Map and Local Support)
   are 300-400px tall. The carousel is square where that fits and otherwise
   fills its two rows, so it never overflows into the next row or leaves a gap
   below it. The rows after that (Jamie and chapter tiles, then the hubs) are
   a shorter 15rem. */
@media (min-width: 1024px) {
  .home-grid {
    grid-template-rows: repeat(2, minmax(300px, 400px));
    grid-auto-rows: 15rem;
  }
  .home-carousel {
    min-height: 100%;
    max-height: 100%;
  }
}
</style>
