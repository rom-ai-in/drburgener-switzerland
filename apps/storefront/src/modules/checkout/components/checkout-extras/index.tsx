"use client"

import { updateCheckoutExtras } from "@lib/data/cart"
import { useT } from "@lib/i18n"
import {
  type CheckoutExtras,
  HEARD_ABOUT_OPTIONS,
  HEARD_ABOUT_SPA,
  HEARD_ABOUT_SPA_MAX,
  ORDER_NOTES_MAX,
  readCheckoutExtras,
  validateCheckoutExtras,
} from "@lib/util/checkout-extras"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import NativeSelect from "@modules/common/components/native-select"
import { Checkbox, Label } from "@modules/common/components/ui"
import { useCallback, useEffect, useRef, useState } from "react"

const ID = {
  heardAbout: "checkout-extra-heard-about",
  heardAboutError: "checkout-extra-heard-about-error",
  spa: "checkout-extra-heard-about-spa",
  notes: "checkout-extra-order-notes",
  newsletter: "checkout-extra-newsletter",
  terms: "checkout-extra-terms",
  termsError: "checkout-extra-terms-error",
  saveError: "checkout-extra-save-error",
}

export const CHECKOUT_EXTRAS_BLOCKED_REASON_ID = "checkout-extra-blocked-reason"

/**
 * État + persistance des champs complémentaires. Les choix (select, cases)
 * sont enregistrés immédiatement, les textes au blur ; `flush()` force un
 * dernier enregistrement juste avant « Passer la commande ».
 */
export function useCheckoutExtras(cart: HttpTypes.StoreCart) {
  const [values, setValues] = useState<CheckoutExtras>(() =>
    readCheckoutExtras(cart.metadata as Record<string, unknown> | null)
  )
  const [saveError, setSaveError] = useState(false)
  const valuesRef = useRef(values)
  valuesRef.current = values
  const pending = useRef<Promise<boolean> | null>(null)

  const persist = useCallback(async (next: CheckoutExtras) => {
    const run = (async () => {
      const res = await updateCheckoutExtras({
        heardAbout: next.heardAbout,
        heardAboutSpa: next.heardAboutSpa,
        orderNotes: next.orderNotes,
        newsletterOptIn: next.newsletterOptIn,
        termsAccepted: !!next.termsAcceptedAt,
      }).catch(() => ({ ok: false as const, error: "network" }))
      setSaveError(!res.ok)
      return res.ok
    })()
    pending.current = run
    return run
  }, [])

  /** Mise à jour d'état ; `commit` = enregistrer tout de suite. */
  const update = useCallback(
    (patch: Partial<CheckoutExtras>, commit: boolean) => {
      const next = { ...valuesRef.current, ...patch }
      valuesRef.current = next
      setValues(next)
      if (commit) void persist(next)
    },
    [persist]
  )

  const commit = useCallback(() => persist(valuesRef.current), [persist])

  /** Dernier enregistrement avant la commande : true si tout est sauvegardé. */
  const flush = useCallback(async () => {
    if (pending.current) await pending.current.catch(() => false)
    return persist(valuesRef.current)
  }, [persist])

  const errors = validateCheckoutExtras(values)

  return {
    values,
    errors,
    isValid: !errors.heardAbout && !errors.terms,
    saveError,
    update,
    commit,
    flush,
  }
}

type CheckoutExtrasState = ReturnType<typeof useCheckoutExtras>

const textareaClass =
  "block w-full resize-y bg-transparent border-none py-2.5 text-body text-ink placeholder:text-ink-muted/40 outline-none"

/** Bloc « Informations complémentaires » de l'étape Vérification. */
const CheckoutExtrasFields = ({ state }: { state: CheckoutExtrasState }) => {
  const t = useT()
  const { values, errors, saveError, update, commit } = state
  const [touched, setTouched] = useState({ heardAbout: false, terms: false })

  // Une valeur déjà présente (retour sur la page) = champ considéré visité.
  useEffect(() => {
    setTouched((prev) => ({
      heardAbout: prev.heardAbout || !!values.heardAbout,
      terms: prev.terms || !!values.termsAcceptedAt,
    }))
  }, [])

  const showHeardAboutError = touched.heardAbout && errors.heardAbout
  const showTermsError = touched.terms && errors.terms

  // Phrase CGV : un seul gabarit traduit, le lien s'insère à {link}
  // (ordre des mots libre pour ja/ko/zh/ar).
  const [termsBefore, termsAfter = ""] = t("checkout.extra.terms").split(
    "{link}"
  )

  return (
    <fieldset className="mb-8" data-testid="checkout-extras">
      <legend className="t-eyebrow mb-6">{t("checkout.extra.title")}</legend>

      <div className="grid grid-cols-1 gap-x-6 gap-y-7 small:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          {/* Label rendu ici (htmlFor) : celui de NativeSelect n'est pas
              associé au <select>. Même composant Label → même rendu. */}
          <Label htmlFor={ID.heardAbout}>
            {t("checkout.extra.heardAbout")}
            <span className="text-gold-deep" aria-hidden="true">
              {" "}
              *
            </span>
          </Label>
          <NativeSelect
            id={ID.heardAbout}
            name="heard_about"
            placeholder={t("checkout.extra.heardAboutPlaceholder")}
            required
            value={values.heardAbout}
            onChange={(e) =>
              update(
                { heardAbout: e.target.value as CheckoutExtras["heardAbout"] },
                true
              )
            }
            onBlur={() => setTouched((p) => ({ ...p, heardAbout: true }))}
            aria-invalid={showHeardAboutError || undefined}
            aria-describedby={
              showHeardAboutError ? ID.heardAboutError : undefined
            }
            data-testid="heard-about-select"
          >
            {HEARD_ABOUT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {t(`checkout.extra.heardAbout.${option}`)}
              </option>
            ))}
          </NativeSelect>
          {showHeardAboutError && (
            <p id={ID.heardAboutError} className="t-meta text-danger">
              {t("checkout.extra.heardAboutError")}
            </p>
          )}
        </div>

        {values.heardAbout === HEARD_ABOUT_SPA && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={ID.spa}>
              {t("checkout.extra.heardAboutSpa")} —{" "}
              {t("checkout.extra.optional")}
            </Label>
            <Input
              id={ID.spa}
              name="heard_about_spa"
              label=""
              autoComplete="off"
              maxLength={HEARD_ABOUT_SPA_MAX}
              value={values.heardAboutSpa}
              onChange={(e) => update({ heardAboutSpa: e.target.value }, false)}
              onBlur={() => void commit()}
              data-testid="heard-about-spa-input"
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5 small:col-span-2">
          <Label htmlFor={ID.notes}>
            {t("checkout.extra.orderNotes")} — {t("checkout.extra.optional")}
          </Label>
          <div className="relative flex items-center border-b border-hairline transition-colors duration-200 focus-within:border-gold-soft">
            <textarea
              id={ID.notes}
              name="order_notes"
              rows={3}
              maxLength={ORDER_NOTES_MAX}
              className={textareaClass}
              placeholder={t("checkout.extra.orderNotesPlaceholder")}
              value={values.orderNotes}
              onChange={(e) => update({ orderNotes: e.target.value }, false)}
              onBlur={() => void commit()}
              data-testid="order-notes-input"
            />
          </div>
        </div>

        <div className="flex items-start gap-x-3 small:col-span-2">
          <Checkbox
            id={ID.newsletter}
            name="newsletter_opt_in"
            className="mt-1"
            checked={values.newsletterOptIn}
            onChange={(e) =>
              update({ newsletterOptIn: e.target.checked }, true)
            }
            data-testid="newsletter-checkbox"
          />
          <label htmlFor={ID.newsletter} className="t-body cursor-pointer">
            {t("checkout.extra.newsletter")}
          </label>
        </div>

        <div className="flex flex-col gap-1.5 small:col-span-2">
          <div className="flex items-start gap-x-3">
            <Checkbox
              id={ID.terms}
              name="terms_accepted"
              className="mt-1"
              required
              checked={!!values.termsAcceptedAt}
              onChange={(e) => {
                setTouched((p) => ({ ...p, terms: true }))
                update(
                  {
                    termsAcceptedAt: e.target.checked
                      ? values.termsAcceptedAt || new Date().toISOString()
                      : "",
                  },
                  true
                )
              }}
              onBlur={() => setTouched((p) => ({ ...p, terms: true }))}
              aria-required="true"
              aria-invalid={showTermsError || undefined}
              aria-describedby={showTermsError ? ID.termsError : undefined}
              data-testid="terms-checkbox"
            />
            <label htmlFor={ID.terms} className="t-body cursor-pointer">
              {termsBefore}
              <LocalizedClientLink
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline decoration-1 underline-offset-4 transition-colors duration-200 hover:text-gold-deep hover:decoration-gold-deep"
                data-testid="terms-link"
              >
                {t("checkout.extra.termsLink")}
                <span className="sr-only"> {t("checkout.extra.newTab")}</span>
              </LocalizedClientLink>
              {termsAfter}
              <span className="text-gold-deep" aria-hidden="true">
                {" "}
                *
              </span>
            </label>
          </div>
          {showTermsError && (
            <p id={ID.termsError} className="t-meta text-danger">
              {t("checkout.extra.termsError")}
            </p>
          )}
        </div>
      </div>

      <p className="t-meta mt-6">{t("checkout.extra.requiredHint")}</p>

      {saveError && (
        <p
          id={ID.saveError}
          role="alert"
          className="t-meta mt-4 bg-danger-bg px-4 py-3 text-danger"
        >
          {t("checkout.extra.saveError")}
        </p>
      )}
    </fieldset>
  )
}

export default CheckoutExtrasFields
