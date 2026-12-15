"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { HttpTypes } from "@medusajs/types"
import { revalidateTag } from "next/cache"
import { redirect } from "next/navigation"
import {
  getAuthHeaders,
  getCacheOptions,
  getCacheTag,
  getCartId,
  removeCartId,
  setCartId,
} from "./cookies"
import { getRegion } from "./regions"
import { getLocale } from "./locale-actions"
import {
  type CheckoutExtras,
  isHeardAbout,
  readCheckoutExtras,
  toMetadataPatch,
} from "@lib/util/checkout-extras"
import {
  GIFT_MESSAGE_MAX,
  MAX_SAMPLES,
  SAMPLE_HANDLES,
  type GiftOption,
  type SampleChoice,
  type SampleOption,
  isSampleHandle,
  normalizeGiftMessage,
  readGift,
  readSamples,
} from "@lib/samples"
import { resolveLocale } from "@lib/i18n/server"
import { noDivisionCurrencies } from "@lib/constants"
import { listCartShippingMethods } from "./fulfillment"
import { listProducts } from "./products"

/**
 * Retrieves a cart by its ID. If no ID is provided, it will use the cart ID from the cookies.
 * @param cartId - optional - The ID of the cart to retrieve.
 * @returns The cart object if found, or null if not found.
 */
export async function retrieveCart(cartId?: string, fields?: string) {
  const id = cartId || (await getCartId())
  fields ??=
    "*items, *region, *items.product, *items.variant, *items.thumbnail, *items.metadata, +items.total, *promotions, +shipping_methods.name"

  if (!id) {
    return null
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("carts")),
  }

  return await sdk.client
    .fetch<HttpTypes.StoreCartResponse>(`/store/carts/${id}`, {
      method: "GET",
      query: {
        fields,
      },
      headers,
      next,
      cache: "force-cache",
    })
    .then(({ cart }: { cart: HttpTypes.StoreCart }) => cart)
    .catch(() => null)
}

export async function getOrSetCart(countryCode: string) {
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  let cart = await retrieveCart(undefined, "id,region_id")

  const headers = {
    ...(await getAuthHeaders()),
  }

  if (!cart) {
    const locale = await getLocale()
    const cartResp = await sdk.store.cart.create(
      { region_id: region.id, locale: locale || undefined },
      {},
      headers
    )
    cart = cartResp.cart

    await setCartId(cart.id)

    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag, { expire: 0 })
  }

  if (cart && cart?.region_id !== region.id) {
    await sdk.store.cart.update(cart.id, { region_id: region.id }, {}, headers)
    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag, { expire: 0 })
  }

  return cart
}

export async function updateCart(data: HttpTypes.StoreUpdateCart) {
  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("No existing cart found, please create one before updating")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .update(cartId, data, {}, headers)
    .then(async ({ cart }: { cart: HttpTypes.StoreCart }) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })

      return cart
    })
    .catch(medusaError)
}

/**
 * Enregistre les champs complémentaires du checkout dans `cart.metadata`
 * (recopié dans `order.metadata` à la complétion). Lit d'abord la metadata
 * courante (sans cache) et FUSIONNE : aucune autre clé n'est écrasée.
 * L'horodatage CGV est posé côté serveur à la première acceptation, puis
 * conservé ; décocher le supprime.
 */
export async function updateCheckoutExtras(
  input: Omit<CheckoutExtras, "termsAcceptedAt"> & { termsAccepted: boolean }
): Promise<{ ok: true; termsAcceptedAt: string } | { ok: false; error: string }> {
  try {
    const cartId = await getCartId()

    if (!cartId) {
      throw new Error("No existing cart found when saving checkout details")
    }

    const headers = {
      ...(await getAuthHeaders()),
    }

    const { cart: current } = await sdk.client.fetch<HttpTypes.StoreCartResponse>(
      `/store/carts/${cartId}`,
      {
        method: "GET",
        query: { fields: "id,metadata" },
        headers,
        cache: "no-store",
      }
    )

    const existing = (current?.metadata ?? {}) as Record<string, unknown>
    const previous = readCheckoutExtras(existing)
    const termsAcceptedAt = input.termsAccepted
      ? previous.termsAcceptedAt || new Date().toISOString()
      : ""

    const patch = toMetadataPatch({
      heardAbout: isHeardAbout(input.heardAbout) ? input.heardAbout : "",
      heardAboutSpa: String(input.heardAboutSpa ?? ""),
      orderNotes: String(input.orderNotes ?? ""),
      newsletterOptIn: input.newsletterOptIn === true,
      termsAcceptedAt,
    })

    await updateCart({ metadata: { ...existing, ...patch } })

    return { ok: true, termsAcceptedAt }
  } catch (e: unknown) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
}

export async function addToCart({
  variantId,
  quantity,
  countryCode,
}: {
  variantId: string
  quantity: number
  countryCode: string
}) {
  if (!variantId) {
    throw new Error("Missing variant ID when adding to cart")
  }

  const cart = await getOrSetCart(countryCode)

  if (!cart) {
    throw new Error("Error retrieving or creating cart")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  await sdk.store.cart
    .createLineItem(
      cart.id,
      {
        variant_id: variantId,
        quantity,
      },
      {},
      headers
    )
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function updateLineItem({
  lineId,
  quantity,
}: {
  lineId: string
  quantity: number
}) {
  if (!lineId) {
    throw new Error("Missing lineItem ID when updating line item")
  }

  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("Missing cart ID when updating line item")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  await sdk.store.cart
    .updateLineItem(cartId, lineId, { quantity }, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function deleteLineItem(lineId: string) {
  if (!lineId) {
    throw new Error("Missing lineItem ID when deleting line item")
  }

  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("Missing cart ID when deleting line item")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  await sdk.store.cart
    .deleteLineItem(cartId, lineId, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function setShippingMethod({
  cartId,
  shippingMethodId,
}: {
  cartId: string
  shippingMethodId: string
}) {
  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .addShippingMethod(cartId, { option_id: shippingMethodId }, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function initiatePaymentSession(
  cart: HttpTypes.StoreCart,
  data: HttpTypes.StoreInitializePaymentSession
) {
  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.payment
    .initiatePaymentSession(cart, data, {}, headers)
    .then(async (resp) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })
      return resp
    })
    .catch(medusaError)
}

export async function applyPromotions(codes: string[]) {
  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("No existing cart found")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .update(cartId, { promo_codes: codes }, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function applyGiftCard(code: string) {
  //   const cartId = getCartId()
  //   if (!cartId) return "No cartId cookie found"
  //   try {
  //     await updateCart(cartId, { gift_cards: [{ code }] }).then(() => {
  //       revalidateTag("cart")
  //     })
  //   } catch (error: any) {
  //     throw error
  //   }
}

export async function removeDiscount(code: string) {
  // const cartId = getCartId()
  // if (!cartId) return "No cartId cookie found"
  // try {
  //   await deleteDiscount(cartId, code)
  //   revalidateTag("cart")
  // } catch (error: any) {
  //   throw error
  // }
}

export async function removeGiftCard(
  codeToRemove: string,
  giftCards: any[]
  // giftCards: GiftCard[]
) {
  //   const cartId = getCartId()
  //   if (!cartId) return "No cartId cookie found"
  //   try {
  //     await updateCart(cartId, {
  //       gift_cards: [...giftCards]
  //         .filter((gc) => gc.code !== codeToRemove)
  //         .map((gc) => ({ code: gc.code })),
  //     }).then(() => {
  //       revalidateTag("cart")
  //     })
  //   } catch (error: any) {
  //     throw error
  //   }
}

export async function submitPromotionForm(
  currentState: unknown,
  formData: FormData
) {
  const code = formData.get("code") as string
  try {
    await applyPromotions([code])
  } catch (e: any) {
    return e.message
  }
}

// TODO: Pass a POJO instead of a form entity here
export async function setAddresses(currentState: unknown, formData: FormData) {
  try {
    if (!formData) {
      throw new Error("No form data found when setting addresses")
    }
    const cartId = getCartId()
    if (!cartId) {
      throw new Error("No existing cart found when setting addresses")
    }

    const data = {
      shipping_address: {
        first_name: formData.get("shipping_address.first_name"),
        last_name: formData.get("shipping_address.last_name"),
        address_1: formData.get("shipping_address.address_1"),
        address_2: "",
        company: formData.get("shipping_address.company"),
        postal_code: formData.get("shipping_address.postal_code"),
        city: formData.get("shipping_address.city"),
        country_code: formData.get("shipping_address.country_code"),
        province: formData.get("shipping_address.province"),
        phone: formData.get("shipping_address.phone"),
      },
      email: formData.get("email"),
    } as any

    // Locale du site recopiée dans order.metadata (e-mails backend).
    data.metadata = await mergedCartMetadata({})

    const sameAsBilling = formData.get("same_as_billing")
    if (sameAsBilling === "on") data.billing_address = data.shipping_address

    if (sameAsBilling !== "on")
      data.billing_address = {
        first_name: formData.get("billing_address.first_name"),
        last_name: formData.get("billing_address.last_name"),
        address_1: formData.get("billing_address.address_1"),
        address_2: "",
        company: formData.get("billing_address.company"),
        postal_code: formData.get("billing_address.postal_code"),
        city: formData.get("billing_address.city"),
        country_code: formData.get("billing_address.country_code"),
        province: formData.get("billing_address.province"),
        phone: formData.get("billing_address.phone"),
      }
    await updateCart(data)
  } catch (e: any) {
    return e.message
  }

  redirect(
    `/${formData.get("shipping_address.country_code")}/checkout?step=delivery`
  )
}

/**
 * Places an order for a cart. If no cart ID is provided, it will use the cart ID from the cookies.
 * @param cartId - optional - The ID of the cart to place an order for.
 * @returns The cart object if the order was successful, or null if not.
 */
export async function placeOrder(cartId?: string) {
  const id = cartId || (await getCartId())

  if (!id) {
    throw new Error("No existing cart found when placing an order")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const cartRes = await sdk.store.cart
    .complete(id, {}, headers)
    .then(async (cartRes) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })
      return cartRes
    })
    .catch(medusaError)

  if (cartRes?.type === "order") {
    const countryCode =
      cartRes.order.shipping_address?.country_code?.toLowerCase()

    const orderCacheTag = await getCacheTag("orders")
    revalidateTag(orderCacheTag, { expire: 0 })

    removeCartId()
    redirect(`/${countryCode}/order/${cartRes?.order.id}/confirmed`)
  }

  return cartRes.cart
}

/**
 * Updates the countrycode param and revalidates the regions cache
 * @param regionId
 * @param countryCode
 */
export async function updateRegion(countryCode: string, currentPath: string) {
  const cartId = await getCartId()
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  if (cartId) {
    await updateCart({ region_id: region.id })
    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag, { expire: 0 })
  }

  const regionCacheTag = await getCacheTag("regions")
  revalidateTag(regionCacheTag, { expire: 0 })

  const productsCacheTag = await getCacheTag("products")
  revalidateTag(productsCacheTag, { expire: 0 })

  redirect(`/${countryCode}${currentPath}`)
}

export async function listCartOptions() {
  const cartId = await getCartId()
  const headers = {
    ...(await getAuthHeaders()),
  }
  const next = {
    ...(await getCacheOptions("shippingOptions")),
  }

  return await sdk.client.fetch<{
    shipping_options: HttpTypes.StoreCartShippingOption[]
  }>("/store/shipping-options", {
    query: { cart_id: cartId },
    next,
    headers,
    cache: "force-cache",
  })
}

/* ────────────────────────────────────────────────────────────────────────
 * Metadata panier — échantillons offerts, commande cadeau, locale.
 * Contrat (lu par le backend dans order.metadata) : voir lib/samples.ts.
 * ──────────────────────────────────────────────────────────────────────── */

/** Metadata courante (sans cache) fusionnée avec `patch` + locale du site. */
async function mergedCartMetadata(
  patch: Record<string, unknown>,
  cartId?: string
): Promise<Record<string, unknown>> {
  const id = cartId || (await getCartId())
  if (!id) throw new Error("No existing cart found when updating metadata")

  const { cart: current } = await sdk.client.fetch<HttpTypes.StoreCartResponse>(
    `/store/carts/${id}`,
    {
      method: "GET",
      query: { fields: "id,metadata" },
      headers: { ...(await getAuthHeaders()) },
      cache: "no-store",
    }
  )

  const existing = (current?.metadata ?? {}) as Record<string, unknown>
  return { ...existing, ...patch, locale: await resolveLocale() }
}

type MetadataResult = { ok: true } | { ok: false; error: string }

/** Enregistre les échantillons offerts choisis (≤ 2, handles de la sélection). */
export async function saveCartSamples(
  choices: SampleChoice[]
): Promise<MetadataResult> {
  try {
    const seen = new Set<string>()
    const samples = (Array.isArray(choices) ? choices : [])
      .filter((c) => isSampleHandle(c?.handle) && !seen.has(c.handle) && !!seen.add(c.handle))
      .slice(0, MAX_SAMPLES)
      .map((c) => ({
        handle: c.handle,
        title: String(c.title ?? c.handle).slice(0, 120),
      }))

    await updateCart({ metadata: await mergedCartMetadata({ samples }) })
    return { ok: true }
  } catch (e: unknown) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
}

/** Enregistre l'option cadeau (message ≤ 250 caractères). */
export async function saveCartGift(gift: GiftOption): Promise<MetadataResult> {
  try {
    const message = normalizeGiftMessage(gift?.message).slice(0, GIFT_MESSAGE_MAX)
    const value: GiftOption = gift?.is_gift
      ? { is_gift: true, ...(message ? { message } : {}) }
      : { is_gift: false }

    await updateCart({ metadata: await mergedCartMetadata({ gift: value }) })
    return { ok: true }
  } catch (e: unknown) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
}

/**
 * Produits de la sélection d'échantillons (titre traduit + vignette), dans
 * l'ordre curaté de SAMPLE_HANDLES. Liste vide si l'API est indisponible.
 */
export async function listSampleOptions(regionId: string): Promise<SampleOption[]> {
  try {
    const { response } = await listProducts({
      regionId,
      queryParams: {
        handle: [...SAMPLE_HANDLES],
        limit: SAMPLE_HANDLES.length,
        fields: "id,handle,title,thumbnail",
      } as unknown as HttpTypes.StoreProductListParams,
    })
    const byHandle = new Map(response.products.map((p) => [p.handle, p]))
    return SAMPLE_HANDLES.flatMap((handle) => {
      const p = byHandle.get(handle)
      return p
        ? [{ handle, title: p.title ?? handle, thumbnail: p.thumbnail ?? null }]
        : []
    })
  } catch {
    return []
  }
}

/**
 * Échantillons + cadeau d'une commande. L'API Store n'expose pas
 * `order.metadata` : on relit la metadata du panier d'origine (lien
 * commande → panier), identique à celle recopiée dans la commande.
 */
export async function retrieveOrderExtras(
  orderId: string
): Promise<{ samples: SampleChoice[]; gift: GiftOption }> {
  const empty = { samples: [], gift: { is_gift: false } }
  try {
    const headers = { ...(await getAuthHeaders()) }
    const { order } = await sdk.client.fetch<{
      order: { id: string; cart?: { id?: string } | null }
    }>(`/store/orders/${orderId}`, {
      method: "GET",
      query: { fields: "id,cart.id" },
      headers,
      cache: "no-store",
    })
    const cartId = order?.cart?.id
    if (!cartId) return empty
    const { cart } = await sdk.client.fetch<HttpTypes.StoreCartResponse>(
      `/store/carts/${cartId}`,
      {
        method: "GET",
        query: { fields: "id,metadata" },
        headers,
        cache: "no-store",
      }
    )
    const metadata = (cart?.metadata ?? null) as Record<string, unknown> | null
    return { samples: readSamples(metadata), gift: readGift(metadata) }
  } catch {
    return empty
  }
}

/* ────────────────────────────────────────────────────────────────────────
 * Stripe Express Checkout (Apple Pay / Google Pay / PayPal) — actions
 * appelées par modules/checkout/components/express-checkout.
 * Montants renvoyés en unités MINEURES (format Stripe).
 * ──────────────────────────────────────────────────────────────────────── */

const toMinor = (amount: number | null | undefined, currency: string) =>
  Math.round(
    (amount ?? 0) *
      (noDivisionCurrencies.includes(currency.toLowerCase()) ? 1 : 100)
  )

export type ExpressRate = {
  id: string
  name: string
  code: string
  amount: number
}

export type ExpressQuote = {
  ok: boolean
  total: number
  rates: ExpressRate[]
  selectedRateId: string | null
}

async function expressQuote(cartId: string): Promise<ExpressQuote> {
  const cart = await retrieveCart(cartId, "id,total,currency_code,*shipping_methods")
  const currency = cart?.currency_code ?? "chf"
  const options = (await listCartShippingMethods(cartId)) ?? []
  const rates = options
    .filter(
      (o) =>
        (o as unknown as { service_zone?: { fulfillment_set?: { type?: string } } })
          .service_zone?.fulfillment_set?.type !== "pickup"
    )
    .map((o) => ({
      id: o.id,
      name: o.name ?? "",
      code: (o as unknown as { type?: { code?: string } }).type?.code ?? "",
      amount: toMinor(o.amount, currency),
    }))
  return {
    ok: true,
    total: toMinor(cart?.total, currency),
    rates,
    selectedRateId: cart?.shipping_methods?.at(-1)?.shipping_option_id ?? null,
  }
}

/**
 * Adresse partielle fournie par le portefeuille (ville, NPA, pays) :
 * fusionnée à l'adresse existante, puis 1re option de livraison posée
 * par défaut si aucune n'est choisie. Renvoie options + total à jour.
 */
export async function updateExpressShippingAddress(address: {
  city?: string
  state?: string
  postal_code?: string
  country?: string
}): Promise<ExpressQuote> {
  const fail: ExpressQuote = { ok: false, total: 0, rates: [], selectedRateId: null }
  try {
    const cartId = await getCartId()
    if (!cartId) return fail
    const cart = await retrieveCart(cartId, "id,*shipping_address,*region.countries,*shipping_methods")
    const country = (address.country ?? "").toLowerCase()
    const allowed = cart?.region?.countries?.map((c) => c.iso_2) ?? []
    if (!country || (allowed.length && !allowed.includes(country))) return fail

    const prev = cart?.shipping_address
    await updateCart({
      shipping_address: {
        first_name: prev?.first_name ?? "",
        last_name: prev?.last_name ?? "",
        address_1: prev?.address_1 ?? "",
        address_2: prev?.address_2 ?? "",
        company: prev?.company ?? "",
        phone: prev?.phone ?? "",
        city: address.city ?? "",
        province: address.state ?? "",
        postal_code: address.postal_code ?? "",
        country_code: country,
      },
    })

    let quote = await expressQuote(cartId)
    if (quote.rates.length && !quote.rates.some((r) => r.id === quote.selectedRateId)) {
      await setShippingMethod({ cartId, shippingMethodId: quote.rates[0].id })
      quote = await expressQuote(cartId)
    }
    return quote
  } catch {
    return fail
  }
}

/** Option de livraison choisie dans la feuille de paiement. */
export async function setExpressShippingRate(optionId: string): Promise<ExpressQuote> {
  try {
    const cartId = await getCartId()
    if (!cartId) throw new Error("no cart")
    await setShippingMethod({ cartId, shippingMethodId: optionId })
    return await expressQuote(cartId)
  } catch {
    return { ok: false, total: 0, rates: [], selectedRateId: null }
  }
}

type WalletAddress = {
  line1?: string | null
  line2?: string | null
  city?: string | null
  state?: string | null
  postal_code?: string | null
  country?: string | null
}

const splitName = (name?: string | null) => {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)
  return {
    first_name: parts.slice(0, -1).join(" ") || parts[0] || "",
    last_name: parts.length > 1 ? parts[parts.length - 1] : "",
  }
}

const toCartAddress = (
  name: string | null | undefined,
  a: WalletAddress | null | undefined,
  phone?: string | null
) => ({
  ...splitName(name),
  address_1: a?.line1 ?? "",
  address_2: a?.line2 ?? "",
  city: a?.city ?? "",
  province: a?.state ?? "",
  postal_code: a?.postal_code ?? "",
  country_code: (a?.country ?? "").toLowerCase(),
  phone: phone ?? "",
})

/**
 * Confirmation portefeuille : e-mail + adresses du portefeuille posés sur le
 * panier, option de livraison vérifiée, session de paiement Stripe initiée.
 * Renvoie le client_secret à confirmer avec stripe.confirmPayment.
 */
export async function prepareExpressPayment(details: {
  email?: string | null
  name?: string | null
  phone?: string | null
  billingAddress?: WalletAddress | null
  shippingName?: string | null
  shippingAddress?: WalletAddress | null
  shippingRateId?: string | null
  providerId?: string
}): Promise<
  | { ok: true; clientSecret: string; amount: number; cartId: string }
  | { ok: false; error: string }
> {
  try {
    const cartId = await getCartId()
    if (!cartId) throw new Error("No existing cart found")

    const shipping = toCartAddress(
      details.shippingName || details.name,
      details.shippingAddress ?? details.billingAddress,
      details.phone
    )
    const billing = details.billingAddress?.line1
      ? toCartAddress(details.name, details.billingAddress, details.phone)
      : shipping

    // Paiement express = acceptation des CGV affichée sous les boutons
    // (même horodatage serveur que la case du formulaire).
    const metadata = await mergedCartMetadata({}, cartId)
    if (!metadata.terms_accepted_at) {
      metadata.terms_accepted_at = new Date().toISOString()
    }

    await updateCart({
      ...(details.email ? { email: details.email } : {}),
      shipping_address: shipping,
      billing_address: billing,
      metadata,
    })

    if (details.shippingRateId) {
      const current = await retrieveCart(cartId, "id,*shipping_methods")
      if (current?.shipping_methods?.at(-1)?.shipping_option_id !== details.shippingRateId) {
        await setShippingMethod({ cartId, shippingMethodId: details.shippingRateId })
      }
    }

    const cart = await retrieveCart(cartId)
    if (!cart) throw new Error("Cart not found")

    const providerId = details.providerId || "pp_stripe_stripe"
    const resp = await initiatePaymentSession(cart, { provider_id: providerId })
    const session = resp?.payment_collection?.payment_sessions?.find(
      (s) => s.provider_id === providerId
    )
    const clientSecret = session?.data?.client_secret as string | undefined
    if (!clientSecret) throw new Error("Stripe client secret missing")

    return {
      ok: true,
      clientSecret,
      amount: toMinor(cart.total, cart.currency_code),
      cartId,
    }
  } catch (e: unknown) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
}

/** Annulation de la feuille de paiement : adresse d'origine restaurée. */
export async function restoreExpressShippingAddress(
  address: HttpTypes.StoreCartAddress | null
): Promise<void> {
  try {
    if (!address) return
    await updateCart({
      shipping_address: {
        first_name: address.first_name ?? "",
        last_name: address.last_name ?? "",
        address_1: address.address_1 ?? "",
        address_2: address.address_2 ?? "",
        company: address.company ?? "",
        phone: address.phone ?? "",
        city: address.city ?? "",
        province: address.province ?? "",
        postal_code: address.postal_code ?? "",
        country_code: address.country_code ?? "",
      },
    })
  } catch {
    /* sans effet : l'adresse se ressaisit dans le formulaire */
  }
}
