import { Module } from "@medusajs/framework/utils"

import ContactRequestModuleService from "./service"

export const CONTACT_REQUEST_MODULE = "contactRequest"

export default Module(CONTACT_REQUEST_MODULE, {
  service: ContactRequestModuleService,
})
