"use client"

import React from "react"

import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"

import AccountInfo from "../account-info"

type MyInformationProps = {
  customer: HttpTypes.StoreCustomer
}

/**
 * E-mail = identifiant de connexion. L'API Store Medusa ne permet pas de le
 * modifier : l'ancien formulaire affichait un faux « succès » sans rien
 * enregistrer. Ligne consultable + indication pour passer par le conseil
 * client.
 */
const ProfileEmail: React.FC<MyInformationProps> = ({ customer }) => {
  const t = useT()

  return (
    <div className="w-full">
      <AccountInfo
        label={t("account.field.email")}
        currentInfo={customer.email}
        hint={t("account.info.emailHint")}
        readOnly
        clearState={() => {}}
        data-testid="account-email-editor"
      />
    </div>
  )
}

export default ProfileEmail
