import { buttonVariants } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getServerT } from "@lib/i18n/server"

/** Panier vide — en-tête de page canonique + CTA unique. */
const EmptyCartMessage = async () => {
  const t = await getServerT()
  return (
    <div
      className="page-header flex min-h-[50vh] flex-col items-start justify-center pb-24 small:pb-32"
      data-testid="empty-cart-message"
    >
      <p className="t-eyebrow">{t("cart.eyebrow")}</p>
      <h1 className="mt-4 t-page-title">{t("cart.title")}</h1>
      <p className="mt-5 max-w-[32rem] t-body">{t("cart.empty.body")}</p>
      <LocalizedClientLink
        href="/store"
        className={buttonVariants({ className: "mt-10" })}
      >
        {t("cart.empty.cta")}
      </LocalizedClientLink>
    </div>
  )
}

export default EmptyCartMessage
