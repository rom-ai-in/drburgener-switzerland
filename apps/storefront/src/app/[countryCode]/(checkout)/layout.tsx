import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import { getServerT } from "@lib/i18n/server"
import Wordmark from "@modules/layout/components/wordmark"

export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const t = await getServerT()
  return (
    <div className="w-full bg-ivory-paper relative small:min-h-screen">
      <div className="h-[72px] border-b border-hairline bg-ivory-paper">
        <nav className="flex h-full items-center content-container justify-between">
          <LocalizedClientLink
            href="/cart"
            className="group -ml-3 flex min-h-[44px] flex-1 basis-0 items-center gap-x-2 px-3 text-2xs font-medium uppercase tracking-caps text-ink-soft transition-colors hover:text-gold-deep"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90 transition-transform duration-300 group-hover:-translate-x-0.5" size={14} />
            <span className="hidden small:block">
              {t("checkout.backToCart")}
            </span>
            <span className="block small:hidden">
              {t("checkout.back")}
            </span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="flex flex-col items-center leading-none"
            data-testid="store-link"
          >
            <Wordmark since={t("footer.since")} />
          </LocalizedClientLink>
          <div className="flex-1 basis-0" />
        </nav>
      </div>
      <div className="relative" data-testid="checkout-container">{children}</div>
    </div>
  )
}
