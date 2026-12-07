/** Lee un GPX (reloj, Strava…) y saca distancia, duración y desnivel. */
export interface GpxSummary { startedAt: number; minutes: number; km: number; elevGain: number; name?: string }

const R = 6371
function haversine(a: [number, number], b: [number, number]) {
  const rad = Math.PI / 180
  const dLat = (b[0] - a[0]) * rad
  const dLon = (b[1] - a[1]) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function parseGpx(xml: string): GpxSummary {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  if (doc.querySelector('parsererror')) throw new Error('El archivo no es un GPX válido')
  const pts = [...doc.getElementsByTagName('trkpt'), ...doc.getElementsByTagName('rtept')].map((p) => ({
    lat: Number(p.getAttribute('lat')),
    lon: Number(p.getAttribute('lon')),
    ele: Number(p.getElementsByTagName('ele')[0]?.textContent ?? NaN),
    t: Date.parse(p.getElementsByTagName('time')[0]?.textContent ?? ''),
  }))
  if (pts.length < 2) throw new Error('El GPX no tiene recorrido')
  let km = 0
  let gain = 0
  for (let i = 1; i < pts.length; i++) {
    km += haversine([pts[i - 1].lat, pts[i - 1].lon], [pts[i].lat, pts[i].lon])
    const de = pts[i].ele - pts[i - 1].ele
    if (de > 0) gain += de
  }
  const times = pts.map((p) => p.t).filter((t) => !Number.isNaN(t))
  const startedAt = times.length ? times[0] : Date.now()
  const minutes = times.length > 1 ? (times[times.length - 1] - times[0]) / 60000 : 0
  return { startedAt, minutes: Math.round(minutes), km: Math.round(km * 100) / 100, elevGain: Math.round(gain), name: doc.getElementsByTagName('name')[0]?.textContent ?? undefined }
}
