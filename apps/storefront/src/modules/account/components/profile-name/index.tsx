"use client"

import React, { useActionState, useEffect } from "react"

import { updateCustomer } from "@lib/data/customer"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"

import AccountInfo from "../account-info"

type MyInformationProps = {
  customer: HttpTypes.StoreCustomer
}

const ProfileName: React.FC<MyInformationProps> = ({ customer }) => {
  const t = useT()
  const [successState, setSuccessState] = React.useState(false)

  const updateCustomerName = async (
    _currentState: Record<string, unknown>,
    formData: FormData
  ) => {
    const customer = {
      first_name: formData.get("first_name") as string,
      last_name: formData.get("last_name") as string,
    }

    try {
      await updateCustomer(customer)
      return { success: true, error: null }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }

  const [state, formAction] = useActionState(updateCustomerName, {
    error: null as string | null,
    success: false,
  })

  const clearState = () => {
    setSuccessState(false)
  }

  useEffect(() => {
    setSuccessState(state.success)
  }, [state])

  const fullName = [customer.first_name, customer.last_name]
    .filter(Boolean)
    .join(" ")

  return (
    <form action={formAction} className="w-full">
      <AccountInfo
        label={t("account.field.name")}
        currentInfo={fullName || t("account.info.notProvided")}
        isSuccess={successState}
        isError={!!state?.error}
        clearState={clearState}
        data-testid="account-name-editor"
      >
        <div className="grid grid-cols-1 gap-x-6 gap-y-7 small:grid-cols-2">
          <Input
            label={t("account.register.firstName")}
            name="first_name"
            required
            autoComplete="given-name"
            defaultValue={customer.first_name ?? ""}
            data-testid="first-name-input"
          />
          <Input
            label={t("account.register.lastName")}
            name="last_name"
            required
            autoComplete="family-name"
            defaultValue={customer.last_name ?? ""}
            data-testid="last-name-input"
          />
        </div>
      </AccountInfo>
    </form>
  )
}

export default ProfileName
