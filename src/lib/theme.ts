export type ThemePref = 'system' | 'light' | 'dark'
const KEY = 'forja.theme'

export function getTheme(): ThemePref {
  try {
    const v = localStorage.getItem(KEY)
    // Sin preferencia guardada: grafito (oscuro). «Automático» sigue al sistema si se elige en Herramientas.
    return v === 'light' || v === 'dark' || v === 'system' ? v : 'dark'
  } catch {
    return 'dark'
  }
}

export function applyTheme(pref: ThemePref = getTheme()) {
  const root = document.documentElement
  if (pref === 'system') delete root.dataset.theme
  else root.dataset.theme = pref
  const dark = pref === 'dark' || (pref === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#202326' : '#ecedea')
}

export function setTheme(pref: ThemePref) {
  try {
    localStorage.setItem(KEY, pref)
  } catch {
    /* sin almacenamiento */
  }
  applyTheme(pref)
}
