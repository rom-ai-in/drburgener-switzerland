"use client"

import { useEffect, useRef, useState } from "react"

import type { InstantSearchResponse } from "@lib/search/types"

/**
 * Résultats instantanés de l'overlay : anti-rebond court, requête précédente
 * annulée (AbortController), cache mémoire par requête — les résultats
 * affichés ne régressent jamais vers une frappe plus ancienne.
 */
const DEBOUNCE_MS = 140
const cache = new Map<string, InstantSearchResponse>()

export function useInstantSearch(query: string, countryCode: string, enabled: boolean) {
  const q = query.replace(/\s+/g, " ").trim()
  const key = `${countryCode}|${q.toLowerCase()}`
  const [data, setData] = useState<InstantSearchResponse | null>(cache.get(key) ?? null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!enabled) return
    const hit = cache.get(key)
    if (hit) {
      controller.current?.abort()
      setData(hit)
      setLoading(false)
      setError(false)
      return
    }
    setLoading(true)
    const timer = window.setTimeout(async () => {
      controller.current?.abort()
      const ctrl = new AbortController()
      controller.current = ctrl
      try {
        const res = await fetch(
          `/api/search?cc=${encodeURIComponent(countryCode)}&limit=8&q=${encodeURIComponent(q)}`,
          { signal: ctrl.signal }
        )
        if (!res.ok) throw new Error(String(res.status))
        const body = (await res.json()) as InstantSearchResponse
        if (cache.size > 200) cache.clear()
        cache.set(key, body)
        if (!ctrl.signal.aborted) {
          setData(body)
          setError(false)
          setLoading(false)
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setError(true)
          setLoading(false)
        }
      }
    }, q ? DEBOUNCE_MS : 0)
    return () => window.clearTimeout(timer)
  }, [key, q, countryCode, enabled])

  return { data, loading, error, query: q }
}
