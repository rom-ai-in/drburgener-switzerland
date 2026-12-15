"use client"

import React, { useActionState, useEffect, useMemo } from "react"

import { addCustomerAddress, updateCustomerAddress } from "@lib/data/customer"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import NativeSelect from "@modules/common/components/native-select"

import AccountInfo from "../account-info"

type MyInformationProps = {
  customer: HttpTypes.StoreCustomer
  regions: HttpTypes.StoreRegion[]
}

const ProfileBillingAddress: React.FC<MyInformationProps> = ({
  customer,
  regions,
}) => {
  const t = useT()
  const regionOptions = useMemo(() => {
    return (
      regions
        ?.map((region) => {
          return region.countries?.map((country) => ({
            value: country.iso_2,
            label: country.display_name,
          }))
        })
        .flat() || []
    )
  }, [regions])

  const [successState, setSuccessState] = React.useState(false)

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  const initialState: Record<string, unknown> = {
    isDefaultBilling: true,
    isDefaultShipping: false,
    error: false,
    success: false,
  }

  if (billingAddress) {
    initialState.addressId = billingAddress.id
  }

  const [state, formAction] = useActionState(
    billingAddress ? updateCustomerAddress : addCustomerAddress,
    initialState
  )

  const clearState = () => {
    setSuccessState(false)
  }

  useEffect(() => {
    setSuccessState(!!state.success)
  }, [state])

  const currentInfo = useMemo(() => {
    if (!billingAddress) {
      return t("account.info.noBilling")
    }

    const country =
      regionOptions?.find(
        (country) => country?.value === billingAddress.country_code
      )?.label || billingAddress.country_code?.toUpperCase()

    return (
      <div className="flex flex-col text-body text-ink" data-testid="current-info">
        <span>
          {billingAddress.first_name} {billingAddress.last_name}
        </span>
        {billingAddress.company && <span>{billingAddress.company}</span>}
        <span>
          {billingAddress.address_1}
          {billingAddress.address_2 ? `, ${billingAddress.address_2}` : ""}
        </span>
        <span>
          {billingAddress.postal_code} {billingAddress.city}
        </span>
        <span>{country}</span>
      </div>
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [billingAddress, regionOptions])

  return (
    <form action={formAction} onReset={() => clearState()} className="w-full">
      <input type="hidden" name="addressId" value={billingAddress?.id} />
      <AccountInfo
        label={t("checkout.billingAddress")}
        currentInfo={currentInfo}
        isSuccess={successState}
        isError={!!state.error}
        clearState={clearState}
        data-testid="account-billing-address-editor"
      >
        <div className="grid grid-cols-1 gap-x-6 gap-y-7 small:grid-cols-2">
          <Input
            label={t("account.register.firstName")}
            name="first_name"
            autoComplete="given-name"
            defaultValue={billingAddress?.first_name || undefined}
            required
            data-testid="billing-first-name-input"
          />
          <Input
            label={t("account.register.lastName")}
            name="last_name"
            autoComplete="family-name"
            defaultValue={billingAddress?.last_name || undefined}
            required
            data-testid="billing-last-name-input"
          />
          <Input
            label={t("checkout.company")}
            name="company"
            autoComplete="organization"
            defaultValue={billingAddress?.company || undefined}
            data-testid="billing-company-input"
          />
          <Input
            label={t("account.register.phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            defaultValue={billingAddress?.phone ?? customer?.phone ?? ""}
            data-testid="billing-phone-input"
          />
          <Input
            label={t("checkout.address")}
            name="address_1"
            autoComplete="address-line1"
            defaultValue={billingAddress?.address_1 || undefined}
            required
            data-testid="billing-address-1-input"
          />
          <Input
            label={t("account.field.address2")}
            name="address_2"
            autoComplete="address-line2"
            defaultValue={billingAddress?.address_2 || undefined}
            data-testid="billing-address-2-input"
          />
          <Input
            label={t("checkout.postalCode")}
            name="postal_code"
            autoComplete="postal-code"
            defaultValue={billingAddress?.postal_code || undefined}
            required
            data-testid="billing-postcal-code-input"
          />
          <Input
            label={t("checkout.city")}
            name="city"
            autoComplete="address-level2"
            defaultValue={billingAddress?.city || undefined}
            required
            data-testid="billing-city-input"
          />
          <Input
            label={t("account.field.province")}
            name="province"
            autoComplete="address-level1"
            defaultValue={billingAddress?.province || undefined}
            data-testid="billing-province-input"
          />
          <NativeSelect
            label={t("checkout.country")}
            placeholder=""
            name="country_code"
            autoComplete="country"
            defaultValue={billingAddress?.country_code || ""}
            required
            data-testid="billing-country-code-select"
          >
            {regionOptions.map((option, i) => {
              return (
                <option key={i} value={option?.value}>
                  {option?.label}
                </option>
              )
            })}
          </NativeSelect>
        </div>
      </AccountInfo>
    </form>
  )
}

export default ProfileBillingAddress
