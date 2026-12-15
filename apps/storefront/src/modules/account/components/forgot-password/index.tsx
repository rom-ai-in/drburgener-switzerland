"use client"

import { useActionState } from "react"

import { requestPasswordReset } from "@lib/data/customer"
import { useT } from "@lib/i18n"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"

/** Mot de passe oublié — demande du lien de réinitialisation. */
const ForgotPassword = ({
  setCurrentView,
}: {
  setCurrentView: (view: LOGIN_VIEW) => void
}) => {
  const t = useT()
  const [state, formAction] = useActionState(requestPasswordReset, null)

  return (
    <div
      className="flex w-full max-w-md flex-col items-center"
      data-testid="forgot-password-page"
    >
      <span className="t-eyebrow">{t("account.login.eyebrow")}</span>
      <h1 className="mt-4 text-center font-display text-4xl font-light text-ink">
        {t("account.forgot.title")}
      </h1>
      {state?.state === "sent" ? (
        <p
          className="mt-6 w-full border border-hairline bg-ivory p-5 text-center text-sm leading-relaxed text-ink-soft"
          role="status"
          data-testid="forgot-password-sent"
        >
          {t("account.forgot.sent")}
        </p>
      ) : (
        <>
          <p className="mt-3 text-center text-sm leading-relaxed text-ink-soft">
            {t("account.forgot.copy")}
          </p>
          <form className="mt-8 w-full" action={formAction}>
            <Input
              label={t("account.login.email")}
              name="email"
              type="email"
              autoComplete="email"
              required
              data-testid="forgot-email-input"
            />
            <SubmitButton className="mt-8 w-full" data-testid="forgot-submit">
              {t("account.forgot.submit")}
            </SubmitButton>
          </form>
        </>
      )}
      <button
        type="button"
        onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
        className="t-link mt-10"
        data-testid="forgot-back"
      >
        {t("account.forgot.back")}
      </button>
    </div>
  )
}

export default ForgotPassword
