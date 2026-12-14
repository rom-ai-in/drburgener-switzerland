"use client"

import { useState } from "react"

type PanelImageProps = {
  src: string
  fallbacks?: string[]
  alt: string
}

/**
 * Image éditorial des panneaux méga-menu.
 *
 * <img> natif (le config next est `unoptimized`, next/image n'apporte rien)
 * avec :
 * - chargement eager (l'IntersectionObserver de next/image ne se déclenche
 *   pas dans un panneau `visibility:hidden` → currentSrc jamais peuplé) ;
 * - chaîne de fallback onError : si le CDN/WAF drburgener.com refuse un
 *   fichier pour un fingerprint donné, l'image suivante prend le relais.
 */
// eslint-disable-next-line @next/next/no-img-element
export default function PanelImage({ src, fallbacks = [], alt }: PanelImageProps) {
  const queue = [src, ...fallbacks]
  const [idx, setIdx] = useState(0)

  return (
    <img
      src={queue[idx]}
      alt={alt}
      loading="eager"
      decoding="async"
      draggable={false}
      onError={() => setIdx((i) => (i + 1 < queue.length ? i + 1 : i))}
      className="absolute inset-0 h-full w-full object-cover"
    />
  )
}
