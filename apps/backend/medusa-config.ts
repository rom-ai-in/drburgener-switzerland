import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

/**
 * Paiements :
 *  - pp_system_default        : paiement sur facture (toujours présent)
 *  - pp_bank-transfer_drb     : virement bancaire / QR-facture (module maison)
 *  - pp_stripe_stripe         : cartes, Apple Pay, Google Pay, TWINT… — activé
 *                               automatiquement dès que STRIPE_API_KEY est défini
 */
const paymentProviders: { resolve: string; id: string; options?: Record<string, unknown> }[] = [
  { resolve: './src/modules/drb-payments', id: 'drb' },
]
if (process.env.STRIPE_API_KEY) {
  paymentProviders.push({
    resolve: '@medusajs/medusa/payment-stripe',
    id: 'stripe',
    options: {
      apiKey: process.env.STRIPE_API_KEY,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
      capture: true,
      automaticPaymentMethods: true,
    },
  })
}

module.exports = defineConfig({
  // Storefront-first demo: serve the API only. Re-enable the admin dashboard
  // later with `medusa develop` (or a proper admin production build).
  admin: { disable: true },
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    }
  },
  modules: [
    // Demandes du formulaire de contact guidé (/[cc]/contact)
    { resolve: './src/modules/contact-request' },
    {
      resolve: '@medusajs/medusa/payment',
      options: { providers: paymentProviders },
    },
  ],
})
