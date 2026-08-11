import { useState, useEffect, useMemo, useRef } from 'react'
import { entradaVacia } from './lib/storage'
import {
  hayBackend,
  obtenerEntradas,
  guardarEntrada,
  borrarEntrada,
  suscribirCambios,
  desdeFila,
  obtenerNotas,
  guardarNota,
  suscribirNotas,
} from './lib/db'
import {
  sumarDias,
  sumarMeses,
  etiquetaSemana,
  etiquetaMes,
  diasDeSemana,
  grillaMes,
  claveFecha,
  mismoMes,
} from './lib/dates'
import CalendarWeek from './components/CalendarWeek'
import CalendarMonth from './components/CalendarMonth'
import EntryEditor from './components/EntryEditor'
import PrintView from './components/PrintView'

const CLAVE_CUENTA = 'planificador_cuenta'

export default function App() {
  const [entries, setEntries] = useState([])
  const [estadoCarga, setEstadoCarga] = useState('cargando') // 'cargando' | 'ok' | 'error'
  const [vista, setVista] = useState('week')
  const [fechaRef, setFechaRef] = useState(() => new Date())
  const [seleccionadaId, setSeleccionadaId] = useState(null)
  const [cuenta, setCuenta] = useState(() => localStorage.getItem(CLAVE_CUENTA) || '')
  const [notas, setNotas] = useState({}) // { 'YYYY-MM-DD': 'encabezado' }
  const importRef = useRef(null)
  const timers = useRef({}) // debounce de guardado por entrada
  const timersNotas = useRef({}) // debounce de guardado por encabezado

  // Carga inicial + suscripción en tiempo real.
  useEffect(() => {
    if (!hayBackend) {
      setEstadoCarga('error')
      return
    }
    let vivo = true
    obtenerEntradas()
      .then((data) => {
        if (!vivo) return
        setEntries(data)
        setEstadoCarga('ok')
      })
      .catch((e) => {
        console.error(e)
        if (vivo) setEstadoCarga('error')
      })

    // Encabezados por día. Si la tabla todavía no existe (migración sin correr),
    // no rompemos la app: simplemente no hay encabezados.
    obtenerNotas()
      .then((mapa) => vivo && setNotas(mapa))
      .catch((e) => console.warn('day_notes no disponible todavía', e))

    const desuscribirNotas = suscribirNotas((payload) => {
      const { eventType, new: fila, old } = payload
      if (eventType === 'DELETE') {
        setNotas((prev) => {
          const copia = { ...prev }
          delete copia[old.date]
          return copia
        })
        return
      }
      if (timersNotas.current[fila.date]) return
      setNotas((prev) => ({ ...prev, [fila.date]: fila.header || '' }))
    })

    const desuscribir = suscribirCambios((payload) => {
      const { eventType, new: fila, old } = payload
      if (eventType === 'DELETE') {
        setEntries((prev) => prev.filter((e) => e.id !== old.id))
        return
      }
      // Si estamos editando esa entrada localmente (guardado pendiente),
      // no la pisamos con el eco remoto.
      if (timers.current[fila.id]) return
      const entrada = desdeFila(fila)
      setEntries((prev) => {
        const existe = prev.some((e) => e.id === entrada.id)
        return existe ? prev.map((e) => (e.id === entrada.id ? entrada : e)) : [...prev, entrada]
      })
    })

    return () => {
      vivo = false
      desuscribir()
      desuscribirNotas()
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(CLAVE_CUENTA, cuenta)
  }, [cuenta])

  const entriesPorDia = useMemo(() => {
    const mapa = {}
    for (const e of entries) (mapa[e.date] ||= []).push(e)
    for (const k in mapa) mapa[k].sort((a, b) => a.createdAt - b.createdAt)
    return mapa
  }, [entries])

  const seleccionada = entries.find((e) => e.id === seleccionadaId) || null

  // Guardado con debounce: aplica el cambio local ya, y persiste 500ms después.
  function programarGuardado(entry) {
    clearTimeout(timers.current[entry.id])
    timers.current[entry.id] = setTimeout(() => {
      guardarEntrada(entry)
        .catch((e) => console.error('No se pudo guardar', e))
        .finally(() => {
          delete timers.current[entry.id]
        })
    }, 500)
  }

  function actualizarEntrada(nueva) {
    setEntries((prev) => prev.map((e) => (e.id === nueva.id ? nueva : e)))
    programarGuardado(nueva)
  }

  async function agregarEntrada(fechaClave) {
    const nueva = entradaVacia(fechaClave)
    setEntries((prev) => [...prev, nueva])
    setSeleccionadaId(nueva.id)
    try {
      await guardarEntrada(nueva)
    } catch (e) {
      console.error('No se pudo crear la entrada', e)
    }
  }

  async function eliminarEntrada(id) {
    clearTimeout(timers.current[id])
    delete timers.current[id]
    setEntries((prev) => prev.filter((e) => e.id !== id))
    if (seleccionadaId === id) setSeleccionadaId(null)
    try {
      await borrarEntrada(id)
    } catch (e) {
      console.error('No se pudo eliminar', e)
    }
  }

  function actualizarNota(fechaClave, texto) {
    setNotas((prev) => ({ ...prev, [fechaClave]: texto }))
    clearTimeout(timersNotas.current[fechaClave])
    timersNotas.current[fechaClave] = setTimeout(() => {
      guardarNota(fechaClave, texto)
        .catch((e) => console.error('No se pudo guardar el encabezado', e))
        .finally(() => {
          delete timersNotas.current[fechaClave]
        })
    }, 500)
  }

  function navegar(dir) {
    setFechaRef((f) => (vista === 'week' ? sumarDias(f, dir * 7) : sumarMeses(f, dir)))
  }

  // --- Exportar a PDF ---
  const [tituloImpresion, setTituloImpresion] = useState('')
  const [diasImpresion, setDiasImpresion] = useState([])

  function exportarPDF() {
    if (vista === 'week') {
      setTituloImpresion('Semana · ' + etiquetaSemana(fechaRef))
      setDiasImpresion(diasDeSemana(fechaRef).map(claveFecha))
    } else {
      setTituloImpresion('Mes · ' + etiquetaMes(fechaRef))
      setDiasImpresion(grillaMes(fechaRef).filter((f) => mismoMes(f, fechaRef)).map(claveFecha))
    }
    setTimeout(() => window.print(), 60)
  }

  // --- Respaldo JSON (export) ---
  function exportarRespaldo() {
    const blob = new Blob([JSON.stringify({ cuenta, entries }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `respaldo-contenido-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function importarRespaldo(file) {
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result)
        if (!Array.isArray(data.entries)) {
          alert('El archivo no tiene el formato esperado.')
          return
        }
        if (!confirm('Esto agregará/actualizará las entradas del archivo en la nube. ¿Continuar?')) return
        for (const e of data.entries) {
          try {
            await guardarEntrada(e)
          } catch (err) {
            console.error('No se pudo importar una entrada', err)
          }
        }
        if (typeof data.cuenta === 'string') setCuenta(data.cuenta)
        const frescas = await obtenerEntradas()
        setEntries(frescas)
        setSeleccionadaId(null)
      } catch {
        alert('No se pudo leer el archivo de respaldo.')
      }
    }
    reader.readAsText(file)
  }

  const etiquetaPeriodo = vista === 'week' ? etiquetaSemana(fechaRef) : etiquetaMes(fechaRef)

  return (
    <div className={'app' + (seleccionada ? ' con-editor' : '')}>
      <header className="topbar">
        <div className="marca">
          <span className="logo">📅</span>
          <div>
            <div className="marca-titulo">Planificador de Contenido</div>
            <div className="marca-sub">Instagram · calendario editorial</div>
          </div>
        </div>

        <div className="cuenta-input">
          <span>@</span>
          <input
            value={cuenta}
            placeholder="nombre_de_la_cuenta"
            onChange={(e) => setCuenta(e.target.value.replace(/\s/g, ''))}
          />
        </div>

        <div className="estado-conexion" title="Estado de la conexión con Supabase">
          <span className={'punto-con ' + estadoCarga} />
          {estadoCarga === 'ok' ? 'En la nube' : estadoCarga === 'cargando' ? 'Conectando…' : 'Sin conexión'}
        </div>

        <div className="acciones">
          <button className="btn" onClick={exportarRespaldo}>Respaldo ↓</button>
          <button className="btn" onClick={() => importRef.current?.click()}>Importar ↑</button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              if (e.target.files?.[0]) importarRespaldo(e.target.files[0])
              e.target.value = ''
            }}
          />
          <button className="btn btn-primario" onClick={exportarPDF}>Exportar PDF</button>
        </div>
      </header>

      {estadoCarga === 'error' && (
        <div className="banner-error">
          No hay conexión con la base de datos. Verificá que corriste el SQL en Supabase
          y que el archivo <code>.env</code> tiene la URL y la anon key. Después recargá la página.
        </div>
      )}

      <div className="controles">
        <div className="segmento vista">
          <button className={'seg-btn' + (vista === 'week' ? ' activo' : '')} onClick={() => setVista('week')}>
            Semana
          </button>
          <button className={'seg-btn' + (vista === 'month' ? ' activo' : '')} onClick={() => setVista('month')}>
            Mes
          </button>
        </div>

        <div className="nav">
          <button className="btn-icono" onClick={() => navegar(-1)}>‹</button>
          <button className="btn hoy-btn" onClick={() => setFechaRef(new Date())}>Hoy</button>
          <button className="btn-icono" onClick={() => navegar(1)}>›</button>
        </div>

        <div className="periodo">{etiquetaPeriodo}</div>
      </div>

      <div className="contenido">
        <main className="calendario">
          {vista === 'week' ? (
            <CalendarWeek
              fechaRef={fechaRef}
              entriesPorDia={entriesPorDia}
              notas={notas}
              onNota={actualizarNota}
              seleccionadaId={seleccionadaId}
              onSeleccionar={setSeleccionadaId}
              onAgregar={agregarEntrada}
            />
          ) : (
            <CalendarMonth
              fechaRef={fechaRef}
              entriesPorDia={entriesPorDia}
              seleccionadaId={seleccionadaId}
              onSeleccionar={setSeleccionadaId}
              onAgregar={agregarEntrada}
            />
          )}
        </main>

        {seleccionada && (
          <EntryEditor
            entry={seleccionada}
            cuenta={cuenta}
            onCambio={actualizarEntrada}
            onEliminar={eliminarEntrada}
            onCerrar={() => setSeleccionadaId(null)}
          />
        )}
      </div>

      <PrintView
        titulo={tituloImpresion}
        cuenta={cuenta}
        dias={diasImpresion}
        entriesPorDia={entriesPorDia}
        notas={notas}
      />
    </div>
  )
}
