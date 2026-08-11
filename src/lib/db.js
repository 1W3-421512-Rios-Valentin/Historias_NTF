// Capa de datos sobre Supabase. Mantiene la misma forma de `entry`
// que usaba el localStorage en la Fase 1.
import { supabase, hayBackend } from './supabase'
import { archivoABlob } from './images'

export { hayBackend }

// Fila de Supabase (snake_case) -> entry de la app.
function desdeFila(r) {
  return {
    id: r.id,
    date: r.date,
    type: r.type,
    caption: r.caption || '',
    status: r.status,
    images: Array.isArray(r.images) ? r.images : [],
    createdAt: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
  }
}

// entry de la app -> fila para guardar.
function aFila(e) {
  return {
    id: e.id,
    date: e.date,
    type: e.type,
    caption: e.caption,
    status: e.status,
    images: e.images,
    updated_at: new Date().toISOString(),
  }
}

export async function obtenerEntradas() {
  const { data, error } = await supabase
    .from('entries')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data || []).map(desdeFila)
}

export async function guardarEntrada(entry) {
  const { error } = await supabase.from('entries').upsert(aFila(entry))
  if (error) throw error
}

export async function borrarEntrada(id) {
  const { error } = await supabase.from('entries').delete().eq('id', id)
  if (error) throw error
}

// Sube una foto (redimensionada) al bucket `fotos` y devuelve su URL pública.
export async function subirFoto(entryId, file) {
  const blob = await archivoABlob(file)
  const nombre = `${entryId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`
  const { error } = await supabase.storage
    .from('fotos')
    .upload(nombre, blob, { contentType: 'image/jpeg', upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from('fotos').getPublicUrl(nombre)
  return data.publicUrl
}

// --- Encabezados por día (tabla day_notes) ---

// Devuelve un objeto { 'YYYY-MM-DD': 'texto', ... }
export async function obtenerNotas() {
  const { data, error } = await supabase.from('day_notes').select('date, header')
  if (error) throw error
  const mapa = {}
  for (const r of data || []) mapa[r.date] = r.header || ''
  return mapa
}

export async function guardarNota(date, header) {
  const { error } = await supabase
    .from('day_notes')
    .upsert({ date, header, updated_at: new Date().toISOString() })
  if (error) throw error
}

export function suscribirNotas(onCambio) {
  const canal = supabase
    .channel('day-notes-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'day_notes' }, onCambio)
    .subscribe()
  return () => supabase.removeChannel(canal)
}

// Se suscribe a los cambios en tiempo real. `onCambio` recibe el payload crudo.
// Devuelve una función para desuscribirse.
export function suscribirCambios(onCambio) {
  const canal = supabase
    .channel('entries-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'entries' }, onCambio)
    .subscribe()
  return () => supabase.removeChannel(canal)
}

export { desdeFila }
