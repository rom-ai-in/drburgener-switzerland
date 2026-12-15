/** Historique « récemment consultés » (navigateur uniquement, 12 entrées). */
export type ViewedProduct = {
  handle: string
  title: string
  thumbnail: string | null
  price?: string
}

const KEY = "drb:recently-viewed"
const MAX = 12
export const RECENTLY_VIEWED_EVENT = "drb:recently-viewed"

export function readViewed(): ViewedProduct[] {
  if (typeof window === "undefined") return []
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) || "[]")
    return Array.isArray(v) ? v.filter((p) => p && p.handle) : []
  } catch {
    return []
  }
}

export function recordViewed(p: ViewedProduct) {
  try {
    const list = [p, ...readViewed().filter((x) => x.handle !== p.handle)].slice(0, MAX)
    window.localStorage.setItem(KEY, JSON.stringify(list))
    window.dispatchEvent(new Event(RECENTLY_VIEWED_EVENT))
  } catch {}
}
