"use client"

import { useEffect } from "react"
import { useFormStatus } from "react-dom"

import useToggleState from "@lib/hooks/use-toggle-state"
import { useT } from "@lib/i18n"
import { Button, clx } from "@modules/common/components/ui"

type AccountInfoProps = {
  label: string
  currentInfo: string | React.ReactNode
  isSuccess?: boolean
  isError?: boolean
  errorMessage?: string
  clearState: () => void
  /** Information consultable seulement (pas de bouton Modifier). */
  readOnly?: boolean
  /** Précision sous la valeur (ex. comment modifier l'e-mail). */
  hint?: string
  children?: React.ReactNode
  "data-testid"?: string
}

/**
 * Ligne d'information du profil : libellé capitales, valeur, bouton
 * Modifier → formulaire dépliant. Les panneaux repliés sont `invisible`
 * (hors tabulation, aucun champ fantôme cliquable sous la ligne suivante).
 */
const AccountInfo = ({
  label,
  currentInfo,
  isSuccess,
  isError,
  clearState,
  errorMessage,
  readOnly = false,
  hint,
  children,
  "data-testid": dataTestid,
}: AccountInfoProps) => {
  const t = useT()
  const { state, close, toggle } = useToggleState()
  const { pending } = useFormStatus()

  const handleToggle = () => {
    clearState()
    setTimeout(() => toggle(), 100)
  }

  useEffect(() => {
    if (isSuccess) {
      close()
    }
  }, [isSuccess, close])

  const panel = (open: boolean | undefined) =>
    clx(
      "transition-[max-height,opacity] duration-300 ease-luxury",
      open
        ? "visible max-h-[1000px] opacity-100"
        : "invisible max-h-0 overflow-hidden opacity-0"
    )

  return (
    <div data-testid={dataTestid}>
      <div className="flex items-start justify-between gap-x-6">
        <div className="flex min-w-0 flex-col gap-y-2">
          <span className="t-label">{label}</span>
          {typeof currentInfo === "string" ? (
            <span
              className="break-words text-body text-ink"
              data-testid="current-info"
            >
              {currentInfo}
            </span>
          ) : (
            currentInfo
          )}
          {hint && <p className="t-meta max-w-md">{hint}</p>}
        </div>
        {!readOnly && (
          <Button
            variant="secondary"
            size="small"
            className="shrink-0"
            onClick={handleToggle}
            type={state ? "reset" : "button"}
            data-testid="edit-button"
            data-active={state}
            aria-expanded={state}
          >
            {state ? t("common.cancel") : t("checkout.edit")}
          </Button>
        )}
      </div>

      {/* Succès */}
      <div className={panel(isSuccess)} data-testid="success-message">
        <p
          role="status"
          className="mt-5 bg-success-bg px-4 py-3 text-meta text-success"
        >
          {t("account.info.updated")}
        </p>
      </div>

      {/* Erreur */}
      <div className={panel(isError)} data-testid="error-message">
        <p role="alert" className="mt-5 bg-danger-bg px-4 py-3 text-meta text-danger">
          {errorMessage || t("account.info.error")}
        </p>
      </div>

      {!readOnly && (
        <div className={panel(state)}>
          <div className="flex flex-col gap-y-8 pt-7">
            <div>{children}</div>
            <div className="flex justify-end">
              <Button
                isLoading={pending}
                className="w-full small:w-auto"
                type="submit"
                data-testid="save-button"
              >
                {t("account.info.save")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AccountInfo
