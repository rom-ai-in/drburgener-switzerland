import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import SamplesChooser from "../components/samples-chooser"
import GiftOptionField from "../components/gift-option"
import AdvisorContact from "@modules/common/components/advisor-contact"
import { listSampleOptions } from "@lib/data/cart"
import { filterSampleOptions, readGift, readSamples } from "@lib/samples"
import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import TrackView from "@lib/analytics/track-view"
import { cartPayload } from "@lib/analytics/line-items"

const CartTemplate = async ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const itemCount =
    cart?.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0
  const t = await getServerT()
  const sampleOptions =
    cart?.items?.length && cart.region_id
      ? await listSampleOptions(cart.region_id)
      : []
  const metadata = (cart?.metadata ?? null) as Record<string, unknown> | null

  return (
    <div className="content-container" data-testid="cart-container">
      {cart?.items?.length ? (
        <>
          <TrackView
            event="view_cart"
            payload={cartPayload(cart)}
            dedupeKey={`${cart.id}:${itemCount}`}
          />
          <header className="page-header">
            <p className="t-eyebrow">{t("cart.eyebrow")}</p>
            <h1 className="mt-4 t-page-title">{t("cart.title")}</h1>
            <p className="mt-3 t-meta">
              {t("cart.itemsIn", { count: itemCount })}
            </p>
          </header>
          <div className="grid grid-cols-1 gap-y-12 pb-16 small:grid-cols-[minmax(0,1fr)_400px] small:gap-x-16 small:pb-24">
            <div className="flex min-w-0 flex-col gap-y-10">
              <ItemsTemplate cart={cart} />
              <div className="flex flex-col">
                <SamplesChooser
                  options={filterSampleOptions(
                    sampleOptions,
                    cart.items.map((i) => i.product_handle),
                    readSamples(metadata)
                  )}
                  selected={readSamples(metadata)}
                />
                <GiftOptionField gift={readGift(metadata)} />
              </div>
              {!customer && <SignInPrompt />}
            </div>
            <aside className="relative">
              <div className="flex flex-col gap-y-6 small:sticky small:top-32">
                {cart.region && <Summary cart={cart} />}
                <AdvisorContact variant="panel" />
              </div>
            </aside>
          </div>
        </>
      ) : (
        <EmptyCartMessage />
      )}
    </div>
  )
}

export default CartTemplate
