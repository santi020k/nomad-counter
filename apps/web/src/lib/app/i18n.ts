import type { Locale } from '../locale'
import type { ExposureLevel } from './types'

const plural = (count: number, one: string, many: string): string => `${String(count)} ${count === 1 ? one : many}`

const listLines = (lines: readonly number[]): string => {
  const shown = lines.slice(0, 5).join(', ')

  return lines.length > 5 ? `${shown}…` : shown
}

interface ImportResult {
  added: number
  known: number
  skippedLines: readonly number[]
}

const en = {
  addTrip: 'Add trip',
  addTripEmpty: 'Add a trip to see how many days you spent in each country.',
  calendarYear: (year: string) => `This year (${year})`,
  cancel: 'Cancel',
  clearCountry: 'Clear country',
  counter: 'Trip counter',
  country: 'Country',
  countryDayCounts: 'Days by country',
  countryMissing: 'Country missing',
  countryMissingHelp: 'Edit this trip to choose its country. It is not counted until then.',
  countryRequired: 'Choose a country from the list.',
  countingRule:
    'Every calendar day in a country counts as one full day, and entry and exit dates both count. This is a tracking aid, not tax advice.',
  currentlyThere: 'Currently there',
  currentlyThereHelp: 'The stay counts through today until you add an exit date.',
  days: (count: number) => plural(count, 'day', 'days'),
  daysLeft: (count: number) => `${plural(count, 'day', 'days')} left before the threshold`,
  daysOver: (count: number) => `${plural(count, 'day', 'days')} over the threshold`,
  daysPlanned: (count: number) => `Includes ${plural(count, 'planned day', 'planned days')}`,
  dismiss: 'Dismiss',
  edit: 'Edit',
  editTrip: 'Edit trip',
  editTripTo: (name: string) => `Edit trip to ${name}`,
  editThreshold: (name: string) => `Edit threshold for ${name}`,
  entryDate: 'Entry date',
  entryDateInvalid: 'Enter a real entry date between 1900 and 2100.',
  entryDateRequired: 'Enter the entry date.',
  exitDate: 'Exit date',
  exitDateBeforeEntry: 'The exit date must be on or after the entry date.',
  exitDateInvalid: 'Enter a real exit date between 1900 and 2100.',
  exitDateRequired: 'Enter the exit date, or turn on “Currently there”.',
  exportCsv: 'Export CSV',
  exposure: {
    exceeded: 'Over threshold',
    ok: 'Below threshold',
    reached: 'Threshold reached',
    warning: 'Close to threshold'
  } satisfies Record<ExposureLevel, string>,
  importCsv: 'Import CSV',
  importFailed: 'That file could not be read. Choose a CSV exported from Nomad Counter.',
  importResult: ({ added, known, skippedLines }: ImportResult) =>
    [
      added || !known ? `${plural(added, 'trip', 'trips')} imported.` : 'Nothing new to import.',
      known ? `${plural(known, 'trip was', 'trips were')} already in your log.` : '',
      skippedLines.length
        ? `${plural(skippedLines.length, 'row', 'rows')} skipped (line ${listLines(skippedLines)}): each row needs a country, an entry date as YYYY-MM-DD and an exit date on or after it.`
        : ''
    ]
      .filter(Boolean)
      .join(' '),
  loading: 'Reading the trips saved in this browser…',
  needsScript: 'The counter runs in your browser, so it needs JavaScript. The rest of this page works without it.',
  noMatchingCountry: 'No matching country.',
  noTrips: 'No trips yet. Add your first stay, or import a CSV.',
  notSaved:
    'This browser is not letting the site save. Export a CSV before you close this page, or your changes will be lost.',
  note: 'Note',
  noteHelp: 'Leave out sensitive tax, immigration or identity details.',
  ofThreshold: (threshold: number) => `of ${plural(threshold, 'day', 'days')}`,
  openStay: 'Open stay',
  optional: 'optional',
  otherYear: (year: number) => String(year),
  period: 'Period',
  present: 'Today',
  remove: 'Remove',
  removeCountry: (name: string) => `Remove ${name}`,
  removeCountryQuestion: (name: string) => `Remove ${name}?`,
  removeCountryBody: (trips: number, tracked: boolean) =>
    [
      trips ? `This deletes ${plural(trips, 'trip', 'trips')} from your log.` : '',
      tracked ? 'This removes its threshold.' : '',
      'You cannot undo this.'
    ]
      .filter(Boolean)
      .join(' '),
  removeTripTo: (name: string) => `Remove trip to ${name}`,
  removeTripBody: (dates: string, name: string) =>
    `The stay in ${name}, ${dates}, will be deleted from this browser. You cannot undo this.`,
  removeTripQuestion: 'Remove this trip?',
  removed: 'Removed.',
  rolling365: 'Last 365 days',
  saveTrip: 'Save trip',
  searchCountry: 'Search country',
  startsLater: 'This trip starts after today, so check the date.',
  stayDates: 'Stay dates',
  stopTracking: (name: string) => `Remove threshold for ${name}`,
  stopTrackingBody: (name: string) =>
    `${name} goes back to the default threshold of 183 days with a 14-day warning. Your trips stay in the log.`,
  stopTrackingQuestion: (name: string) => `Remove the threshold for ${name}?`,
  threshold: 'Threshold (days)',
  thresholdDays: (count: number) => `${String(count)}-day threshold`,
  thresholdEmpty: 'Countries without their own threshold use 183 days, with a warning 14 days before.',
  thresholdHelp: 'Thresholds differ between countries. Check the rule that applies to you.',
  thresholdInvalid: 'Enter a threshold from 1 to 366 days.',
  thresholdSaved: (name: string) => `Threshold saved for ${name}.`,
  thresholds: 'Country thresholds',
  saveThreshold: 'Save threshold',
  travelLog: 'Travel log',
  tripAdded: (name: string, days: string) => `Trip to ${name} added: ${days}.`,
  tripData: 'Import and export',
  tripDates: (entry: string, exit: string) => `${entry} to ${exit}`,
  tripLogLede: 'Newest stays first. A CSV moves your trips to another browser. Thresholds are not included.',
  tripSaved: (name: string, days: string) => `Trip to ${name} saved: ${days}.`,
  unreadableTrips: (count: number) =>
    `${plural(count, 'saved trip has', 'saved trips have')} dates that cannot be read, so ${count === 1 ? 'it is' : 'they are'} not shown or counted. The original data is still in this browser’s storage.`,
  warning: 'Warn before (days)',
  warningDays: (count: number) => (count === 0 ? 'No early warning' : `Warns ${plural(count, 'day', 'days')} before`),
  warningInvalid: 'Enter a warning from 0 to 90 days.',
  windowRange: (start: string, end: string) => `${start} to ${end}`
}

export type Messages = typeof en

const es: Messages = {
  addTrip: 'Agregar viaje',
  addTripEmpty: 'Agrega un viaje para ver cuántos días pasaste en cada país.',
  calendarYear: year => `Este año (${year})`,
  cancel: 'Cancelar',
  clearCountry: 'Borrar país',
  counter: 'Contador de viajes',
  country: 'País',
  countryDayCounts: 'Días por país',
  countryMissing: 'Falta el país',
  countryMissingHelp: 'Edita este viaje para elegir su país. No se cuenta hasta entonces.',
  countryRequired: 'Elige un país de la lista.',
  countingRule:
    'Cada día calendario en un país cuenta como un día completo, incluidas las fechas de entrada y de salida. Es una ayuda de seguimiento, no asesoría fiscal.',
  currentlyThere: 'Estoy allí ahora',
  currentlyThereHelp: 'La estadía cuenta hasta hoy mientras no agregues una fecha de salida.',
  days: count => plural(count, 'día', 'días'),
  daysLeft: count => `${count === 1 ? 'Falta' : 'Faltan'} ${plural(count, 'día', 'días')} para el límite`,
  daysOver: count => `${plural(count, 'día', 'días')} por encima del límite`,
  daysPlanned: count => `Incluye ${plural(count, 'día planeado', 'días planeados')}`,
  dismiss: 'Cerrar',
  edit: 'Editar',
  editTrip: 'Editar viaje',
  editTripTo: name => `Editar viaje a ${name}`,
  editThreshold: name => `Editar el límite de ${name}`,
  entryDate: 'Fecha de entrada',
  entryDateInvalid: 'Escribe una fecha de entrada real entre 1900 y 2100.',
  entryDateRequired: 'Escribe la fecha de entrada.',
  exitDate: 'Fecha de salida',
  exitDateBeforeEntry: 'La fecha de salida debe ser igual o posterior a la de entrada.',
  exitDateInvalid: 'Escribe una fecha de salida real entre 1900 y 2100.',
  exitDateRequired: 'Escribe la fecha de salida o activa «Estoy allí ahora».',
  exportCsv: 'Exportar CSV',
  exposure: {
    exceeded: 'Límite superado',
    ok: 'Bajo el límite',
    reached: 'Límite alcanzado',
    warning: 'Cerca del límite'
  },
  importCsv: 'Importar CSV',
  importFailed: 'No se pudo leer ese archivo. Elige un CSV exportado desde Nomad Counter.',
  importResult: ({ added, known, skippedLines }) =>
    [
      added || !known ? `${plural(added, 'viaje importado', 'viajes importados')}.` : 'No hay nada nuevo que importar.',
      known ? `${plural(known, 'viaje ya estaba', 'viajes ya estaban')} en tu registro.` : '',
      skippedLines.length
        ? `${plural(skippedLines.length, 'fila omitida', 'filas omitidas')} (línea ${listLines(skippedLines)}): cada fila necesita un país, una fecha de entrada como AAAA-MM-DD y una salida igual o posterior.`
        : ''
    ]
      .filter(Boolean)
      .join(' '),
  loading: 'Leyendo los viajes guardados en este navegador…',
  needsScript:
    'El contador funciona en tu navegador, así que necesita JavaScript. El resto de la página funciona sin él.',
  noMatchingCountry: 'Ningún país coincide.',
  noTrips: 'Aún no hay viajes. Agrega tu primera estadía o importa un CSV.',
  notSaved: 'Este navegador no permite guardar. Exporta un CSV antes de cerrar la página o perderás los cambios.',
  note: 'Nota',
  noteHelp: 'No incluyas datos fiscales, migratorios o de identidad delicados.',
  ofThreshold: threshold => `de ${plural(threshold, 'día', 'días')}`,
  openStay: 'Estadía abierta',
  optional: 'opcional',
  otherYear: year => String(year),
  period: 'Periodo',
  present: 'Hoy',
  remove: 'Eliminar',
  removeCountry: name => `Eliminar ${name}`,
  removeCountryQuestion: name => `¿Eliminar ${name}?`,
  removeCountryBody: (trips, tracked) =>
    [
      trips ? `Se ${trips === 1 ? 'borrará' : 'borrarán'} ${plural(trips, 'viaje', 'viajes')} de tu registro.` : '',
      tracked ? 'Se quitará su límite.' : '',
      'No se puede deshacer.'
    ]
      .filter(Boolean)
      .join(' '),
  removeTripTo: name => `Eliminar viaje a ${name}`,
  removeTripBody: (dates, name) =>
    `La estadía en ${name}, ${dates}, se borrará de este navegador. No se puede deshacer.`,
  removeTripQuestion: '¿Eliminar este viaje?',
  removed: 'Eliminado.',
  rolling365: 'Últimos 365 días',
  saveTrip: 'Guardar viaje',
  searchCountry: 'Buscar país',
  startsLater: 'Este viaje empieza después de hoy, así que revisa la fecha.',
  stayDates: 'Fechas de la estadía',
  stopTracking: name => `Quitar el límite de ${name}`,
  stopTrackingBody: name =>
    `${name} vuelve al límite predeterminado de 183 días, con aviso 14 días antes. Tus viajes siguen en el registro.`,
  stopTrackingQuestion: name => `¿Quitar el límite de ${name}?`,
  threshold: 'Límite (días)',
  thresholdDays: count => `Límite de ${plural(count, 'día', 'días')}`,
  thresholdEmpty: 'Los países sin límite propio usan 183 días, con aviso 14 días antes.',
  thresholdHelp: 'Los límites cambian según el país. Consulta la regla que se aplica a tu caso.',
  thresholdInvalid: 'Escribe un límite de 1 a 366 días.',
  thresholdSaved: name => `Límite guardado para ${name}.`,
  thresholds: 'Límites por país',
  saveThreshold: 'Guardar límite',
  travelLog: 'Registro de viajes',
  tripAdded: (name, days) => `Viaje a ${name} agregado: ${days}.`,
  tripData: 'Importar y exportar',
  tripDates: (entry, exit) => `${entry} a ${exit}`,
  tripLogLede: 'Primero las estadías más recientes. Un CSV lleva tus viajes a otro navegador. No incluye los límites.',
  tripSaved: (name, days) => `Viaje a ${name} guardado: ${days}.`,
  unreadableTrips: count =>
    `${plural(count, 'viaje guardado tiene', 'viajes guardados tienen')} fechas que no se pueden leer, así que no se ${count === 1 ? 'muestra ni se cuenta' : 'muestran ni se cuentan'}. Los datos originales siguen en el almacenamiento de este navegador.`,
  warning: 'Avisar antes (días)',
  warningDays: count => (count === 0 ? 'Sin aviso previo' : `Avisa ${plural(count, 'día', 'días')} antes`),
  warningInvalid: 'Escribe un aviso de 0 a 90 días.',
  windowRange: (start, end) => `${start} a ${end}`
}

const translations: Record<Locale, Messages> = { en, es }

export const getMessages = (locale: Locale): Messages => translations[locale]
