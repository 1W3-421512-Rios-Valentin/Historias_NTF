import { diasDeSemana, claveFecha, hoyClave, nombresDias } from '../lib/dates'
import EntryChip from './EntryChip'

export default function CalendarWeek({
  fechaRef,
  entriesPorDia,
  notas = {},
  onNota,
  seleccionadaId,
  onSeleccionar,
  onAgregar,
}) {
  const dias = diasDeSemana(fechaRef)
  const hoy = hoyClave()

  return (
    <div className="semana">
      {dias.map((fecha, i) => {
        const clave = claveFecha(fecha)
        const entries = entriesPorDia[clave] || []
        const esHoy = clave === hoy
        return (
          <div className={'dia-col' + (esHoy ? ' hoy' : '')} key={clave}>
            <div className="dia-head">
              <span className="dia-nombre">{nombresDias[i]}</span>
              <span className="dia-num">{fecha.getDate()}</span>
            </div>
            <textarea
              className="dia-encabezado"
              rows={1}
              placeholder="Tema del día…"
              value={notas[clave] || ''}
              onChange={(e) => onNota(clave, e.target.value)}
            />
            <div className="dia-body">
              {entries.map((e) => (
                <EntryChip
                  key={e.id}
                  entry={e}
                  seleccionada={e.id === seleccionadaId}
                  onClick={() => onSeleccionar(e.id)}
                />
              ))}
              <button className="btn-agregar" onClick={() => onAgregar(clave)}>
                + Agregar
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
