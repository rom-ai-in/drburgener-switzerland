"use client"

import { useCallback, useEffect, useState } from "react"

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
  hoverSrc,
}: {
  src: string
  alt: string
  /** Ratio naturel pleine largeur — grille LV « collée », jamais coupée. */
  natural?: boolean
  /**
   * Deuxième visuel montré au survol (comme le shop actuel : 1re image de
   * la galerie, fondu 600 ms). Uniquement sur les appareils à pointeur
   * (hover:hover) — jamais chargé sur mobile.
   */
  hoverSrc?: string | null
}) {
  const [failed, setFailed] = useState(false)
  const [canHover, setCanHover] = useState(false)
  const [hoverReady, setHoverReady] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)")
    const sync = () => setCanHover(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])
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

  const main = (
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

  if (!hoverSrc || hoverSrc === src || !canHover) return main

  const hover = (
    <img
      src={hoverSrc}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      draggable={false}
      onLoad={() => setHoverReady(true)}
      data-hover-img
      className={[
        "pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-600 ease-luxury",
        hoverReady && loaded ? "group-hover:opacity-100" : "",
      ].join(" ")}
    />
  )

  // en mode « natural » l'image principale donne la hauteur : la 2e se pose
  // par-dessus dans le même cadre ; sinon le parent est déjà positionné.
  return natural ? (
    <div className="relative">
      {main}
      {hover}
    </div>
  ) : (
    <>
      {main}
      {hover}
    </>
  )
}
