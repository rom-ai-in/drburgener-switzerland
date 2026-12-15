"use client"

import React from "react"

import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"

import AccountInfo from "../account-info"

type MyInformationProps = {
  customer: HttpTypes.StoreCustomer
}

// Composant non monté (la modification passe par « Mot de passe oublié »).
const ProfilePassword: React.FC<MyInformationProps> = ({
  customer: _customer,
}) => {
  const t = useT()
  const [successState, setSuccessState] = React.useState(false)

  // Mise à jour du mot de passe non prise en charge par l'API Store.
  const updatePassword = async () => {}

  const clearState = () => {
    setSuccessState(false)
  }

  return (
    <form action={updatePassword} onReset={() => clearState()} className="w-full">
      <AccountInfo
        label={t("account.login.password")}
        currentInfo={
          <span className="t-meta">{t("account.info.passwordHidden")}</span>
        }
        isSuccess={successState}
        isError={false}
        clearState={clearState}
        data-testid="account-password-editor"
      >
        <div className="grid grid-cols-1 gap-x-6 gap-y-7 small:grid-cols-2">
          <Input
            label={t("account.field.oldPassword")}
            name="old_password"
            required
            type="password"
            autoComplete="current-password"
            data-testid="old-password-input"
          />
          <Input
            label={t("account.field.newPassword")}
            type="password"
            name="new_password"
            required
            autoComplete="new-password"
            data-testid="new-password-input"
          />
          <Input
            label={t("account.field.confirmPassword")}
            type="password"
            name="confirm_password"
            required
            autoComplete="new-password"
            data-testid="confirm-password-input"
          />
        </div>
      </AccountInfo>
    </form>
  )
}

export default ProfilePassword
