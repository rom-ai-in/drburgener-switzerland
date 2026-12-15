import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"

/**
 * Récapitulatif checkout — même surface que le récapitulatif panier :
 * articles → code promo → totaux. Collant sous l'en-tête en desktop.
 */
const CheckoutSummary = async ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const t = await getServerT()
  return (
    <aside className="mt-12 small:mt-0">
      <div className="panel-quiet small:sticky small:top-8">
        <h2 className="t-block-title">{t("cart.summary")}</h2>
        <div className="mt-4 border-t border-hairline">
          <ItemsPreviewTemplate cart={cart} />
        </div>
        <div className="border-t border-hairline pt-5">
          <DiscountCode cart={cart} />
        </div>
        <div className="mt-5 border-t border-hairline pt-5">
          <CartTotals totals={cart} />
        </div>
      </div>
    </aside>
  )
}

export default CheckoutSummary
