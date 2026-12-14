"use client"

import { useState } from "react"

import PlaceholderImage from "@modules/common/icons/placeholder-image"

/**
 * Image produit des cartes (grilles store + catégories).
 *
 * <img> natif eager plutôt que next/image :
 * - la config next est `unoptimized:true` (next/image n'apporte rien) ;
 * - le lazy natif de next/image ne se déclenche pas sur les pages sans
 *   frames de rendu (et jamais à temps pour les visuels sous le voile) ;
 * - le CDN drburgener.com flappe sous WAF pour certains fichiers
 *   (TIMERENEW_packshot*) → onError dégrade vers le placeholder propre
 *   au lieu d'une image cassée.
 */
// eslint-disable-next-line @next/next/no-img-element
export default function CardImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false)

  if (failed || !src) {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <PlaceholderImage size={32} />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="eager"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className="absolute inset-0 h-full w-full object-contain object-center transition-transform duration-[900ms] ease-luxury group-hover:scale-[1.03]"
    />
  )
}
