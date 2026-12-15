"use client"

import { useCallback, useState } from "react"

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
export default function CardImage({
  src,
  alt,
  natural = false,
}: {
  src: string
  alt: string
  /** Ratio naturel pleine largeur — grille LV « collée », jamais coupée. */
  natural?: boolean
}) {
  const [failed, setFailed] = useState(false)
  // fondu d'apparition au chargement (pas d'image qui « claque ») ; une
  // image déjà en cache (complete avant hydratation) est montrée d'emblée
  const [loaded, setLoaded] = useState(false)
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(true)
  }, [])

  if (failed || !src) {
    return natural ? (
      <div className="flex aspect-[4/3] w-full items-center justify-center bg-ivory-deep/30">
        <PlaceholderImage size={32} />
      </div>
    ) : (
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
      ref={ref}
      data-fade-img
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={[
        natural
          ? "h-auto w-full transition-opacity duration-600 ease-luxury"
          : "absolute inset-0 h-full w-full object-contain object-center transition-[opacity,transform] duration-900 ease-luxury group-hover:scale-[1.03]",
        loaded ? "opacity-100" : "opacity-0",
      ].join(" ")}
    />
  )
}
