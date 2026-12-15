"use client"

import { Plus } from "@medusajs/icons"
import { useActionState, useEffect, useState } from "react"

import { addCustomerAddress } from "@lib/data/customer"
import useToggleState from "@lib/hooks/use-toggle-state"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import CountrySelect from "@modules/checkout/components/country-select"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import Modal from "@modules/common/components/modal"
import { Button } from "@modules/common/components/ui"

const AddAddress = ({
  region,
}: {
  region: HttpTypes.StoreRegion
  addresses: HttpTypes.StoreCustomerAddress[]
}) => {
  const t = useT()
  const [successState, setSuccessState] = useState(false)
  const { state, open, close: closeModal } = useToggleState(false)

  const [formState, formAction] = useActionState(addCustomerAddress, {
    success: false,
    error: null,
  } as { success: boolean; error: string | null })

  const close = () => {
    setSuccessState(false)
    closeModal()
  }

  useEffect(() => {
    if (successState) {
      close()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [successState])

  useEffect(() => {
    if (formState.success) {
      setSuccessState(true)
    }
  }, [formState])

  return (
    <>
      <button
        type="button"
        className="group flex h-full min-h-[220px] w-full flex-col justify-between border border-dashed border-hairline bg-ivory-paper p-6 text-left transition-colors duration-200 hover:border-gold-soft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-soft small:p-8"
        onClick={open}
        data-testid="add-address-button"
      >
        <span className="flex flex-col gap-y-2">
          <span className="t-item-title">{t("account.address.new")}</span>
          <span className="t-meta">{t("account.address.newCopy")}</span>
        </span>
        <span className="flex h-11 w-11 items-center justify-center border border-hairline text-ink-soft transition-colors group-hover:border-gold-soft group-hover:text-gold-deep">
          <Plus />
        </span>
      </button>

      <Modal isOpen={state} close={close} data-testid="add-address-modal">
        <Modal.Title>{t("account.address.add")}</Modal.Title>
        <form action={formAction} className="flex min-h-0 flex-col">
          <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-2 pt-6">
            <div className="grid grid-cols-1 gap-x-6 gap-y-7 small:grid-cols-2">
              <Input
                label={t("account.register.firstName")}
                name="first_name"
                required
                autoComplete="given-name"
                data-testid="first-name-input"
              />
              <Input
                label={t("account.register.lastName")}
                name="last_name"
                required
                autoComplete="family-name"
                data-testid="last-name-input"
              />
              <div className="small:col-span-2">
                <Input
                  label={t("checkout.company")}
                  name="company"
                  autoComplete="organization"
                  data-testid="company-input"
                />
              </div>
              <Input
                label={t("checkout.address")}
                name="address_1"
                required
                autoComplete="address-line1"
                data-testid="address-1-input"
              />
              <Input
                label={t("account.field.address2")}
                name="address_2"
                autoComplete="address-line2"
                data-testid="address-2-input"
              />
              <Input
                label={t("checkout.postalCode")}
                name="postal_code"
                required
                autoComplete="postal-code"
                data-testid="postal-code-input"
              />
              <Input
                label={t("checkout.city")}
                name="city"
                required
                autoComplete="address-level2"
                data-testid="city-input"
              />
              <Input
                label={t("account.field.province")}
                name="province"
                autoComplete="address-level1"
                data-testid="state-input"
              />
              <CountrySelect
                label={t("checkout.country")}
                region={region}
                name="country_code"
                required
                autoComplete="country"
                data-testid="country-select"
              />
              <Input
                label={t("account.register.phone")}
                name="phone"
                type="tel"
                autoComplete="tel"
                data-testid="phone-input"
              />
            </div>
            {formState.error && (
              <p
                role="alert"
                className="mt-6 bg-danger-bg px-4 py-3 text-meta text-danger"
                data-testid="address-error"
              >
                {formState.error}
              </p>
            )}
          </div>
          <Modal.Footer>
            <div className="mt-6 flex w-full flex-col-reverse gap-3 xsmall:w-auto xsmall:flex-row">
              <Button
                type="reset"
                variant="secondary"
                onClick={close}
                data-testid="cancel-button"
              >
                {t("common.cancel")}
              </Button>
              <SubmitButton data-testid="save-button">
                {t("common.save")}
              </SubmitButton>
            </div>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  )
}

export default AddAddress
