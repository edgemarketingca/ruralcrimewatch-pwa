<script setup lang="ts">
// The APRCWA chapter map: chapter locations, the five APRCWA zones and RCMP
// detachment boundaries. It is
// the same ArcGIS Online map the website shows
// (ruralcrimewatch.ab.ca/resources/aprcwarcmp-map), drawn with the same Esri
// component, so edits made to the map in ArcGIS appear here without an app
// update and chapters open their pop-up (name, email, website) when clicked.
//
// <arcgis-embedded-map> is a web component loaded from Esri (nuxt.config.ts
// tells Vue that arcgis-* tags are not Vue components). The older
// arcgis.com/apps/Embed iframe was tried first: it drew the map but chapter
// markers could not be selected.
//
// The legend button lists the chapter icon and the RCMP detachment outline.
// (The zones are KML layers, which the legend can't describe.)
const MAP_ID = '2105fb6c9ea44c9fb594f83b4a8cd88c'

useHead({
  script: [{
    key: 'arcgis-embeddable-components',
    type: 'module',
    src: 'https://js.arcgis.com/embeddable-components/4.33/arcgis-embeddable-components.esm.js',
  }],
})

useSeoMeta({
  title: 'Find Your Chapter | Alberta Rural Crime Watch',
  ogTitle: 'Find Your Chapter | Alberta Rural Crime Watch',
  description: 'Map of Alberta Provincial Rural Crime Watch Association chapters and zones. Select a chapter for its contact details.',
  ogDescription: 'Map of Alberta Provincial Rural Crime Watch Association chapters and zones. Select a chapter for its contact details.',
})

// Match the app's light or dark theme; the map is rebuilt when it changes.
const colorMode = useColorMode()
const theme = computed(() => colorMode.value === 'dark' ? 'dark' : 'light')
</script>

<template>
  <!-- Same sizing as the RCMP Crime Map (components/app/Map.vue): fills the
       window below the page padding, never shorter than 480px. -->
  <div class="chapter-map min-h-[480px] h-[calc(100dvh-11rem)] sm:h-[calc(100dvh-4rem)] overflow-hidden rounded-lg border border-gray-300 dark:border-gray-600 bg-neutral-200 dark:bg-neutral-800">
    <ClientOnly>
      <arcgis-embedded-map
        :key="theme"
        :item-id="MAP_ID"
        :theme="theme"
        center="-114.7157,54.888"
        scale="9244649"
        legend-enabled
        scroll-enabled
        style="display: block; width: 100%; height: 100%;"
      />
      <template #fallback>
        <p class="p-6 text-black dark:text-white">
          Loading the chapter map…
        </p>
      </template>
    </ClientOnly>
  </div>
</template>
