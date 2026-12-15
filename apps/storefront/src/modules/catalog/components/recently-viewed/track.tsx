"use client"

import { recordViewed, ViewedProduct } from "@lib/util/recently-viewed"
import { useEffect } from "react"

/** Enregistre la fiche produit consultée (aucun rendu). */
export default function TrackProductView(props: ViewedProduct) {
  useEffect(() => {
    recordViewed(props)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.handle])
  return null
}
