import { grillaMes, claveFecha, hoyClave, mismoMes, nombresDias } from '../lib/dates'
import EntryChip from './EntryChip'

export default function CalendarMonth({ fechaRef, entriesPorDia, seleccionadaId, onSeleccionar, onAgregar }) {
  const dias = grillaMes(fechaRef)
  const hoy = hoyClave()

  return (
    <div className="mes">
      <div className="mes-cabecera">
        {nombresDias.map((d) => (
          <div key={d} className="mes-dia-nombre">{d}</div>
        ))}
      </div>
      <div className="mes-grilla">
        {dias.map((fecha) => {
          const clave = claveFecha(fecha)
          const entries = entriesPorDia[clave] || []
          const esHoy = clave === hoy
          const delMes = mismoMes(fecha, fechaRef)
          return (
            <div
              className={'mes-celda' + (esHoy ? ' hoy' : '') + (delMes ? '' : ' fuera')}
              key={clave}
            >
              <div className="mes-celda-head">
                <span className="mes-num">{fecha.getDate()}</span>
                <button className="mes-mas" onClick={() => onAgregar(clave)} title="Agregar">＋</button>
              </div>
              <div className="mes-celda-body">
                {entries.map((e) => (
                  <EntryChip
                    key={e.id}
                    entry={e}
                    compacta
                    seleccionada={e.id === seleccionadaId}
                    onClick={() => onSeleccionar(e.id)}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
