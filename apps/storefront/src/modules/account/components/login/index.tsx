import { login } from "@lib/data/customer"
import { useT } from "@lib/i18n"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useActionState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Login = ({ setCurrentView }: Props) => {
  const t = useT()
  const [message, formAction] = useActionState(login, null)

  return (
    <div
      className="flex w-full max-w-md flex-col items-center"
      data-testid="login-page"
    >
      <span className="t-eyebrow">
        {t("account.login.eyebrow")}
      </span>
      <h1 className="t-section-title mt-4 text-center">
        {t("account.login.title")}
      </h1>
      <p className="t-body mt-3 text-center">
        {t("account.login.copy")}
      </p>

      {message?.state === "verification_required" && (
        <div
          className="panel-quiet t-body mb-6 mt-6 w-full text-center"
          data-testid="login-verification-message"
        >
          {t("account.login.verification", { email: message.email })}
        </div>
      )}

      <form className="mt-8 w-full" action={formAction}>
        <div className="flex w-full flex-col gap-y-5">
          <Input
            label={t("account.login.email")}
            name="email"
            type="email"
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <Input
            label={t("account.login.password")}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => setCurrentView(LOGIN_VIEW.FORGOT)}
            className="inline-flex min-h-11 items-center text-sm text-ink-soft underline-offset-4 transition-colors hover:text-gold-deep hover:underline"
            data-testid="forgot-password-link"
          >
            {t("account.forgot.link")}
          </button>
        </div>
        <ErrorMessage
          error={message?.state === "error" ? t("account.login.error") : null}
          data-testid="login-error-message"
        />
        <SubmitButton data-testid="sign-in-button" className="mt-8 w-full">
          {t("account.login.signIn")}
        </SubmitButton>
      </form>

      <span className="mt-8 text-center text-sm text-ink-soft">
        {t("account.login.noAccount")}{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="inline-flex min-h-11 items-center text-gold-deep underline-offset-4 transition-colors hover:text-gold hover:underline"
          data-testid="register-button"
        >
          {t("account.login.createAccount")}
        </button>
      </span>
    </div>
  )
}

export default Login