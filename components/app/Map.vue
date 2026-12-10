<!--
  Fills the visible window below the page padding (desktop: 2rem top and
  bottom; phones: also the fixed top header and bottom bar), never shorter
  than 480px. dvh tracks mobile browser toolbars as they show and hide.
-->
<template>
  <iframe
    class="block w-full min-h-[480px] h-[calc(100dvh-11rem)] sm:h-[calc(100dvh-4rem)] rounded-lg border border-gray-300 dark:border-gray-600"
    title="RCMP Crime Map"
    allow="geolocation"
    src="https://rcmp-k-div.maps.arcgis.com/apps/webappviewer/index.html?id=f648d78dbfb143d0b3bdf47d8eb2bbee"
  />
</template>
