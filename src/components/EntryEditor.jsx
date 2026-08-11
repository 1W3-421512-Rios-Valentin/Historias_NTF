import { useRef, useState, useEffect } from 'react'
import { TIPOS, ESTADOS } from '../lib/storage'
import { subirFoto } from '../lib/db'
import InstagramPreview from './InstagramPreview'
import { etiquetaDiaLargo, desdeClave } from '../lib/dates'

export default function EntryEditor({ entry, cuenta, onCambio, onEliminar, onCerrar }) {
  const inputRef = useRef(null)
  const [cargando, setCargando] = useState(false)
  const [arrastrando, setArrastrando] = useState(false)

  // Pegar imágenes con Ctrl+V mientras el editor está abierto.
  useEffect(() => {
    if (!entry) return
    const onPaste = async (e) => {
      const items = e.clipboardData?.items
      if (!items) return
      const files = []
      for (const it of items) {
        if (it.type.startsWith('image/')) {
          const f = it.getAsFile()
          if (f) files.push(f)
        }
      }
      if (files.length) {
        e.preventDefault()
        await agregarArchivos(files)
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry])

  if (!entry) return null

  async function agregarArchivos(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'))
    if (!files.length) return
    setCargando(true)
    const urls = []
    for (const f of files) {
      try {
        urls.push(await subirFoto(entry.id, f))
      } catch (err) {
        console.error('Error subiendo foto', err)
        alert('No se pudo subir una foto. Revisá la conexión con Supabase.')
      }
    }
    if (urls.length) {
      onCambio({ ...entry, images: [...entry.images, ...urls] })
    }
    setCargando(false)
  }

  function quitarImagen(i) {
    const imgs = entry.images.slice()
    imgs.splice(i, 1)
    onCambio({ ...entry, images: imgs })
  }

  function moverImagen(i, dir) {
    const j = i + dir
    if (j < 0 || j >= entry.images.length) return
    const imgs = entry.images.slice()
    ;[imgs[i], imgs[j]] = [imgs[j], imgs[i]]
    onCambio({ ...entry, images: imgs })
  }

  const fecha = desdeClave(entry.date)

  return (
    <aside className="editor">
      <div className="editor-top">
        <div>
          <div className="editor-fecha">{etiquetaDiaLargo(fecha)}</div>
          <div className="editor-sub">Editar entrada</div>
        </div>
        <button className="btn-icono" onClick={onCerrar} title="Cerrar">✕</button>
      </div>

      <div className="editor-scroll">
        <div className="campo">
          <label>Tipo</label>
          <div className="segmento">
            {Object.values(TIPOS).map((t) => (
              <button
                key={t.id}
                className={'seg-btn' + (entry.type === t.id ? ' activo' : '')}
                onClick={() => onCambio({ ...entry, type: t.id })}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="campo">
          <label>Estado</label>
          <div className="segmento">
            {Object.values(ESTADOS).map((s) => (
              <button
                key={s.id}
                className={'seg-btn' + (entry.status === s.id ? ' activo' : '')}
                onClick={() => onCambio({ ...entry, status: s.id })}
                style={entry.status === s.id ? { borderColor: s.color } : undefined}
              >
                <span className="punto-estado" style={{ background: s.color }} />
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="campo">
          <label>Fotos ({entry.images.length})</label>
          <div
            className={'dropzone' + (arrastrando ? ' activo' : '')}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setArrastrando(true)
            }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={(e) => {
              e.preventDefault()
              setArrastrando(false)
              if (e.dataTransfer.files?.length) agregarArchivos(e.dataTransfer.files)
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files?.length) agregarArchivos(e.target.files)
                e.target.value = ''
              }}
            />
            {cargando ? (
              <span>Procesando imágenes…</span>
            ) : (
              <span>
                Arrastrá fotos acá, hacé clic para elegir,<br />
                o pegá con <b>Ctrl+V</b>
              </span>
            )}
          </div>

          {entry.images.length > 0 && (
            <div className="miniaturas">
              {entry.images.map((src, i) => (
                <div className="mini" key={i}>
                  <img src={src} alt="" />
                  <div className="mini-orden">{i + 1}</div>
                  <div className="mini-acciones">
                    <button onClick={() => moverImagen(i, -1)} disabled={i === 0} title="Mover antes">←</button>
                    <button onClick={() => moverImagen(i, 1)} disabled={i === entry.images.length - 1} title="Mover después">→</button>
                    <button onClick={() => quitarImagen(i)} title="Quitar" className="quitar">✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="campo">
          <label>Descripción / caption</label>
          <textarea
            rows={5}
            placeholder="Texto que acompaña la publicación o historia…"
            value={entry.caption}
            onChange={(e) => onCambio({ ...entry, caption: e.target.value })}
          />
        </div>

        <div className="campo">
          <label>Vista previa en Instagram</label>
          <div className="preview-wrap">
            <InstagramPreview entry={entry} cuenta={cuenta} />
          </div>
        </div>

        <button className="btn-eliminar" onClick={() => onEliminar(entry.id)}>
          Eliminar esta entrada
        </button>
      </div>
    </aside>
  )
}
