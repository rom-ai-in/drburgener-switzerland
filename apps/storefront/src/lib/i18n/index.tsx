"use client"

import React, { createContext, useContext, type ReactNode } from "react"

import { translate, type TFunc } from "./core"

const I18nContext = createContext<{ locale: string }>({ locale: "en-US" })

/**
 * Fournit la locale résolue CÔTÉ SERVEUR (cookie `_medusa_locale`) aux
 * composants client — pas de mismatch d'hydration, pas de relecture cookie.
 * Le changement de langue recharge la page (LocaleSwitcher), donc pas de
 * mise à jour live nécessaire.
 */
export function I18nProvider({
  locale,
  children,
}: {
  locale: string
  children: ReactNode
}) {
  return <I18nContext.Provider value={{ locale }}>{children}</I18nContext.Provider>
}

export function useLocale(): string {
  return useContext(I18nContext).locale
}

/** Hook de traduction pour les composants client. */
export function useT(): TFunc {
  const { locale } = useContext(I18nContext)
  return (key, vars) => translate(locale, key, vars)
}
