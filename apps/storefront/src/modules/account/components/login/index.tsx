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
      <span className="text-[0.7rem] font-medium uppercase tracking-[0.28em] text-gold-deep">
        {t("account.login.eyebrow")}
      </span>
      <h1 className="mt-4 text-center font-display text-4xl font-light text-ink">
        {t("account.login.title")}
      </h1>
      <p className="mt-3 text-center text-sm leading-relaxed text-ink-soft">
        {t("account.login.copy")}
      </p>

      {message?.state === "verification_required" && (
        <div
          className="mb-6 mt-6 w-full border border-hairline bg-ivory p-4 text-center text-sm text-ink-soft"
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
            title="Enter a valid email address."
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
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="login-error-message"
        />
        <SubmitButton data-testid="sign-in-button" className="mt-8 w-full">
          {t("account.login.signIn")}
        </SubmitButton>
      </form>

      <span className="mt-8 text-center text-sm text-ink-soft">
        {t("account.login.noAccount")}{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="text-gold-deep underline-offset-4 transition-colors hover:text-gold hover:underline"
          data-testid="register-button"
        >
          {t("account.login.createAccount")}
        </button>
      </span>
    </div>
  )
}

export default Login