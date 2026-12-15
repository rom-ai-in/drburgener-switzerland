"use client"

import { PencilSquare as Edit, Trash } from "@medusajs/icons"
import React, { useActionState, useEffect, useState } from "react"

import {
  deleteCustomerAddress,
  updateCustomerAddress,
} from "@lib/data/customer"
import useToggleState from "@lib/hooks/use-toggle-state"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import CountrySelect from "@modules/checkout/components/country-select"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import Modal from "@modules/common/components/modal"
import { Button, clx } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"

type EditAddressProps = {
  region: HttpTypes.StoreRegion
  address: HttpTypes.StoreCustomerAddress
  isActive?: boolean
}

const ACTION_CLASS =
  "inline-flex min-h-11 items-center gap-x-2 text-xs font-medium uppercase tracking-caps text-ink-soft transition-colors duration-200 hover:text-gold-deep focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-soft disabled:opacity-40"

const EditAddress: React.FC<EditAddressProps> = ({
  region,
  address,
  isActive = false,
}) => {
  const t = useT()
  const [removing, setRemoving] = useState(false)
  const [successState, setSuccessState] = useState(false)
  const { state, open, close: closeModal } = useToggleState(false)

  const [formState, formAction] = useActionState(updateCustomerAddress, {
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

  const removeAddress = async () => {
    setRemoving(true)
    await deleteCustomerAddress(address.id)
    setRemoving(false)
  }

  const countryName =
    region.countries?.find((c) => c.iso_2 === address.country_code)
      ?.display_name || address.country_code?.toUpperCase()

  return (
    <>
      <div
        className={clx(
          "panel flex h-full min-h-[220px] w-full flex-col justify-between gap-y-6 transition-colors",
          { "border-ink": isActive }
        )}
        data-testid="address-container"
      >
        <div className="flex min-w-0 flex-col gap-y-3">
          <h2 className="t-item-title break-words" data-testid="address-name">
            {address.first_name} {address.last_name}
          </h2>
          <div className="t-body flex flex-col break-words">
            {address.company && (
              <span data-testid="address-company">{address.company}</span>
            )}
            <span data-testid="address-address">
              {address.address_1}
              {address.address_2 && <span>, {address.address_2}</span>}
            </span>
            <span data-testid="address-postal-city">
              {address.postal_code} {address.city}
            </span>
            <span data-testid="address-province-country">
              {address.province && `${address.province}, `}
              {countryName}
            </span>
            {address.phone && <span className="t-meta mt-2">{address.phone}</span>}
          </div>
        </div>
        <div className="flex items-center gap-x-6 border-t border-hairline pt-4">
          <button
            type="button"
            className={ACTION_CLASS}
            onClick={open}
            data-testid="address-edit-button"
          >
            <Edit />
            {t("checkout.edit")}
          </button>
          <button
            type="button"
            className={ACTION_CLASS}
            onClick={removeAddress}
            disabled={removing}
            data-testid="address-delete-button"
          >
            {removing ? <Spinner /> : <Trash />}
            {t("account.address.remove")}
          </button>
        </div>
      </div>

      <Modal isOpen={state} close={close} data-testid="edit-address-modal">
        <Modal.Title>{t("account.address.edit")}</Modal.Title>
        <form action={formAction} className="flex min-h-0 flex-col">
          <input type="hidden" name="addressId" value={address.id} />
          <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-2 pt-6">
            <div className="grid grid-cols-1 gap-x-6 gap-y-7 small:grid-cols-2">
              <Input
                label={t("account.register.firstName")}
                name="first_name"
                required
                autoComplete="given-name"
                defaultValue={address.first_name || undefined}
                data-testid="first-name-input"
              />
              <Input
                label={t("account.register.lastName")}
                name="last_name"
                required
                autoComplete="family-name"
                defaultValue={address.last_name || undefined}
                data-testid="last-name-input"
              />
              <div className="small:col-span-2">
                <Input
                  label={t("checkout.company")}
                  name="company"
                  autoComplete="organization"
                  defaultValue={address.company || undefined}
                  data-testid="company-input"
                />
              </div>
              <Input
                label={t("checkout.address")}
                name="address_1"
                required
                autoComplete="address-line1"
                defaultValue={address.address_1 || undefined}
                data-testid="address-1-input"
              />
              <Input
                label={t("account.field.address2")}
                name="address_2"
                autoComplete="address-line2"
                defaultValue={address.address_2 || undefined}
                data-testid="address-2-input"
              />
              <Input
                label={t("checkout.postalCode")}
                name="postal_code"
                required
                autoComplete="postal-code"
                defaultValue={address.postal_code || undefined}
                data-testid="postal-code-input"
              />
              <Input
                label={t("checkout.city")}
                name="city"
                required
                autoComplete="address-level2"
                defaultValue={address.city || undefined}
                data-testid="city-input"
              />
              <Input
                label={t("account.field.province")}
                name="province"
                autoComplete="address-level1"
                defaultValue={address.province || undefined}
                data-testid="state-input"
              />
              <CountrySelect
                label={t("checkout.country")}
                region={region}
                name="country_code"
                required
                autoComplete="country"
                defaultValue={address.country_code || undefined}
                data-testid="country-select"
              />
              <Input
                label={t("account.register.phone")}
                name="phone"
                type="tel"
                autoComplete="tel"
                defaultValue={address.phone || undefined}
                data-testid="phone-input"
              />
            </div>
            {formState.error && (
              <p
                role="alert"
                className="mt-6 bg-danger-bg px-4 py-3 text-meta text-danger"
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

export default EditAddress
