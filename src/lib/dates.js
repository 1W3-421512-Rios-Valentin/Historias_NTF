// Utilidades de fecha. Trabajamos con claves 'YYYY-MM-DD' en horario local.

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const DIAS_LARGO = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

export const nombresDias = DIAS
export const nombresMeses = MESES

// Clave estable de un día, sin problemas de zona horaria.
export function claveFecha(fecha) {
  const a = fecha.getFullYear()
  const m = String(fecha.getMonth() + 1).padStart(2, '0')
  const d = String(fecha.getDate()).padStart(2, '0')
  return `${a}-${m}-${d}`
}

export function desdeClave(clave) {
  const [a, m, d] = clave.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export function hoyClave() {
  return claveFecha(new Date())
}

// Lunes de la semana que contiene a `fecha`.
export function inicioSemana(fecha) {
  const d = new Date(fecha)
  const dia = (d.getDay() + 6) % 7 // 0 = lunes
  d.setDate(d.getDate() - dia)
  d.setHours(0, 0, 0, 0)
  return d
}

export function sumarDias(fecha, n) {
  const d = new Date(fecha)
  d.setDate(d.getDate() + n)
  return d
}

export function sumarMeses(fecha, n) {
  const d = new Date(fecha)
  d.setMonth(d.getMonth() + n)
  return d
}

// Array de 7 fechas (Date) desde el lunes de esa semana.
export function diasDeSemana(fecha) {
  const lunes = inicioSemana(fecha)
  return Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i))
}

// Grilla de 6 semanas (42 días) que cubre el mes de `fecha`, empezando en lunes.
export function grillaMes(fecha) {
  const primero = new Date(fecha.getFullYear(), fecha.getMonth(), 1)
  const inicio = inicioSemana(primero)
  return Array.from({ length: 42 }, (_, i) => sumarDias(inicio, i))
}

export function mismoMes(fecha, ref) {
  return fecha.getMonth() === ref.getMonth() && fecha.getFullYear() === ref.getFullYear()
}

export function etiquetaDiaLargo(fecha) {
  const dia = (fecha.getDay() + 6) % 7
  return `${DIAS_LARGO[dia]} ${fecha.getDate()} de ${MESES[fecha.getMonth()]}`
}

export function etiquetaSemana(fecha) {
  const dias = diasDeSemana(fecha)
  const a = dias[0]
  const b = dias[6]
  if (a.getMonth() === b.getMonth()) {
    return `${a.getDate()} – ${b.getDate()} de ${MESES[a.getMonth()]} ${a.getFullYear()}`
  }
  return `${a.getDate()} ${MESES[a.getMonth()]} – ${b.getDate()} ${MESES[b.getMonth()]} ${b.getFullYear()}`
}

export function etiquetaMes(fecha) {
  return `${MESES[fecha.getMonth()]} ${fecha.getFullYear()}`
}
