"use client"

import { convertToLocale } from "@lib/util/money"
import { CheckCircleSolid, XMark } from "@medusajs/icons"
import {
  HttpTypes,
  StoreCart,
  StoreCartShippingOption,
  StorePrice,
} from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, clx } from "@modules/common/components/ui"
import { useState } from "react"
import { useT } from "@lib/i18n"
import { StoreFreeShippingPrice } from "types/global"

const computeTarget = (
  cart: HttpTypes.StoreCart,
  price: HttpTypes.StorePrice
) => {
  const priceRule = (price.price_rules || []).find(
    (pr) => pr.attribute === "item_total"
  )!

  const currentAmount = cart.item_total
  const targetAmount = parseFloat(priceRule.value)

  if (priceRule.operator === "gt") {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: currentAmount > targetAmount,
      target_remaining:
        currentAmount > targetAmount ? 0 : targetAmount + 1 - currentAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  } else if (priceRule.operator === "gte") {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: currentAmount >= targetAmount,
      target_remaining:
        currentAmount > targetAmount ? 0 : targetAmount - currentAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  } else if (priceRule.operator === "lt") {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: targetAmount > currentAmount,
      target_remaining:
        currentAmount > targetAmount ? 0 : targetAmount + 1 - currentAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  } else if (priceRule.operator === "lte") {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: currentAmount <= targetAmount,
      target_remaining:
        currentAmount > targetAmount ? 0 : currentAmount - targetAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  } else {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: currentAmount === targetAmount,
      target_remaining:
        currentAmount > targetAmount ? 0 : targetAmount - currentAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  }
}

export default function ShippingPriceNudge({
  variant = "inline",
  cart,
  shippingOptions,
}: {
  variant?: "popup" | "inline"
  cart: StoreCart
  shippingOptions: StoreCartShippingOption[]
}) {
  if (!cart || !shippingOptions?.length) {
    return
  }

  // Check if any shipping options have a conditional price based on item_total
  const freeShippingPrice = shippingOptions
    .map((shippingOption) => {
      const calculatedPrice = shippingOption.calculated_price

      if (!calculatedPrice) {
        return
      }

      // Get all prices that are:
      // 1. Currency code is same as the cart's
      // 2. Have a price rule set on item_total
      const validCurrencyPrices = shippingOption.prices.filter(
        (price) =>
          price.currency_code === cart.currency_code &&
          (price.price_rules || []).some(
            (priceRule) => priceRule.attribute === "item_total"
          )
      )

      return validCurrencyPrices.map((price) => {
        return {
          ...price,
          shipping_option_id: shippingOption.id,
          ...computeTarget(cart, price),
        }
      })
    })
    .flat(1)
    .filter(Boolean)
    // We focus here entirely on free shipping, but this can be edited to handle multiple layers
    // of reduced shipping prices.
    .find((price) => price?.amount === 0)

  if (!freeShippingPrice) {
    return
  }

  if (variant === "popup") {
    return <FreeShippingPopup cart={cart} price={freeShippingPrice} />
  } else {
    return <FreeShippingInline cart={cart} price={freeShippingPrice} />
  }
}

function NudgeBody({
  cart,
  price,
  barHeight,
}: {
  cart: StoreCart
  price: StorePrice & {
    target_reached: boolean
    target_remaining: number
    remaining_percentage: number
  }
  barHeight: string
}) {
  const t = useT()
  return (
    <div className="space-y-3">
      <div className="flex justify-between text-[0.8rem] text-ink-muted">
        <div>
          {price.target_reached ? (
            <div className="flex items-center gap-1.5">
              <CheckCircleSolid className="text-gold-deep inline-block" />{" "}
              {t("cart.nudge.unlocked")}
            </div>
          ) : (
            t("cart.nudge.unlock")
          )}
        </div>

        <div
          className={clx("visible", {
            "opacity-0 invisible": price.target_reached,
          })}
        >
          {t("cart.nudge.remaining", {
            amount: convertToLocale({
              amount: price.target_remaining,
              currency_code: cart.currency_code,
            }),
          })}
        </div>
      </div>
      <div className="flex justify-between gap-1">
        <div
          className={clx(
            "bg-gradient-to-r from-champagne to-gold-deep h-1 rounded-full max-w-full duration-500 ease-in-out",
            {
              "from-gold-deep to-gold": price.target_reached,
            }
          )}
          style={{ width: `${price.remaining_percentage}%`, height: barHeight }}
        ></div>
        <div className="bg-ivory-deep h-1 rounded-full w-fit flex-grow" style={{ height: barHeight }}></div>
      </div>
    </div>
  )
}

function FreeShippingInline({
  cart,
  price,
}: {
  cart: StoreCart
  price: StorePrice & {
    target_reached: boolean
    target_remaining: number
    remaining_percentage: number
  }
}) {
  return (
    <div className="bg-ivory-paper p-4 border border-hairline">
      <NudgeBody cart={cart} price={price} barHeight="4px" />
    </div>
  )
}

function FreeShippingPopup({
  cart,
  price,
}: {
  cart: StoreCart
  price: StoreFreeShippingPrice
}) {
  const t = useT()
  const [isClosed, setIsClosed] = useState(false)

  return (
    <div
      className={clx(
        "fixed bottom-5 right-5 flex flex-col items-end gap-2 transition-all duration-500 ease-in-out z-40",
        {
          "opacity-0 invisible delay-1000": price.target_reached,
          "opacity-0 invisible": isClosed,
          "opacity-100 visible": !price.target_reached && !isClosed,
        }
      )}
    >
      <div>
        <Button
          className="rounded-full bg-noir text-champagne shadow-none outline-none border-none p-2"
          onClick={() => setIsClosed(true)}
          aria-label={t("cart.nudge.close")}
        >
          <XMark />
        </Button>
      </div>

      <div className="w-[400px] bg-ivory-paper text-ink p-6 border border-hairline shadow-[0_20px_50px_-20px_rgba(20,17,12,0.18)]">
        <div className="pb-5">
          <NudgeBody cart={cart} price={price} barHeight="6px" />
        </div>

        <div className="flex gap-3">
          <LocalizedClientLink
            className="flex-grow text-center text-[0.8rem] uppercase tracking-[0.14em] py-2.5 px-4 border border-ink/20 text-ink hover:border-ink/40 transition-colors duration-300"
            href="/cart"
          >
            {t("cart.nudge.viewCart")}
          </LocalizedClientLink>

          <LocalizedClientLink
            className="flex-grow text-center text-[0.8rem] uppercase tracking-[0.14em] py-2.5 px-4 bg-noir text-champagne hover:bg-noir/90 transition-colors duration-300"
            href="/store"
          >
            {t("cart.nudge.viewProducts")}
          </LocalizedClientLink>
        </div>
      </div>
    </div>
  )
}
