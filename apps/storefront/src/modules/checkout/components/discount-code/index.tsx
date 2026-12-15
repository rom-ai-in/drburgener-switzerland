"use client"

import { Badge, Input } from "@modules/common/components/ui"
import React from "react"

import { applyPromotions } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import Trash from "@modules/common/icons/trash"
import ErrorMessage from "../error-message"
import { SubmitButton } from "../submit-button"
import { useT } from "@lib/i18n"
import Collapse from "@modules/common/components/collapse"

type DiscountCodeProps = {
  cart: HttpTypes.StoreCart
}

const DiscountCode: React.FC<DiscountCodeProps> = ({ cart }) => {
  const t = useT()
  const [isOpen, setIsOpen] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState("")

  const { promotions = [] } = cart
  const removePromotionCode = async (code: string) => {
    const validPromotions = promotions.filter(
      (promotion) => promotion.code !== code
    )

    await applyPromotions(
      validPromotions.filter((p) => p.code !== undefined).map((p) => p.code!)
    )
  }

  const addPromotionCode = async (formData: FormData) => {
    setErrorMessage("")

    const code = formData.get("code")
    if (!code) {
      return
    }
    const input = document.getElementById("promotion-input") as HTMLInputElement
    const codes = promotions
      .filter((p) => p.code !== undefined)
      .map((p) => p.code!)
    codes.push(code.toString())

    try {
      await applyPromotions(codes)
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : String(e))
    }

    if (input) {
      input.value = ""
    }
  }

  return (
    <div className="w-full" data-testid="discount-code-block">
      <form action={(a) => addPromotionCode(a)} className="w-full">
        <button
          onClick={() => setIsOpen(!isOpen)}
          type="button"
          aria-expanded={isOpen}
          aria-controls="promotion-panel"
          className="flex min-h-[32px] w-full items-center justify-between gap-x-4 text-left text-2xs font-medium uppercase tracking-caps text-ink transition-colors duration-200 hover:text-gold-deep"
          data-testid="add-discount-button"
        >
          {t("checkout.addPromo")}
          <span aria-hidden className="relative h-3 w-3 shrink-0">
            <span className="absolute left-0 top-1/2 h-px w-3 bg-current" />
            <span
              className={`absolute left-1/2 top-0 h-3 w-px bg-current transition-transform duration-300 ease-luxury ${isOpen ? "scale-y-0" : "scale-y-100"}`}
            />
          </span>
        </button>

        <Collapse open={isOpen} id="promotion-panel" className="pt-4">
          <div>
            <div className="flex w-full items-end gap-x-4">
              <div className="min-w-0 flex-1">
                <Input
                  id="promotion-input"
                  name="code"
                  type="text"
                  autoFocus={false}
                  aria-label={t("checkout.addPromo")}
                  data-testid="discount-input"
                />
              </div>
              <SubmitButton
                variant="secondary"
                size="small"
                data-testid="discount-apply-button"
              >
                {t("checkout.discountApply")}
              </SubmitButton>
            </div>

            <ErrorMessage
              error={errorMessage}
              data-testid="discount-error-message"
            />
          </div>
        </Collapse>
      </form>

      {promotions.length > 0 && (
        <div className="mt-5 flex w-full flex-col gap-y-2">
          <p className="t-label">{t("checkout.discountApplied")}</p>

          {promotions.map((promotion) => {
            return (
              <div
                key={promotion.id}
                className="flex w-full max-w-full items-center justify-between gap-x-3"
                data-testid="discount-row"
              >
                <p className="flex min-w-0 items-baseline gap-x-2 text-meta text-ink-soft">
                  <span className="truncate" data-testid="discount-code">
                    <Badge color={promotion.is_automatic ? "green" : "grey"}>
                      {promotion.code}
                    </Badge>
                  </span>
                  {promotion.application_method?.value !== undefined &&
                    promotion.application_method.currency_code !==
                      undefined && (
                      <span>
                        {promotion.application_method.type === "percentage"
                          ? `${promotion.application_method.value}%`
                          : convertToLocale({
                              amount: +promotion.application_method.value,
                              currency_code:
                                promotion.application_method.currency_code,
                            })}
                      </span>
                    )}
                </p>
                {!promotion.is_automatic && (
                  <button
                    type="button"
                    className="inline-flex h-8 w-8 items-center justify-center text-ink-muted transition-colors hover:text-gold-deep"
                    onClick={() => {
                      if (!promotion.code) {
                        return
                      }

                      removePromotionCode(promotion.code)
                    }}
                    data-testid="remove-discount-button"
                    aria-label={`${t("common.remove")} ${promotion.code ?? ""}`}
                  >
                    <Trash size={14} />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default DiscountCode
