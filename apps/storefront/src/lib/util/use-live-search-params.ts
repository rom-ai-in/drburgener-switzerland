"use client"

import { useEffect, useState } from "react"

/**
 * useLiveSearchParams — URLSearchParams réactif côté client.
 *
 * `useSearchParams()` de next/navigation ne se re-synchronise pas de façon
 * fiable après un `router.push` (même pathname, searchParams nouveaux) :
 * les données serveur se mettent à jour mais l'état des composants client
 * hors Suspense (surlignage de tri, chips de filtres) reste figé.
 *
 * Envelopper history.pushState ne marche pas non plus : Next.js dev patche
 * lui-même le history (« Avoid a loop when Next.js internals trigger
 * pushState ») et notre wrapper disparaît de la chaîne.
 *
 * Solution : polling léger de window.location.search (200 ms) + popstate.
 * La comparaison en string évite tout re-render inutile.
 *
 * SSR : objet vide côté serveur (l'hydratation corrige après).
 */
export function useLiveSearchParams(): URLSearchParams {
  const [params, setParams] = useState<URLSearchParams>(() =>
    typeof window === "undefined"
      ? new URLSearchParams()
      : new URLSearchParams(window.location.search)
  )

  useEffect(() => {
    let last = window.location.search

    const sync = () => {
      const current = window.location.search
      if (current !== last) {
        last = current
        setParams(new URLSearchParams(current))
      }
    }

    sync()
    const id = window.setInterval(sync, 200)
    window.addEventListener("popstate", sync)

    return () => {
      window.clearInterval(id)
      window.removeEventListener("popstate", sync)
    }
  }, [])

  return params
}