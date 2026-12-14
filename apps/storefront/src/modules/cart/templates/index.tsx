import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import Divider from "@modules/common/components/divider"
import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"

const CartTemplate = async ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const itemCount = cart?.items?.length ?? 0
  const t = await getServerT()

  return (
    <div className="py-12 sm:py-16">
      <div className="content-container" data-testid="cart-container">
        {cart?.items?.length ? (
          <>
            <div className="mb-10 sm:mb-14">
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
                {t("cart.eyebrow")}
              </p>
              <h1 className="mt-3 font-display text-4xl font-light tracking-tight text-ink sm:text-5xl">
                {t("cart.title")}
              </h1>
              <p className="mt-2 text-sm text-ink-muted">
                {t("cart.itemsIn", { count: itemCount })}
              </p>
            </div>
            <div className="grid grid-cols-1 small:grid-cols-[1fr_360px] gap-x-40">
              <div className="flex flex-col bg-ivory-paper py-6 gap-y-6">
                {!customer && (
                  <>
                    <SignInPrompt />
                    <Divider />
                  </>
                )}
                <ItemsTemplate cart={cart} />
              </div>
              <div className="relative">
                <div className="flex flex-col gap-y-8 sticky top-12">
                  {cart && cart.region && (
                    <>
                      <div className="bg-ivory-paper py-6">
                        <Summary cart={cart} />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div>
            <EmptyCartMessage />
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate