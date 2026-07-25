import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore'
import { db } from '@/config/firebase' // Ajusta esta ruta a donde tengas tu configuración de Firebase

const COLLECTION_NAME = 'tiposServicios'

export const UNIDADES = ['evento', 'mensual', 'hora', 'metro']

export const CATEGORIAS = [
  'Limpieza',
  'Mantenimiento',
  'Jardineria',
  'Plomeria',
  'Electricidad',
  'Seguridad',
  'Otro',
]

/**
 * Se suscribe en tiempo real a la colección de tipos de servicio.
 * @param {(items: Array) => void} callback - Se llama cada vez que cambian los datos.
 * @returns {Function} unsubscribe - Llama a esta función para dejar de escuchar.
 */
export function subscribeTiposServicios(callback) {
  const q = query(collection(db, COLLECTION_NAME), orderBy('nombre'))
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }))
      callback(items)
    },
    (error) => {
      console.error('Error al escuchar tiposServicios:', error)
    }
  )
}

/**
 * Crea un nuevo tipo de servicio.
 * @param {Object} data
 */
export async function addTipoServicio(data) {
  return addDoc(collection(db, COLLECTION_NAME), {
    nombre: data.nombre?.trim() ?? '',
    categoria: data.categoria ?? CATEGORIAS[0],
    descripcion: data.descripcion?.trim() ?? '',
    precio: Number(data.precio) || 0,
    unidad: data.unidad ?? UNIDADES[0],
    estatus: !!data.estatus,
    programacion: !!data.programacion,
    duracionMinutos: Number(data.duracionMinutos) || 0,
  })
}

/**
 * Actualiza un tipo de servicio existente.
 * @param {string} id
 * @param {Object} data
 */
export async function updateTipoServicio(id, data) {
  return updateDoc(doc(db, COLLECTION_NAME, id), {
    nombre: data.nombre?.trim() ?? '',
    categoria: data.categoria ?? CATEGORIAS[0],
    descripcion: data.descripcion?.trim() ?? '',
    precio: Number(data.precio) || 0,
    unidad: data.unidad ?? UNIDADES[0],
    estatus: !!data.estatus,
    programacion: !!data.programacion,
    duracionMinutos: Number(data.duracionMinutos) || 0,
  })
}

/**
 * Elimina un tipo de servicio.
 * @param {string} id
 */
export async function deleteTipoServicio(id) {
  return deleteDoc(doc(db, COLLECTION_NAME, id))
}