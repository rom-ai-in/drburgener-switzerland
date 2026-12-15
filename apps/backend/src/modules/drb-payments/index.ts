import { ModuleProvider, Modules } from "@medusajs/framework/utils"

import BankTransferProviderService from "./bank-transfer"

/** Fournisseurs de paiement maison (sans clé tierce). */
export default ModuleProvider(Modules.PAYMENT, {
  services: [BankTransferProviderService],
})
