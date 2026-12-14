import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import { getServerT } from "@lib/i18n/server"

export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const t = await getServerT()
  return (
    <div className="w-full bg-ivory-paper relative small:min-h-screen">
      <div className="h-16 bg-ivory-paper border-b border-ink/10">
        <nav className="flex h-full items-center content-container justify-between">
          <LocalizedClientLink
            href="/cart"
            className="text-small-semi text-ink flex items-center gap-x-2 uppercase flex-1 basis-0"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" size={16} />
            <span className="mt-px hidden small:block text-sm text-ink-soft hover:text-ink">
              {t("checkout.backToCart")}
            </span>
            <span className="mt-px block small:hidden text-sm text-ink-soft hover:text-ink">
              {t("checkout.back")}
            </span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="text-xl text-ink-soft hover:text-ink uppercase font-display tracking-widest"
            data-testid="store-link"
          >
            Dr Burgener
          </LocalizedClientLink>
          <div className="flex-1 basis-0" />
        </nav>
      </div>
      <div className="relative" data-testid="checkout-container">{children}</div>
    </div>
  )
}
