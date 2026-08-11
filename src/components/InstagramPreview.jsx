import { useState, useEffect } from 'react'

// Previsualiza cómo se vería la entrada en Instagram.
// - Historia: marco vertical 9:16 con barras de progreso y overlay.
// - Publicación: tarjeta de feed con header, imagen y caption; carrusel si hay varias.

export default function InstagramPreview({ entry, cuenta }) {
  const [indice, setIndice] = useState(0)
  const imagenes = entry?.images ?? []

  useEffect(() => {
    setIndice(0)
  }, [entry?.id])

  if (!entry) {
    return (
      <div className="preview-vacio">
        <p>Seleccioná una entrada para ver el preview de Instagram.</p>
      </div>
    )
  }

  const total = imagenes.length
  const actual = imagenes[Math.min(indice, Math.max(0, total - 1))]
  const puedeAntes = indice > 0
  const puedeDespues = indice < total - 1

  const handle = cuenta || 'tu_cuenta'

  if (entry.type === 'story') {
    return (
      <div className="ig-historia">
        <div className="ig-historia-barras">
          {Array.from({ length: Math.max(1, total) }).map((_, i) => (
            <span key={i} className={'barra' + (i <= indice ? ' activa' : '')} />
          ))}
        </div>
        <div className="ig-historia-header">
          <div className="ig-avatar-ring">
            <div className="ig-avatar" />
          </div>
          <span className="ig-handle">{handle}</span>
          <span className="ig-tiempo">hace 2 h</span>
        </div>

        <div className="ig-historia-media">
          {actual ? (
            <img src={actual} alt="" />
          ) : (
            <div className="ig-sin-foto">Sin foto todavía</div>
          )}
          {entry.caption && <div className="ig-historia-texto">{entry.caption}</div>}
          {total > 1 && (
            <>
              <button className="ig-nav izq" disabled={!puedeAntes} onClick={() => setIndice((i) => i - 1)}>‹</button>
              <button className="ig-nav der" disabled={!puedeDespues} onClick={() => setIndice((i) => i + 1)}>›</button>
            </>
          )}
        </div>

        <div className="ig-historia-footer">
          <div className="ig-input-fake">Enviar mensaje</div>
          <span className="ig-corazon">♡</span>
          <span className="ig-enviar">➤</span>
        </div>
      </div>
    )
  }

  // Publicación (feed)
  return (
    <div className="ig-post">
      <div className="ig-post-header">
        <div className="ig-avatar-ring pequeno">
          <div className="ig-avatar" />
        </div>
        <span className="ig-handle">{handle}</span>
        <span className="ig-menu">⋯</span>
      </div>

      <div className="ig-post-media">
        {actual ? (
          <img src={actual} alt="" />
        ) : (
          <div className="ig-sin-foto">Sin foto todavía</div>
        )}
        {total > 1 && (
          <>
            <span className="ig-contador">{indice + 1}/{total}</span>
            <button className="ig-nav izq" disabled={!puedeAntes} onClick={() => setIndice((i) => i - 1)}>‹</button>
            <button className="ig-nav der" disabled={!puedeDespues} onClick={() => setIndice((i) => i + 1)}>›</button>
          </>
        )}
      </div>

      <div className="ig-post-acciones">
        <span>♡</span>
        <span>💬</span>
        <span>➤</span>
        <span className="ig-guardar">🔖</span>
      </div>

      {total > 1 && (
        <div className="ig-puntos">
          {imagenes.map((_, i) => (
            <span key={i} className={'punto' + (i === indice ? ' activo' : '')} />
          ))}
        </div>
      )}

      <div className="ig-post-caption">
        <span className="ig-handle">{handle}</span>{' '}
        {entry.caption ? entry.caption : <span className="ig-placeholder">Escribí la descripción…</span>}
      </div>
    </div>
  )
}
