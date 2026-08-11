import { TIPOS, ESTADOS } from '../lib/storage'
import { etiquetaDiaLargo, desdeClave } from '../lib/dates'

// Vista limpia para exportar a PDF (vía "Imprimir → Guardar como PDF").
// Recibe los días a mostrar y sus entradas.
export default function PrintView({ titulo, cuenta, dias, entriesPorDia, notas = {} }) {
  return (
    <div className="print-view">
      <div className="print-header">
        <h1>{titulo}</h1>
        <div className="print-cuenta">@{cuenta || 'tu_cuenta'}</div>
      </div>

      {dias.map((fecha) => {
        const clave = typeof fecha === 'string' ? fecha : null
        const claveReal = clave || fecha.toISOString().slice(0, 10)
        const f = clave ? desdeClave(clave) : fecha
        const entries = entriesPorDia[claveReal] || []
        const encabezado = notas[claveReal]
        if (entries.length === 0 && !encabezado) return null
        return (
          <div className="print-dia" key={claveReal}>
            <h2>{etiquetaDiaLargo(f)}</h2>
            {encabezado && <p className="print-encabezado">{encabezado}</p>}
            {entries.map((e) => (
              <div className="print-entry" key={e.id}>
                <div className="print-entry-meta">
                  <span className={'print-badge ' + e.type}>{TIPOS[e.type].label}</span>
                  <span className="print-estado" style={{ color: ESTADOS[e.status].color }}>
                    ● {ESTADOS[e.status].label}
                  </span>
                </div>
                <div className="print-fotos">
                  {e.images.length === 0 && <div className="print-sinfoto">Sin fotos</div>}
                  {e.images.map((src, i) => (
                    <img key={i} src={src} alt="" />
                  ))}
                </div>
                {e.caption && <p className="print-caption">{e.caption}</p>}
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}
