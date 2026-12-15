import { listCartShippingMethods } from "@lib/data/fulfillment"
import { listSampleOptions } from "@lib/data/cart"
import ExpressCheckout from "@modules/checkout/components/express-checkout"
import { listCartPaymentMethods } from "@lib/data/payment"
import { HttpTypes } from "@medusajs/types"
import TrackView from "@lib/analytics/track-view"
import { cartPayload } from "@lib/analytics/line-items"
import Addresses from "@modules/checkout/components/addresses"
import Payment from "@modules/checkout/components/payment"
import Review from "@modules/checkout/components/review"
import Shipping from "@modules/checkout/components/shipping"

export default async function CheckoutForm({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) {
  if (!cart) {
    return null
  }

  const shippingMethods = await listCartShippingMethods(cart.id)
  const paymentMethods = await listCartPaymentMethods(cart.region?.id ?? "")

  if (!shippingMethods || !paymentMethods) {
    return null
  }

  const sampleOptions = cart.items?.length
    ? await listSampleOptions(cart.region_id ?? cart.region?.id ?? "")
    : []

  // Stripe Express Checkout : seulement si la clé publique est posée ET que
  // la région propose le fournisseur Stripe (sinon rien n'est rendu).
  const expressProvider = process.env.NEXT_PUBLIC_STRIPE_KEY
    ? paymentMethods.find((p) => p.id === "pp_stripe_stripe")?.id
    : undefined

  return (
    <div className="w-full grid grid-cols-1 gap-y-8">
      <TrackView
        event="begin_checkout"
        payload={cartPayload(cart)}
        dedupeKey={cart.id}
      />
      {expressProvider && (cart.items?.length ?? 0) > 0 && (
        <ExpressCheckout
          cart={cart}
          providerId={expressProvider}
          shippingOptions={shippingMethods}
        />
      )}

      <Addresses cart={cart} customer={customer} />

      <Shipping cart={cart} availableShippingMethods={shippingMethods} />

      <Payment cart={cart} availablePaymentMethods={paymentMethods} />

      <Review cart={cart} sampleOptions={sampleOptions} />
    </div>
  )
}
