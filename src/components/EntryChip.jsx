import { TIPOS, ESTADOS } from '../lib/storage'

// Tarjetita de una entrada dentro de una celda del calendario.
export default function EntryChip({ entry, seleccionada, onClick, compacta }) {
  const tipo = TIPOS[entry.type]
  const estado = ESTADOS[entry.status]
  const portada = entry.images[0]

  return (
    <button
      className={
        'chip' +
        (seleccionada ? ' seleccionada' : '') +
        (compacta ? ' compacta' : '') +
        (entry.type === 'story' ? ' chip-story' : ' chip-post')
      }
      onClick={onClick}
      title={`${tipo.label} · ${estado.label}${entry.caption ? ' · ' + entry.caption.slice(0, 40) : ''}`}
    >
      <span className="chip-thumb">
        {portada ? <img src={portada} alt="" /> : <span className="chip-sinfoto">＋</span>}
        {entry.images.length > 1 && <span className="chip-conteo">{entry.images.length}</span>}
      </span>
      {!compacta && (
        <span className="chip-info">
          <span className="chip-tipo">{tipo.label}</span>
          <span className="chip-caption">{entry.caption || 'Sin descripción'}</span>
        </span>
      )}
      <span className="chip-estado" style={{ background: estado.color }} />
    </button>
  )
}
