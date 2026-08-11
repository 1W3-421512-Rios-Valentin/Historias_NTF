// Persistencia en localStorage. En la Fase 2 esto se reemplaza por Supabase,
// manteniendo la misma forma de datos (entries).

const CLAVE = 'planificador_contenido_v1'

export const TIPOS = {
  story: { id: 'story', label: 'Historia', ratio: '9 / 16' },
  post: { id: 'post', label: 'Publicación', ratio: '4 / 5' },
}

export const ESTADOS = {
  idea: { id: 'idea', label: 'Idea', color: '#9ca3af' },
  ready: { id: 'ready', label: 'Listo', color: '#22c55e' },
  published: { id: 'published', label: 'Publicado', color: '#3b82f6' },
}

export function cargar() {
  try {
    const raw = localStorage.getItem(CLAVE)
    if (!raw) return []
    const data = JSON.parse(raw)
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function guardar(entries) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(entries))
  } catch (e) {
    // Si se llena el almacenamiento (muchas imágenes en base64), avisamos.
    console.error('No se pudo guardar', e)
    alert(
      'El navegador se quedó sin espacio para guardar. ' +
        'Esto se resuelve al conectar el backend (Supabase). ' +
        'Por ahora, exportá un respaldo o borrá contenido viejo.',
    )
  }
}

export function nuevoId() {
  return 'e_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7)
}

export function entradaVacia(fechaClave, tipo = 'post') {
  return {
    id: nuevoId(),
    date: fechaClave,
    type: tipo,
    images: [],
    caption: '',
    status: 'idea',
    createdAt: Date.now(),
  }
}
