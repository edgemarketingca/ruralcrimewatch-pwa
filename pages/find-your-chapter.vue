<script setup lang="ts">
// The APRCWA chapter map: chapter locations, the five APRCWA zones and RCMP
// K Division detachment boundaries. It is the same ArcGIS Online map the
// website shows (ruralcrimewatch.ab.ca/resources/aprcwarcmp-map), so edits
// made to the map in ArcGIS appear here without an app update.
const MAP_ID = '2105fb6c9ea44c9fb594f83b4a8cd88c'
const mapUrl = `https://www.arcgis.com/apps/Embed/index.html?webmap=${MAP_ID}`
  + '&center=-114.7157,54.888&level=6&legend=true&zoom=true&home=true&search=true&scale=true'

useSeoMeta({
  title: 'Find Your Chapter | Alberta Rural Crime Watch',
  ogTitle: 'Find Your Chapter | Alberta Rural Crime Watch',
  description: 'Map of Alberta Provincial Rural Crime Watch Association chapters and zones, with RCMP K Division detachment boundaries.',
  ogDescription: 'Map of Alberta Provincial Rural Crime Watch Association chapters and zones, with RCMP K Division detachment boundaries.',
})
</script>

<template>
  <!-- Same sizing as the RCMP Crime Map (components/app/Map.vue): fills the
       window below the page padding, never shorter than 480px. -->
  <iframe
    class="block w-full min-h-[480px] h-[calc(100dvh-11rem)] sm:h-[calc(100dvh-4rem)] rounded-lg border border-gray-300 dark:border-gray-600"
    title="Find Your Chapter: map of APRCWA chapters"
    allow="geolocation"
    :src="mapUrl"
  />
</template>
