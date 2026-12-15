import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import ExtrasSummary from "@modules/cart/components/extras-summary"
import AdvisorContact from "@modules/common/components/advisor-contact"
import { readGift, readSamples } from "@lib/samples"
import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"

/**
 * Récapitulatif checkout — même surface que le récapitulatif panier :
 * articles → code promo → totaux. Collant sous l'en-tête en desktop.
 */
const CheckoutSummary = async ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const t = await getServerT()
  const metadata = (cart.metadata ?? null) as Record<string, unknown> | null
  const samples = readSamples(metadata)
  const gift = readGift(metadata)
  return (
    <aside className="mt-12 small:mt-0">
      <div className="flex flex-col gap-y-6 small:sticky small:top-8">
      <div className="panel-quiet">
        <h2 className="t-block-title">{t("cart.summary")}</h2>
        <div className="mt-4 border-t border-hairline">
          <ItemsPreviewTemplate cart={cart} />
        </div>
        {(samples.length > 0 || gift.is_gift) && (
          <div className="border-t border-hairline py-5">
            <ExtrasSummary samples={samples} gift={gift} />
          </div>
        )}
        <div className="border-t border-hairline pt-5">
          <DiscountCode cart={cart} />
        </div>
        <div className="mt-5 border-t border-hairline pt-5">
          <CartTotals totals={cart} />
        </div>
      </div>
      <AdvisorContact variant="panel" className="hidden small:block" />
      </div>
    </aside>
  )
}

export default CheckoutSummary
