import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"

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

  return (
    <div className="content-container" data-testid="cart-container">
      {cart?.items?.length ? (
        <>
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
              {!customer && <SignInPrompt />}
            </div>
            <aside className="relative">
              <div className="small:sticky small:top-32">
                {cart.region && <Summary cart={cart} />}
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
