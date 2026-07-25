<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import DashboardLayout from '../layouts/DashboardLayout.vue'
import NavBar from '../components/NavBar.vue'
import {
  subscribeTiposServicios,
  addTipoServicio,
  updateTipoServicio,
  deleteTipoServicio,
  UNIDADES,
  CATEGORIAS,
} from '../services/TiposServicios.js'

const servicios = ref([])
let unsubscribe = null

const editId = ref(null)
const form = ref({
  nombre: '',
  categoria: CATEGORIAS[0],
  descripcion: '',
  precio: '',
  unidad: UNIDADES[0],
  estatus: true,
  programacion: false,
  duracionMinutos: '',
})

const errorMsg = ref('')

onMounted(() => {
  unsubscribe = subscribeTiposServicios((items) => {
    servicios.value = items
  })
})

onUnmounted(() => {
  if (unsubscribe) unsubscribe()
})

function limpiarFormulario() {
  editId.value = null
  form.value = {
    nombre: '',
    categoria: CATEGORIAS[0],
    descripcion: '',
    precio: '',
    unidad: UNIDADES[0],
    estatus: true,
    programacion: false,
    duracionMinutos: '',
  }
  errorMsg.value = ''
}

function validar() {
  if (!form.value.nombre.trim()) {
    errorMsg.value = 'El nombre es obligatorio.'
    return false
  }
  if (form.value.precio === '' || isNaN(Number(form.value.precio))) {
    errorMsg.value = 'El precio debe ser un número válido.'
    return false
  }
  errorMsg.value = ''
  return true
}

async function guardar() {
  if (!validar()) return
  try {
    if (editId.value) {
      await updateTipoServicio(editId.value, form.value)
    } else {
      await addTipoServicio(form.value)
    }
    limpiarFormulario()
  } catch (error) {
    console.error('Error al guardar tipo de servicio:', error)
    errorMsg.value = 'No se pudo guardar el tipo de servicio.'
  }
}

function editar(item) {
  editId.value = item.id
  form.value = {
    nombre: item.nombre ?? '',
    categoria: item.categoria ?? CATEGORIAS[0],
    descripcion: item.descripcion ?? '',
    precio: item.precio != null ? String(item.precio) : '',
    unidad: item.unidad ?? UNIDADES[0],
    estatus: !!item.estatus,
    programacion: !!item.programacion,
    duracionMinutos:
      item.duracionMinutos != null ? String(item.duracionMinutos) : '',
  }
}

async function eliminar(id) {
  if (!confirm('¿Seguro que deseas eliminar este tipo de servicio?')) return
  try {
    await deleteTipoServicio(id)
    if (editId.value === id) limpiarFormulario()
  } catch (error) {
    console.error('Error al eliminar tipo de servicio:', error)
  }
}
</script>

<template>
  <DashboardLayout>
    <template #navbar><NavBar /></template>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Formulario -->
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 class="font-bold text-slate-800 text-lg mb-2">
          {{ editId ? 'Editar Tipo de Servicio' : 'Nuevo Tipo de Servicio' }}
        </h3>
        <p class="text-xs text-slate-500 mb-4">
          Define los servicios disponibles y su forma de cobro.
        </p>

        <div v-if="errorMsg" class="mb-3 text-xs text-red-600">
          {{ errorMsg }}
        </div>

        <form @submit.prevent="guardar" class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nombre</label>
            <input
              v-model="form.nombre"
              type="text"
              class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              placeholder="Ej. Fumigación general"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Categoría</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="c in CATEGORIAS"
                :key="c"
                type="button"
                @click="form.categoria = c"
                :class="[
                  'text-xs px-3 py-1 rounded-full border',
                  form.categoria === c
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200',
                ]"
              >
                {{ c }}
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Descripción</label>
            <textarea
              v-model="form.descripcion"
              rows="2"
              class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              placeholder="Detalles del servicio"
            ></textarea>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Precio</label>
              <input
                v-model="form.precio"
                type="number"
                min="0"
                step="0.01"
                class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                placeholder="0.00"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Duración (min)</label>
              <input
                v-model="form.duracionMinutos"
                type="number"
                min="0"
                class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                placeholder="60"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Unidad</label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="u in UNIDADES"
                :key="u"
                type="button"
                @click="form.unidad = u"
                :class="[
                  'text-xs px-3 py-1 rounded-full border',
                  form.unidad === u
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200',
                ]"
              >
                {{ u }}
              </button>
            </div>
          </div>

          <div class="flex items-center gap-6 pt-1">
            <label class="flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" v-model="form.estatus" class="rounded" />
              Activo
            </label>
            <label class="flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" v-model="form.programacion" class="rounded" />
              Requiere programación
            </label>
          </div>

          <div class="flex gap-2 pt-2">
            <button
              type="submit"
              class="bg-slate-800 text-white text-sm font-semibold rounded-lg px-4 py-2"
            >
              {{ editId ? 'Actualizar' : 'Agregar' }}
            </button>
            <button
              v-if="editId"
              type="button"
              @click="limpiarFormulario"
              class="bg-slate-100 text-slate-600 text-sm font-semibold rounded-lg px-4 py-2"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <!-- Listado -->
      <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 class="font-bold text-slate-800 text-lg mb-2">Tipos de Servicios</h3>
        <p class="text-xs text-slate-500 mb-4">Servicios registrados en el sistema.</p>

        <p v-if="servicios.length === 0" class="text-sm text-slate-400 italic">
          No hay tipos de servicio registrados.
        </p>

        <div v-else class="space-y-3 max-h-[520px] overflow-y-auto pr-1">
          <div
            v-for="item in servicios"
            :key="item.id"
            class="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          >
            <div class="flex justify-between items-start">
              <p class="font-bold text-slate-800 text-sm">{{ item.nombre }}</p>
              <span
                :class="[
                  'px-2 py-0.5 rounded-full text-[10px] font-semibold',
                  item.estatus
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-200 text-slate-500',
                ]"
              >
                {{ item.estatus ? 'Activo' : 'Inactivo' }}
              </span>
            </div>
            <p class="text-slate-500 mt-1">{{ item.categoria }}</p>
            <p v-if="item.descripcion" class="text-slate-600 mt-1">{{ item.descripcion }}</p>
            <p class="text-slate-600 mt-1">
              ${{ item.precio }} / {{ item.unidad }} · {{ item.duracionMinutos }} min
              <span v-if="item.programacion"> · Requiere programación</span>
            </p>

            <div class="flex gap-2 mt-3">
              <button
                @click="editar(item)"
                class="text-[11px] font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-1"
              >
                Editar
              </button>
              <button
                @click="eliminar(item.id)"
                class="text-[11px] font-semibold text-red-600 bg-white border border-red-200 rounded-lg px-3 py-1"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>