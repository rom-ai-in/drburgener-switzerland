"use client"

import { useEffect, useRef } from "react"

import { track, type EcommerceEvent, type EcommercePayload } from "./track"

/**
 * Émet un événement e-commerce une fois par valeur de `dedupeKey`
 * (ex. view_item à l'ouverture d'une fiche, view_item_list par page de
 * résultats). Composant sans rendu, utilisable depuis un composant serveur.
 */
export default function TrackView({
  event,
  payload,
  dedupeKey,
}: {
  event: EcommerceEvent
  payload: EcommercePayload
  dedupeKey: string
}) {
  const last = useRef<string | null>(null)
  useEffect(() => {
    if (!payload.items.length || last.current === dedupeKey) return
    last.current = dedupeKey
    track(event, payload)
    // payload volontairement hors dépendances : seule la clé fait foi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, dedupeKey])
  return null
}
