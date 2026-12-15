"use client"

import { useActionState } from "react"
import Input from "@modules/common/components/input"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { signup } from "@lib/data/customer"
import { useT } from "@lib/i18n"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const t = useT()
  const [message, formAction] = useActionState(signup, null)

  return (
    <div
      className="flex w-full max-w-md flex-col items-center"
      data-testid="register-page"
    >
      <span className="t-eyebrow">
        {t("account.login.eyebrow")}
      </span>
      <h1 className="t-section-title mt-4 text-center">
        {t("account.register.title")}
      </h1>
      <p className="t-body mb-6 mt-3 text-center">
        {t("account.register.copy")}
      </p>
      {message?.state === "verification_required" && (
        <div
          className="panel-quiet t-body mb-4 w-full text-center"
          data-testid="register-verification-message"
        >
          {t("account.register.verification", { email: message.email })}
        </div>
      )}
      <form className="w-full flex flex-col" action={formAction}>
        <div className="flex flex-col w-full gap-y-5">
          <Input
            label={t("account.register.firstName")}
            name="first_name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <Input
            label={t("account.register.lastName")}
            name="last_name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
          <Input
            label={t("account.login.email")}
            name="email"
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <Input
            label={t("account.register.phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            data-testid="phone-input"
          />
          <Input
            label={t("account.login.password")}
            name="password"
            required
            type="password"
            autoComplete="new-password"
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? t("account.register.error") : null}
          data-testid="register-error"
        />
        <span className="mt-6 text-center text-xs leading-5 text-ink-muted">
          {t("account.register.termsAgree")}{" "}
          <LocalizedClientLink
            href="/privacy"
            className="text-gold-deep underline-offset-4 hover:underline"
          >
            {t("policies.privacy.title")}
          </LocalizedClientLink>{" "}
          <LocalizedClientLink
            href="/terms"
            className="text-gold-deep underline-offset-4 hover:underline"
          >
            {t("policies.terms.title")}
          </LocalizedClientLink>
          .
        </span>
        <SubmitButton className="mt-6 w-full" data-testid="register-button">
          {t("account.register.join")}
        </SubmitButton>
      </form>
      <span className="mt-6 text-center text-sm text-ink-soft">
        {t("account.haveAccount")}{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="inline-flex min-h-11 items-center text-gold-deep underline-offset-4 transition-colors hover:text-gold hover:underline"
        >
          {t("account.signIn")}
        </button>
      </span>
    </div>
  )
}

export default Register
