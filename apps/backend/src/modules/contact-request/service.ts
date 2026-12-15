import { MedusaService } from "@medusajs/framework/utils"

import ContactRequest from "./models/contact-request"

class ContactRequestModuleService extends MedusaService({ ContactRequest }) {}

export default ContactRequestModuleService
