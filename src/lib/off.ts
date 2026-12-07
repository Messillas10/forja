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
