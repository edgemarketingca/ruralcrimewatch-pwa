<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import 'leaflet/dist/leaflet.js'
import 'leaflet/dist/leaflet.css'
import 'leaflet-draw'
import markerIconUrl from 'leaflet/dist/images/marker-icon.png'
import geolocation from '../services/plugins/geolocation'
import DetachmentCoords from '../data/rcmpDetachmentCoords'
import Detachments from '../data/detachments'

// import L from "leaflet";

declare const cordova: any
declare const L: any

// Public Mapbox token (pk.*), set with NUXT_PUBLIC_MAPBOX_TOKEN. Public tokens
// are meant to be visible in the browser; restrict it to the site's URL in
// the Mapbox account settings.
const mapboxAccessToken = useRuntimeConfig().public.mapboxToken as string
if (!mapboxAccessToken)
  console.warn('Boundary map: NUXT_PUBLIC_MAPBOX_TOKEN is not set, so map tiles won\'t load.')
let map = null as any
const detachmentCoords = DetachmentCoords.detachments as any
const detachmentData = Detachments.data || []
const info = L.control()
let geojson = {} as any
const detail = ref('summary')
const selected = ref<any>(null)
let marker = {} as any
let userLocationMarker = {}
let zoom = 0
const icons = {
  default: {},
  building: {},
} as any
let _div = null as any
const mapContainer = ref(null)
// Leaflet only measures its container on creation; re-measure when the box
// changes size (e.g. sidebar collapse, window resize) so no grey gaps show.
useResizeObserver(mapContainer, () => map?.invalidateSize())
const districtColors = {
  wad: '#b2d9e8',
  cad: '#ffcc67',
  sad: '#fefec8',
  ead: '#8aca69',
  other: 'transparent',
}

const address1 = computed(() => {
  if (!selected.value || !selected.value.Address)
    return 'NA'

  return selected.value.Address
})
const address2 = computed(() => {
  const detach = selected.value
  if (!detach || !(detach.City && detach.Prov && detach.Postal))
    return 'NA'

  return `${detach.City}, ${detach.Prov}, ${detach.Postal}`
})
const mailingAddress1 = computed(() => {
  if (!selected.value || !selected.value.Mailing_Ad)
    return 'NA'

  // Get index of first comma
  const comma = selected.value.Mailing_Ad.indexOf(',')
  return selected.value.Mailing_Ad.substring(0, comma)
})
const mailingAddress2 = computed(() => {
  if (!selected.value || !selected.value.Mailing_Ad)
    return 'NA'

  // Get index of first comma
  const comma = selected.value.Mailing_Ad.indexOf(',')
  const subString = selected.value.Mailing_Ad.substring(comma + 1)
  return subString.trim()
})

function getColor(name: string) {
  const district = detachmentData.find(
    x => x.Detachment.includes(name),
  )?.District
  // let district = this.detachmentData.find(function(x, index) {
  //   return x.Detachment.indexOf(name) !== -1;
  // }).District;

  return district === 'WAD'
    ? districtColors.wad
    : district === 'CAD'
      ? districtColors.cad
      : district === 'SAD'
        ? districtColors.sad
        : district === 'EAD'
          ? districtColors.ead
          : districtColors.other
}
function getStyle(feature: any) {
  const bgcolor = getColor(feature.properties.name)
  // fillColor: 'repeating-linear-gradient(135deg, gray 0px, gray 5px, transparent 5px, transparent 10px, gray 10px)',
  const styles = {
    fillColor: bgcolor,
    weight: 2,
    opacity: 1,
    color: 'white',
    dashArray: '3',
    fillOpacity: 0.5,
  }
  if (bgcolor === 'transparent') {
    styles.fillColor = 'url(#diagonal-stripe)'
    styles.fillOpacity = 0.2
  }
  return styles
}
function highlightFeature(e: any) {
  const layer = e.target

  layer.setStyle({
    weight: 4,
    color: '#666',
    dashArray: '',
    fillOpacity: 0.7,
  })

  if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
    layer.bringToFront()
  }
}
function resetHighlight(e: any) {
  geojson.resetStyle(e.target)
}
function zoomToFeature(e: any, location: any) {
  let layer = {} as any
  if (!location) {
    layer = e.target
    map.fitBounds(e.target.getBounds())
  }
  else {
    layer = location
    if (typeof layer.getBounds === 'function') {
      map.fitBounds(layer.getBounds())
    }
  }
  if (!layer || !layer.feature || !layer.feature.properties) {
    return
  }
  selected.value = detachmentData.find(
    x => x.Detachment.includes(layer.feature.properties.name),
  )
  marker.setLatLng([selected.value.Lat, selected.value.Long])

  const ele = document.getElementById('more-info')
  if (ele) {
    if (selected.value.District === 'other') {
      ele.style.visibility = 'hidden'
    }
    else {
      ele.style.visibility = 'visible'
    }
  }
}
function onEachFeature(feature: any, layer: any) {
  const area = L.GeometryUtil.geodesicArea(layer.getLatLngs()[0])
  const area_mapped = map_range(area, 40000000, 51000000000, 1, 10)
  let labelSize = '' as any
  if (area_mapped < 1.2) {
    labelSize = 1
  }
  else if (area_mapped < 2.5) {
    labelSize = 2
  }
  else if (area_mapped < 3) {
    labelSize = 3
  }
  else if (area_mapped < 3.5) {
    labelSize = 4
  }
  else if (area_mapped < 5.5) {
    labelSize = 5
  }
  else {
    labelSize = 6
  }
  let className = `layer-title size-${labelSize}`
  if (layer.feature.properties.name === 'Stettler') {
    className = 'layer-title size-3 stettler'
  }
  else if (layer.feature.properties.name === 'Pincher Creek') {
    className = 'layer-title size-3 pinchercreek'
  }
  else if (layer.feature.properties.name === 'Cardston') {
    className = 'layer-title size-3 cardston'
  }
  else if (layer.feature.properties.name === 'Leduc') {
    className = 'layer-title size-3 leduc'
  }
  else if (layer.feature.properties.name === 'Slave Lake Municipal') {
    className = 'layer-title size-3 slavelakemunicipal'
  }
  else if (layer.feature.properties.name === 'Lakeshore Regional') {
    className = 'layer-title size-3 lakeshoreregional'
  }
  layer
    .bindTooltip(layer.feature.properties.name, {
      className,
      permanent: true,
      direction: 'center',
    })
    .addTo(map)

  layer.on({
    mouseover: highlightFeature,
    mouseout: resetHighlight,
    click: zoomToFeature,
  })
}
function onMore() {
  detail.value = detail.value === 'summary' ? 'full' : 'summary'
}
function onClear() {
  selected.value = null
  localStorage.removeItem('jurisdiction')
  setTimeout(() => {
    // Leave enough time for animation to run
    detail.value = 'summary'
  }, 300)
}
function getLayer(location: string) {
  let foundLayer = {}
  map.eachLayer((layer: any) => {
    if (
      layer
      && layer.feature
      && layer.feature.properties
      && layer.feature.properties.name
    ) {
      if (layer.feature.properties.name === location) {
        foundLayer = layer
      }
    }
  })
  return foundLayer
}
function map_range(value: number, low1: number, high1: number, low2: number, high2: number) {
  return low2 + ((high2 - low2) * (value - low1)) / (high1 - low1)
}
function add() {
  _div = L.DomUtil.create('div', 'info')
  _div.innerHTML = `<h4>"K" Division RCMP</h4>
          <div id="rcmp-crest"></div>
          <div id="legend">
            <div id="wad" style="background-color: ${districtColors.wad}"></div><span>WAD</span>
            <div id="cad" style="background-color: ${districtColors.cad}"></div><span>CAD</span>
            <div id="sad" style="background-color: ${districtColors.sad}"></div><span>SAD</span>
            <div id="ead" style="background-color: ${districtColors.ead}"></div><span>EAD</span>
            <div id="other" class="other-district"></div><span>Other</span>
          </div>
          `
  // this.update();
  return _div
}

const loadingState = reactive({
  visible: false,
  message: 'Loading...',
})

function hideLoading() {
  loadingState.visible = false
}

function showLoading(message: string = 'Loading...') {
  loadingState.visible = true
  loadingState.message = message
}

// --- Visitor location (opt-in) ---------------------------------------------
const canLocate = ref(false)
const locationError = ref('')

async function showNearestDetachment(lat: number, long: number) {
  try {
    showLoading('Finding nearest detachment')
    const nearest = await Detachments.findNearest({ lat, long })
    if (nearest != null) {
      selected.value = nearest
      zoomToFeature(false, getLayer(selected.value.Detachment))
      if (typeof (userLocationMarker as any).remove === 'function')
        (userLocationMarker as any).remove()
      userLocationMarker = L.marker([lat, long], { icon: icons.default }).addTo(map)
    }
  }
  finally {
    hideLoading()
  }
}

function onLocationError(error: any) {
  hideLoading()
  // 1 = PERMISSION_DENIED in the Geolocation API
  locationError.value
    = error?.code === 1
      ? 'Location access is turned off for this site. You can allow it in your browser settings, or tap your area on the map.'
      : 'We couldn\'t find your location. Tap your area on the map instead.'
  console.warn('Location error:', error)
}

function locateUser() {
  locationError.value = ''
  showLoading('Retrieving your location')
  if (typeof cordova !== 'undefined') {
    geolocation
      .getLocation()
      .then((result: any) => showNearestDetachment(result.latitude, result.longitude))
      .catch(onLocationError)
  }
  else {
    navigator.geolocation.getCurrentPosition(
      position => showNearestDetachment(position.coords.latitude, position.coords.longitude),
      onLocationError,
      { enableHighAccuracy: false, timeout: 30000 },
    )
  }
}

onMounted(async () => {
  await nextTick()
  info.onAdd = add

  info.update = function () {
    this._div.innerHTML = ''
  }

  map = L.map('map').setView([55, -113], 6)
  L.tileLayer(
    `https://api.mapbox.com/styles/v1/{id}/tiles/{z}/{x}/{y}?access_token=${
      mapboxAccessToken}`,
    {
      id: 'mapbox/streets-v11',
      attribution: '',
      tileSize: 512,
      zoomOffset: -1,
      maxZoom: 12,
      minZoom: 5,
    },
  ).addTo(map)

  map.on('zoomend', () => {
    zoom = map.getZoom()
    if (zoom < 7) {
      marker.setLatLng([1, -1])
    }
    // set zoom body class
    const bodyClasses = document.body.classList
    for (let i = 0; i < bodyClasses.length; i++) {
      if (bodyClasses[i].includes('zoom')) {
        document.body.classList.remove(bodyClasses[i])
      }
    }
    document.body.classList.add(`zoom${zoom}`)
  })

  info.addTo(map)

  geojson = L.geoJson(detachmentCoords, {
    style: getStyle,
    onEachFeature,
  }).addTo(map)

  icons.default = L.icon({
    iconUrl: markerIconUrl,
    iconSize: [25, 41],
    iconAnchor: [2, 2],
    popupAnchor: [0, -2],
  })

  icons.building = L.divIcon({
    className: 'location-icon',
    html: '<div style=\'background-color:#4838cc;\' class=\'marker-pin\'></div><i class=\'fa fa-building awesome\'>',
    iconSize: [30, 42],
    iconAnchor: [15, 42],
  })

  // Location is opt-in: visitors tap "Find my nearest detachment". If they
  // already granted this site location access before, look it up right away
  // (no prompt is shown in that case).
  canLocate.value = typeof cordova !== 'undefined' || !!navigator.geolocation
  if (navigator.geolocation && navigator.permissions?.query) {
    navigator.permissions
      .query({ name: 'geolocation' as PermissionName })
      .then((status) => {
        if (status.state === 'granted')
          locateUser()
      })
      .catch(() => {})
  }

  // prevent scrolling away from Alberta
  const bounds = map.getBounds()
  const paddedBounds = bounds
  paddedBounds._southWest.lat = 48
  paddedBounds._northEast.lat = 62
  map.setMaxBounds(paddedBounds)

  marker = L.marker([1, -1], { icon: icons.building }).addTo(map)
  // this.popup = L.popup({className: 'location-popup'});
  // this.marker.bindPopup(this.popup);
  // this.marker.on('click', function(e, i){
  //   this.openPopup('');
  // });
})
</script>

<template>
  <main>
    <div v-if="loadingState.visible" class="loading-overlay">
      <div class="spinner" />
      <p>{{ loadingState.message }}</p>
    </div>
    <div class="relative">
      <div id="map" ref="mapContainer" class="loading" />
      <div
        v-if="canLocate"
        class="absolute left-3 bottom-3 z-[1000] flex flex-col items-start gap-2 max-w-[calc(100%-1.5rem)]"
      >
        <p
          v-if="locationError"
          role="status"
          class="flex items-start gap-2 rounded-lg bg-white/95 px-3 py-2 text-sm text-black shadow"
        >
          <span>{{ locationError }}</span>
          <button type="button" class="font-bold leading-none" aria-label="Dismiss" @click="locationError = ''">
            &times;
          </button>
        </p>
        <button
          type="button"
          class="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-black shadow hover:brightness-95"
          @click="locateUser"
        >
          <i class="fa-solid fa-location-crosshairs" aria-hidden="true" />
          Find my nearest detachment
        </button>
      </div>
    </div>
    <div
      class="vm-info column"
      :class="{ 'vm-visible': selected !== null, 'vm-full': detail === 'full' }"
    >
      <header class="vm-info-header row justify-between items-center col-auto">
        <h1>{{ selected == null ? "" : selected.Detachment }}</h1>
        <a
          v-if="selected && selected.Comp_Phone"
          id="report"
          :href="`tel:${selected.Comp_Phone}`"
        ><span>Report: </span><span>{{ selected.Comp_Phone }}</span></a>
        <button class="icon-btn" @click="onClear">
          <i class="fas fa-times-circle icon" />
        </button>
      </header>
      <div class="vm-info-content col">
        <!-- Summary Display -->
        <div v-if="detail === 'summary'" class="vm-info-content-data phone">
          <div class="row justify-start">
            <div class="col-auto vm-phone-label">
              <div v-if="selected && selected.Comp_Phone">
                Report:
              </div>
            </div>
            <div class="col-auto">
              <div v-if="selected && selected.Comp_Phone">
                <a :href="`tel:${selected.Comp_Phone}`">{{
                  selected.Comp_Phone
                }}</a>
              </div>
            </div>
          </div>
        </div>
        <!-- Full Display -->
        <div v-if="detail === 'full'" class="vm-info-content-data">
          <div class="row justify-start">
            <div class="col-auto vm-phone-label">
              <div v-if="selected && selected.Comp_Phone">
                Report:&nbsp;
              </div>
            </div>
            <div class="col-auto">
              <div v-if="selected && selected.Comp_Phone">
                <a :href="`tel:${selected.Comp_Phone}`">{{
                  selected.Comp_Phone
                }}</a>
              </div>
            </div>
          </div>
          <h2>Contact Information</h2>
          <p>{{ address1 }}</p>
          <p>{{ address2 }}</p>

          <h2>Mailing Address</h2>
          <p>{{ mailingAddress1 }}</p>
          <p>{{ mailingAddress2 }}</p>

          <h2>Hours of Operation</h2>
          <p>
            {{ selected && selected.General_Se ? selected.General_Se : "NA" }}
          </p>

          <h2>Services Available</h2>
          <p>
            {{ selected && selected.Services_A ? selected.Services_A : "NA" }}
          </p>

          <h2>Languages</h2>
          <p>
            {{ selected && selected.Languages_ ? selected.Languages_ : "NA" }}
          </p>
        </div>
      </div>
      <footer class="vm-info-footer col-auto">
        <button id="more-info" class="pulse" @click="onMore">
          <span>{{
            detail === "full" ? "Less Information" : "More Information"
          }}</span>
          <i v-if="detail === 'summary'" class="fa-solid fa-chevron-up" />
          <i v-if="detail === 'full'" class="fa-solid fa-chevron-down" />
        </button>
      </footer>
    </div>
    <!-- diagonal stripe bg -->
    <svg
      id="diagonal-stripe-svg"
      height="10"
      width="10"
      xmlns="http://www.w3.org/2000/svg"
      version="1.1"
    >
      <defs>
        <pattern
          id="diagonal-stripe"
          patternUnits="userSpaceOnUse"
          width="10"
          height="10"
        >
          <image
            xlink:href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxMCcgaGVpZ2h0PScxMCc+CiAgPHJlY3Qgd2lkdGg9JzEwJyBoZWlnaHQ9JzEwJyBmaWxsPSd3aGl0ZScvPgogIDxwYXRoIGQ9J00tMSwxIGwyLC0yCiAgICAgICAgICAgTTAsMTAgbDEwLC0xMAogICAgICAgICAgIE05LDExIGwyLC0yJyBzdHJva2U9J2JsYWNrJyBzdHJva2Utd2lkdGg9JzInLz4KPC9zdmc+"
            x="0"
            y="0"
            width="10"
            height="10"
          />
        </pattern>
      </defs>
    </svg>
  </main>
</template>

<style lang="scss">
/* fixes firefox warning */
.leaflet-fade-anim .leaflet-tile,
.leaflet-zoom-anim .leaflet-zoom-animated {
  will-change: auto !important;
}

body.desktop .q-focusable:focus .q-focus-helper,
body.desktop .q-hoverable:hover .q-focus-helper {
  background: inherit;
  opacity: 0;
}

body.ios .q-hoverable:active .q-focus-helper {
  background: inherit;
  opacity: 0;
}

.q-focus-helper {
  opacity: 0;
  transition: unset;
}

.info {
  padding: 6px 8px;
  font: 14px/16px Arial, Helvetica, sans-serif;
  background: white;
  background: rgba(255, 255, 255, 0.8);
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.2);
  border-radius: 5px;

  h4 {
    margin: 0 0 5px;
    color: #777;
    font-size: 2.125rem;
    font-weight: 400;
    line-height: 2.5rem;
    letter-spacing: 0.00735em;
  }
}

.vm-info {
  position: fixed;
  left: 0;
  right: 0;
  bottom: -100%;
  z-index: 1000;
  background-color: #eee;
  /* border-top: 2px solid #aaa; */
  transition: bottom 250ms ease;
  /* box-shadow: 0px 5px 5px 7px rgba(0, 0, 0, 0.49); */

  &.vm-visible {
    bottom: 0;
  }

  &.vm-visible.vm-full {
    @media (max-width: 400px) {
      top: 50px; // Height of header
    }
  }
}

.vm-info-header {
  padding: 5px 5px 5px 10px;
  background-color: #25507a; // #17314b lightened 12% (was lighten(), removed in Dart Sass 3)
  color: #fff;

  @media (min-width: 670px) {
    padding: 1.2rem 12%;
  }

  h1 {
    margin: 0;
    color: #fff;
    line-height: 1.8rem;

    @media (min-width: 670px) {
      font-size: 1.8rem;
    }
  }

  #report {
    background-color: #fff;
    padding: 6px 8px;
    border-radius: 12px;
    color: #17314b;

    @media (min-width: 1024px) {
      font-size: larger;
      padding: 10px 12px;
    }

    a {
      color: #17314b;
      font-weight: bold;
    }

    &:hover {
      background-color: #ffcb02;
    }
  }

  button {
    padding: 0;
    width: 32px;
    min-height: auto;
  }
}

.vm-info-content {
  background-color: white;
  overflow-y: auto;
}

.vm-info-content-data {
  padding: 10px;
  font-size: 0.9rem;

  @media (min-width: 670px) {
    padding: 0.8rem 12%;
  }

  &.phone {
    display: none;
  }

  h2 {
    margin: 12px 0 6px 0;
    font-size: 1rem;
    font-weight: 400;
    line-height: 2;
  }

  p {
    margin: 0 0 0 10px;
  }
}

.vm-info-footer {
  background-color: #17314b;
  color: #fff;

  .q-chip,
  .q-chip:hover {
    background: transparent !important;
  }

  .q-icon[role="img"] {
    border-radius: 80%;
    margin-right: 0.6rem;
    animation: pulse 1.2s infinite;
    background: #17314b !important;
  }

  span {
    color: #fff;
    font-size: 18px;
    padding: 0.2rem 0;
  }

  button {
    width: 100%;
    margin: 0;
    border-radius: 0;
    box-shadow: none;
    color: #fff;
  }
}

body {
  &.q-body--prevent-scroll .layer-title {
    display: none;
  }

  &.zoom12 {
    .layer-title {
      font-size: 5.4rem;
      top: -2em;

      &.size-1 {
        font-size: 2.8em;
        top: -1.3em;
      }
      &.size-2 {
        font-size: 3.5em;
      }
      &.size-3 {
        font-size: 4em;
      }
      &.size-4 {
        font-size: 4.5em;
      }
      &.size-5 {
        font-size: 5em;
      }
      &.size-6 {
        font-size: 5.5em;
      }
    }
  }

  &.zoom11 {
    .layer-title {
      font-size: 4.4rem;
      top: -2em;

      &.size-1 {
        font-size: 2em;
        top: 0;
      }
      &.size-2 {
        font-size: 3em;
        top: -2em;
      }
      &.size-3 {
        font-size: 3.6em;
      }
      &.size-4 {
        font-size: 4em;
      }
      &.size-5 {
        font-size: 4.4em;
      }
      &.size-6 {
        font-size: 4.8em;
      }
    }
  }

  &.zoom10 {
    .layer-title {
      font-size: 3.4rem;
      top: -2em;

      &.size-1 {
        font-size: 1.2em;
        top: 0;
      }
      &.size-2 {
        font-size: 1.7em;
        top: -2em;
      }
      &.size-3 {
        font-size: 2.3em;
      }
      &.size-4 {
        font-size: 2.7em;
      }
      &.size-5 {
        font-size: 3em;
      }
      &.size-6 {
        font-size: 3.4em;
      }
    }
  }

  &.zoom9 {
    .layer-title {
      font-size: 2.3rem;
      top: -2em;

      &.size-1 {
        font-size: 0.8em;
        top: 0;
      }
      &.size-2 {
        font-size: 1.3em;
        top: -2em;
      }
      &.size-3 {
        font-size: 1.5em;
      }
      &.size-4 {
        font-size: 1.7em;
      }
      &.size-5 {
        font-size: 2.2em;
      }
      &.size-6 {
        font-size: 2.6em;
      }
    }
  }

  &.zoom8 {
    .layer-title {
      font-size: 2rem;
      top: -1em;

      &.size-1 {
        font-size: 0.6em;
        top: 1em;
      }
      &.size-2 {
        font-size: 0.85em;
        top: -1em;
      }
      &.size-3 {
        font-size: 1em;
      }
      &.size-4 {
        font-size: 1.2em;
      }
      &.size-5 {
        font-size: 1.4em;
      }
      &.size-6 {
        font-size: 1.6em;
      }
    }
  }

  &.zoom7 {
    .layer-title {
      font-size: 1.7rem;
      top: -0.5em;

      &.size-1 {
        font-size: 0.4em;
        top: 1em;
      }

      &.size-2 {
        font-size: 0.65em;
        top: -1em;
      }

      &.size-3 {
        font-size: 0.8em;
      }

      &.size-4 {
        font-size: 1em;
      }

      &.size-5 {
        font-size: 1.2em;
      }

      &.size-6 {
        font-size: 1.4em;
      }
    }
  }

  &.zoom6 {
    .layer-title {
      display: none;
    }
  }

  &.zoom5 {
    .layer-title {
      display: none;
    }
  }
}
/* fix misalignment ??? */
.stettler {
  margin-left: -30px;
  top: 3em !important;
}

.pinchercreek {
  margin-left: -30px;
  top: 5em !important;
}

.cardston {
  margin-left: 0;
  top: 1em !important;
}

.leduc {
  margin-left: 0;
  top: 1em !important;
}

.slavelakemunicipal {
  top: 1.2em !important;
}

.lakeshoreregional {
  top: -3em !important;
  left: -3em;
}

// Same sizing as the RCMP Crime Map (components/app/Map.vue): full content
// width, fills the visible window below the page padding (and the fixed
// header and bottom bar on phones), never shorter than 480px.
#map {
  width: 100%;
  min-height: 480px;
  height: calc(100vh - 11rem); // fallback for browsers without dvh
  height: calc(100dvh - 11rem);
  border-radius: 0.5rem;

  @media (min-width: 640px) {
    height: calc(100vh - 4rem);
    height: calc(100dvh - 4rem);
  }

  .other-district {
    background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxMCcgaGVpZ2h0PScxMCc+CiAgPHJlY3Qgd2lkdGg9JzEwJyBoZWlnaHQ9JzEwJyBmaWxsPSd3aGl0ZScvPgogIDxwYXRoIGQ9J00tMSwxIGwyLC0yCiAgICAgICAgICAgTTAsMTAgbDEwLC0xMAogICAgICAgICAgIE05LDExIGwyLC0yJyBzdHJva2U9J2JsYWNrJyBzdHJva2Utd2lkdGg9JzInLz4KPC9zdmc+");
  }

  #diagonal-stripe-svg {
    position: absolute;
    left: -5000px;
  }

  .location-popup .leaflet-popup-content-wrapper {
    text-align: center;
  }

  .location-icon {
    pointer-events: none;

    i.awesome {
      // background: #FFF;
      // border-radius: 80%;
      // padding: 5px;
      color: #555;
      margin: 40px auto;
      font-size: 17px;
    }
  }

  .layer-title {
    background: transparent;
    border: 0; //2px solid #666;
    // border-radius: 5px;
    font-weight: bold;
    color: #555;
    pointer-events: none;
    box-shadow: none;

    &:before {
      display: none;
    }
  }

  .tooltip-hidden {
    display: none;
  }

  #rcmp-crest {
    background-image: url("/rcmp-crest.png");
    background-position: center center;
    background-size: contain;
    background-repeat: no-repeat;
    width: 100%;
    height: 200px;
  }

  @media (max-width: 1024px) {
    .leaflet-control {
      max-width: 160px;

      h4 {
        font-size: 12px;
        line-height: 1;
        text-align: center;
      }

      #rcmp-crest {
        height: 70px;
      }

      #legend {
        font-size: 10px;
        margin: 8px auto 4px;
        grid-template-columns: 14% 36% 14% 34%;

        div {
          height: 12px;
        }

        span {
          padding-left: 3px;
        }
      }
    }
  }

  #legend {
    display: grid;
    grid-template-columns: 20% 22%;
    margin: 12px auto;
    padding: 0 9%;
    align-items: center;
    justify-content: center;

    div {
      height: 22px;
      border: 1px solid #555;
    }

    span {
      padding-left: 10px;
    }

    * {
      margin-top: 4px;
    }
  }
}

@keyframes pulse {
  0% {
    transform: scale(0.98);
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7);
  }

  70% {
    transform: scale(1);
    box-shadow: 0 0 0 10px rgba(255, 255, 255, 0);
  }

  100% {
    transform: scale(0.98);
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
  }
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 9999;

  p {
    color: white;
  }
}
.spinner {
  width: 50px;
  height: 50px;
  border: 5px solid rgba(255, 255, 255, 0.3);
  border-top: 5px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
// p {
//   margin-top: 10px;
//   color: white;
//   font-size: 18px;
// }

.row {
  display: flex;
}

.icon-btn {
  font-size: 30px;
}

.pulse {
  padding-top: 10px;
  padding-bottom: 10px;
}
.pulse span {
  font-size: 20px;
  text-transform: uppercase;
}

.pulse i {
  font-size: 20px;
  margin-left: 20px;
}

//  a {
//  color: #877200;
//  }
</style>
