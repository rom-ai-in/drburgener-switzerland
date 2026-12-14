"use server"

import { sdk } from "@lib/config"
import { getCacheOptions } from "./cookies"

export type Locale = {
  code: string
  name: string
}

/**
 * Fetches available locales from the backend.
 * Returns null if the endpoint returns 404 (locales not configured).
 */
export const listLocales = async (): Promise<Locale[] | null> => {
  // ISR rather than force-cache: locales are global store data that rarely
  // change, but a stale (empty) cache must self-heal. revalidate bounds staleness.
  const next = {
    ...(await getCacheOptions("locales")),
    revalidate: 3600,
  }

  return sdk.client
    .fetch<{ locales: Locale[] }>(`/store/locales`, {
      method: "GET",
      next,
    })
    .then(({ locales }) => locales)
    .catch(() => null)
}
