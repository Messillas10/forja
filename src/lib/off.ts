import type { CustomFood } from '../types'

/**
 * Open Food Facts (base abierta, ODbL): productos envasados por código de barras.
 * Solo se envía el código; nada personal.
 */
interface OffProduct {
  product_name_es?: string
  product_name?: string
  brands?: string
  serving_quantity?: number | string
  nutriments?: Record<string, number | string | undefined>
}

const num = (v: unknown) => (v == null || v === '' ? undefined : Number(v))

export async function lookupBarcode(code: string): Promise<CustomFood | null> {
  const fields = 'product_name,product_name_es,brands,nutriments,serving_quantity'
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`)
  if (r.status === 404) return null
  if (!r.ok) throw new Error(`Open Food Facts respondió ${r.status}`)
  const j = (await r.json()) as { status: number; product?: OffProduct }
  if (j.status !== 1 || !j.product) return null
  const p = j.product
  const n = p.nutriments ?? {}
  const kcal = num(n['energy-kcal_100g']) ?? (num(n['energy_100g']) != null ? num(n['energy_100g'])! / 4.184 : undefined)
  const name = [p.product_name_es || p.product_name, p.brands?.split(',')[0]].filter(Boolean).join(' · ')
  return {
    id: `off-${code}`,
    name: name || `Producto ${code}`,
    group: 'otros',
    kcal: Math.round(kcal ?? 0),
    p: num(n.proteins_100g) ?? 0,
    c: num(n.carbohydrates_100g) ?? 0,
    f: num(n.fat_100g) ?? 0,
    servingG: num(p.serving_quantity),
    barcode: code,
    source: 'off',
    createdAt: Date.now(),
  }
}

/** Lector nativo del navegador (Chrome en Android). Si no está, se usa ZXing. */
export const hasNativeScanner = () => typeof window !== 'undefined' && 'BarcodeDetector' in window
/** ¿Hay cámara a la que pedir permiso? */
export const canScan = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

export type OffCountry = 'spain' | 'czech-republic'
export const OFF_COUNTRIES: { key: OffCountry; label: string; langs: string }[] = [
  { key: 'spain', label: 'España', langs: 'es' },
  { key: 'czech-republic', label: 'Chequia', langs: 'cs,en' },
]

interface OffHit {
  code: string
  product_name?: string
  product_name_es?: string
  product_name_cs?: string
  brands?: string[] | string
  serving_quantity?: number | string
  nutriments?: Record<string, number | undefined>
}

const cleanBrand = (b: OffHit['brands']) => (Array.isArray(b) ? b[0] : b?.split(',')[0])?.replace(/^xx:/, '').trim()

/**
 * Busca productos por nombre en Open Food Facts, solo los vendidos en un país (buscador search.openfoodfacts.org).
 * Descarta los que no traen calorías. Se llama al pulsar un botón, no con cada tecla (OFF pide no saturar su API).
 */
export async function searchProducts(q: string, country: OffCountry): Promise<CustomFood[]> {
  const c = OFF_COUNTRIES.find((x) => x.key === country)!
  const query = `${q.replace(/["\\:]/g, ' ').trim()} countries:"en:${country}"`
  const fields = 'code,product_name,product_name_es,product_name_cs,brands,serving_quantity,nutriments'
  const url = `https://search.openfoodfacts.org/search?q=${encodeURIComponent(query)}&langs=${c.langs}&page_size=40&fields=${fields}`
  const r = await fetch(url)
  if (!r.ok) throw new Error(`Open Food Facts respondió ${r.status}`)
  const j = (await r.json()) as { hits?: OffHit[] }
  return (j.hits ?? [])
    .map((h): CustomFood | null => {
      const n = h.nutriments ?? {}
      const kcal = n['energy-kcal_100g'] ?? (n['energy-kj_100g'] != null ? n['energy-kj_100g']! / 4.184 : undefined)
      const name = (country === 'spain' ? h.product_name_es : h.product_name_cs) || h.product_name
      if (kcal == null || !name || !h.code) return null
      const brand = cleanBrand(h.brands)
      return {
        id: `off-${h.code}`, name: brand ? `${name} · ${brand}` : name, group: 'otros', source: 'off', barcode: h.code, createdAt: Date.now(),
        kcal: Math.round(kcal), p: n.proteins_100g ?? 0, c: n.carbohydrates_100g ?? 0, f: n.fat_100g ?? 0,
        servingG: num(h.serving_quantity),
      }
    })
    .filter((x): x is CustomFood => !!x)
}
