"use client"

import { useEffect } from "react"

// Premier rendu (SSR + hydratation) : aucune animation — le contenu (et le
// LCP du hero) s'affiche immédiatement. Seules les navigations suivantes
// déclenchent le fondu d'entrée de page.
let firstRender = true

/**
 * Fondu d'entrée de page (template.tsx = remonté à chaque navigation).
 * `animation-fill-mode: backwards` : une fois terminée, l'animation ne laisse
 * AUCUN transform résiduel (sinon les éléments `fixed` de la page — barre
 * d'achat mobile, etc. — seraient repositionnés par rapport à ce conteneur).
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const animate = !firstRender
  useEffect(() => {
    firstRender = false
  }, [])
  return <div className={animate ? "animate-page-in" : undefined}>{children}</div>
}
