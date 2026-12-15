"use client"

import { useActionState } from "react"

import { completePasswordReset } from "@lib/data/customer"
import { useT } from "@lib/i18n"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { buttonVariants } from "@modules/common/components/ui"

/** Réinitialisation du mot de passe depuis le lien reçu par e-mail. */
export default function ResetPasswordForm({
  token,
  email,
}: {
  token: string
  email: string
}) {
  const t = useT()
  const [state, formAction] = useActionState(completePasswordReset, null)
  const invalidLink = !token || !email

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center" data-testid="reset-password-page">
      <span className="t-eyebrow">{t("account.login.eyebrow")}</span>
      <h1 className="mt-4 text-center font-display text-4xl font-light text-ink">
        {t("account.reset.title")}
      </h1>

      {state?.state === "done" ? (
        <>
          <p className="mt-6 text-center text-sm leading-relaxed text-ink-soft" role="status">
            {t("account.reset.success")}
          </p>
          <LocalizedClientLink
            href="/account"
            className={buttonVariants({ size: "large", className: "mt-10 w-full" })}
          >
            {t("account.reset.signIn")}
          </LocalizedClientLink>
        </>
      ) : invalidLink ? (
        <p className="mt-6 text-center text-sm text-danger" role="alert">
          {t("account.reset.invalid")}
        </p>
      ) : (
        <>
          <p className="mt-3 text-center text-sm leading-relaxed text-ink-soft">
            {t("account.reset.copy")}
          </p>
          <form className="mt-8 flex w-full flex-col gap-y-5" action={formAction}>
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="email" value={email} />
            <Input
              label={t("account.reset.password")}
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              data-testid="reset-password-input"
            />
            <Input
              label={t("account.reset.confirm")}
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              data-testid="reset-confirm-input"
            />
            {state?.state === "error" && (
              <p className="text-sm text-danger" role="alert" data-testid="reset-error">
                {state.code === "mismatch"
                  ? t("account.reset.mismatch")
                  : t("account.reset.invalid")}
              </p>
            )}
            <SubmitButton className="mt-3 w-full" data-testid="reset-submit">
              {t("account.reset.submit")}
            </SubmitButton>
          </form>
        </>
      )}
    </div>
  )
}
