import { buttonVariants } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getServerT } from "@lib/i18n/server"

/** Encart connexion (panier invité) — surface teintée, padding canonique. */
const SignInPrompt = async () => {
  const t = await getServerT()
  return (
    <div
      className="panel-quiet flex flex-col gap-y-5 small:flex-row small:items-center small:justify-between small:gap-x-10"
      data-testid="sign-in-prompt"
    >
      <div className="min-w-0">
        <h2 className="font-display text-2xl font-light leading-tight text-ink">
          {t("account.haveAccount")}
        </h2>
        <p className="mt-2 t-body">{t("account.signInBetter")}</p>
      </div>
      <LocalizedClientLink
        href="/account"
        className={buttonVariants({
          variant: "secondary",
          size: "small",
          className: "w-full shrink-0 small:w-auto",
        })}
        data-testid="sign-in-button"
      >
        {t("account.signIn")}
      </LocalizedClientLink>
    </div>
  )
}

export default SignInPrompt
