// Convierte archivos de imagen a data URLs redimensionadas.
// Redimensionamos para no llenar el localStorage (las fotos originales pesan mucho).
// Al pasar a Supabase se subirán en su tamaño original.

const MAX_LADO = 1080 // suficiente para preview y PDF
const CALIDAD = 0.82

export function archivoAImagen(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('No es una imagen'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const escala = Math.min(1, MAX_LADO / Math.max(img.width, img.height))
        const w = Math.round(img.width * escala)
        const h = Math.round(img.height * escala)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, w, h)
        try {
          resolve(canvas.toDataURL('image/jpeg', CALIDAD))
        } catch {
          resolve(reader.result) // fallback: original
        }
      }
      img.onerror = () => reject(new Error('No se pudo leer la imagen'))
      img.src = reader.result
    }
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'))
    reader.readAsDataURL(file)
  })
}

// Igual que archivoAImagen pero devuelve un Blob JPEG (para subir a Supabase Storage).
export function archivoABlob(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('No es una imagen'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const escala = Math.min(1, MAX_LADO / Math.max(img.width, img.height))
        const w = Math.round(img.width * escala)
        const h = Math.round(img.height * escala)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        canvas.getContext('2d').drawImage(img, 0, 0, w, h)
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error('No se pudo procesar'))),
          'image/jpeg',
          CALIDAD,
        )
      }
      img.onerror = () => reject(new Error('No se pudo leer la imagen'))
      img.src = reader.result
    }
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'))
    reader.readAsDataURL(file)
  })
}

export async function archivosAImagenes(fileList) {
  const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'))
  const results = []
  for (const f of files) {
    try {
      results.push(await archivoAImagen(f))
    } catch {
      /* ignoramos las que fallen */
    }
  }
  return results
}
