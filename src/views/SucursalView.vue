<template>
  <div class="min-h-screen bg-slate-50 flex flex-col">

    <!-- Header -->
    <div class="bg-[#1a1a2e] px-8 py-6">
      <h1 class="text-2xl font-bold text-white">Mi Ubicación</h1>
      <p class="text-sm text-slate-400 mt-1">Mostrando tu posición actual en el mapa</p>
    </div>

    <!-- Barra de estado -->
    <div class="flex items-center gap-3 px-8 py-3 bg-white border-b border-slate-200 text-sm">

      <template v-if="status === 'cargando'">
        <div class="w-4 h-4 rounded-full border-2 border-slate-200 border-t-indigo-500 animate-spin"></div>
        <span class="text-slate-500">Obteniendo tu ubicación…</span>
      </template>

      <template v-else-if="status === 'error'">
        <span class="text-red-500 font-medium">⚠️ {{ geoError }}</span>
      </template>

      <template v-else-if="status === 'ok'">
        <span class="inline-block w-2 h-2 rounded-full bg-green-400"></span>
        <span class="text-slate-600">
          Lat: <strong class="text-slate-800">{{ coords.lat.toFixed(6) }}</strong>
          &nbsp;·&nbsp;
          Lng: <strong class="text-slate-800">{{ coords.lng.toFixed(6) }}</strong>
        </span>
        <button
          @click="centrarEnMiUbicacion"
          class="ml-auto text-xs font-semibold text-indigo-500 hover:text-indigo-700 transition-colors"
        >
          Centrar mapa →
        </button>
      </template>

    </div>

    <!-- Mapa -->
    <div class="relative flex-1">
      <div
        v-if="cargando"
        class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-50 z-10"
      >
        <div class="w-8 h-8 rounded-full border-[3px] border-slate-200 border-t-indigo-500 animate-spin"></div>
        <span class="text-sm text-slate-400">Cargando mapa…</span>
      </div>

      <div ref="mapaRef" class="w-full h-full min-h-[500px]"></div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
const MAP_ID  = import.meta.env.VITE_GOOGLE_MAPS_ID

const mapaRef  = ref(null)
const cargando = ref(true)
const status   = ref('cargando')
const geoError = ref('')
const coords   = ref({ lat: 0, lng: 0 })

let map = null
let marker = null

// ── Cargar script de Google Maps ─────────────────────────────
function cargarGoogleMaps() {
  return new Promise((resolve, reject) => {
    if (window.google?.maps) { resolve(); return }
    const cb = '__gmInit'
    window[cb] = () => { delete window[cb]; resolve() }
    const s = document.createElement('script')
    s.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=marker&callback=${cb}&loading=async`
    s.async = true
    s.defer = true
    s.onerror = () => reject(new Error('No se pudo cargar Google Maps'))
    document.head.appendChild(s)
  })
}

// ── Geolocalización con timeout real ─────────────────────────
function obtenerUbicacion() {
  const geo = new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error('Tu navegador no soporta geolocalización'))
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => resolve({ lat: c.latitude, lng: c.longitude }),
      (err) => {
        const msgs = { 1: 'Permiso denegado', 2: 'Posición no disponible', 3: 'Tiempo agotado' }
        reject(new Error(msgs[err.code] ?? 'Error de geolocalización'))
      },
      { enableHighAccuracy: true, timeout: 10_000 }
    )
  })
  const limite = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('No respondiste al permiso de ubicación')), 15_000)
  )
  return Promise.race([geo, limite])
}

// ── Crear el mapa ─────────────────────────────────────────────
async function crearMapa(centro) {
  map = new window.google.maps.Map(mapaRef.value, {
    center: centro,
    zoom: 16,
    mapId: MAP_ID,
    mapTypeControl: false,
    streetViewControl: false,
  })
  const { AdvancedMarkerElement } = await window.google.maps.importLibrary('marker')
  marker = new AdvancedMarkerElement({ map, position: centro, title: 'Tu ubicación' })
  cargando.value = false
}

// ── Flujo principal — esto es lo que faltaba ─────────────────
async function init() {
  try {
    await cargarGoogleMaps()

    let centro = { lat: 19.4326, lng: -99.1332 } // fallback CDMX
    try {
      centro = await obtenerUbicacion()
      coords.value = centro
      status.value = 'ok'
    } catch (e) {
      geoError.value = e.message
      status.value = 'error'   // el mapa carga igual, con el fallback
    }

    await crearMapa(centro)
  } catch (e) {
    geoError.value = e.message
    status.value = 'error'
    cargando.value = false
  }
}

function centrarEnMiUbicacion() {
  if (map && coords.value.lat) {
    map.panTo(coords.value)
    map.setZoom(17)
  }
}

onMounted(init)   // ← la línea que lo enciende todo

onUnmounted(() => {
  if (marker) { marker.map = null; marker = null }
  map = null
})
</script>