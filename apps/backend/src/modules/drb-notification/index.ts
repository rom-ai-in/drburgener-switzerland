import { ModuleProvider, Modules } from "@medusajs/framework/utils"

import DrbNotificationProviderService from "./service"

export default ModuleProvider(Modules.NOTIFICATION, {
  services: [DrbNotificationProviderService],
})
