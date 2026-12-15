"use client"
import { setAddresses } from "@lib/data/cart"
import useToggleState from "@lib/hooks/use-toggle-state"
import compareAddresses from "@lib/util/compare-addresses"
import { CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState } from "react"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import { SubmitButton } from "../submit-button"
import { useT } from "@lib/i18n"

const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const t = useT()
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const step = searchParams.get("step")
  // Sans ?step : toutes les sections restent OUVERTES (champs visibles —
  // standard luxe). Avec ?step : flux guidé, une section à la fois.
  const isOpen = step ? step === "address" : true

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address")
  }

  const [message, formAction] = useActionState(setAddresses, null)

  return (
    <div className="border-t border-hairline pt-8 first:border-t-0 first:pt-0 peer-data-[ready=true]:border-t-0 peer-data-[ready=true]:pt-0">
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className="t-block-title flex flex-row items-baseline gap-x-2"
        >
          {t("checkout.shippingAddress")}
          {!isOpen && <CheckCircleSolid />}
        </Heading>
        {!isOpen && cart?.shipping_address && (
          <Text>
            <button
              onClick={handleEdit}
              className="t-action"
              data-testid="edit-address-button"
            >
              {t("checkout.edit")}
            </button>
          </Text>
        )}
      </div>
      {isOpen ? (
        <form action={formAction}>
          <div className="pb-8">
            <ShippingAddress
              customer={customer}
              checked={sameAsBilling}
              onChange={toggleSameAsBilling}
              cart={cart}
            />

            {!sameAsBilling && (
              <div>
                <Heading
                  level="h2"
                  className="t-block-title pb-6 pt-8"
                >
                  {t("checkout.billingAddress")}
                </Heading>

                <BillingAddress cart={cart} />
              </div>
            )}
            <SubmitButton className="mt-6" data-testid="submit-address-button">
              {t("checkout.continueToDelivery")}
            </SubmitButton>
            <ErrorMessage error={message} data-testid="address-error-message" />
          </div>
        </form>
      ) : (
        <div>
          <div className="text-sm">
            {cart && cart.shipping_address ? (
              <div className="flex items-start">
                <div className="grid w-full grid-cols-1 gap-6 xsmall:grid-cols-2 small:grid-cols-3">
                  <div
                    className="flex min-w-0 flex-col"
                    data-testid="shipping-address-summary"
                  >
                    <Text className="t-label mb-2">
                      {t("checkout.shippingAddress")}
                    </Text>
                    <Text className="text-sm text-ink-soft">
                      {cart.shipping_address.first_name}{" "}
                      {cart.shipping_address.last_name}
                    </Text>
                    <Text className="text-sm text-ink-soft">
                      {cart.shipping_address.address_1}{" "}
                      {cart.shipping_address.address_2}
                    </Text>
                    <Text className="text-sm text-ink-soft">
                      {cart.shipping_address.postal_code},{" "}
                      {cart.shipping_address.city}
                    </Text>
                    <Text className="text-sm text-ink-soft">
                      {cart.shipping_address.country_code?.toUpperCase()}
                    </Text>
                  </div>

                  <div
                    className="flex min-w-0 flex-col"
                    data-testid="shipping-contact-summary"
                  >
                    <Text className="t-label mb-2">
                      {t("checkout.contact")}
                    </Text>
                    <Text className="text-sm text-ink-soft">
                      {cart.shipping_address.phone}
                    </Text>
                    <Text className="text-sm text-ink-soft">
                      {cart.email}
                    </Text>
                  </div>

                  <div
                    className="flex min-w-0 flex-col"
                    data-testid="billing-address-summary"
                  >
                    <Text className="t-label mb-2">
                      {t("checkout.billingAddress")}
                    </Text>

                    {sameAsBilling ? (
                      <Text className="text-sm text-ink-soft">
                        {t("checkout.sameAsShipping")}
                      </Text>
                    ) : (
                      <>
                        <Text className="text-sm text-ink-soft">
                          {cart.billing_address?.first_name}{" "}
                          {cart.billing_address?.last_name}
                        </Text>
                        <Text className="text-sm text-ink-soft">
                          {cart.billing_address?.address_1}{" "}
                          {cart.billing_address?.address_2}
                        </Text>
                        <Text className="text-sm text-ink-soft">
                          {cart.billing_address?.postal_code},{" "}
                          {cart.billing_address?.city}
                        </Text>
                        <Text className="text-sm text-ink-soft">
                          {cart.billing_address?.country_code?.toUpperCase()}
                        </Text>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <Spinner />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Addresses
