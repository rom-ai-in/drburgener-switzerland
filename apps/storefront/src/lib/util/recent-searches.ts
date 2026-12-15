/**
 * Recherches récentes du visiteur (localStorage, 5 dernières, sans doublon).
 */
const KEY = "drb:recent-searches"
const MAX = 5

export function readRecentSearches(): string[] {
  if (typeof window === "undefined") return []
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) || "[]")
    return Array.isArray(value) ? value.filter((v) => typeof v === "string").slice(0, MAX) : []
  } catch {
    return []
  }
}

export function recordRecentSearch(query: string) {
  const q = query.replace(/\s+/g, " ").trim()
  if (q.length < 2 || typeof window === "undefined") return
  const next = [q, ...readRecentSearches().filter((v) => v.toLowerCase() !== q.toLowerCase())].slice(0, MAX)
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* stockage plein / navigation privée : sans incidence */
  }
}

export function clearRecentSearches() {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* idem */
  }
}
