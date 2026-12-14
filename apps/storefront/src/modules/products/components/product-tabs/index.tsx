"use client"

import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"

import Accordion from "./accordion"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const t = useT()
  const tabs = [
    {
      label: t("pdp.details.title"),
      component: <ProductInfoTab product={product} />,
    },
    {
      label: t("pdp.shipping.title"),
      component: <ShippingInfoTab />,
    },
  ]

  return (
    <div className="w-full border-t border-hairline">
      <Accordion type="multiple">
        {tabs.map((tab, i) => (
          <Accordion.Item
            key={i}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

const ProductInfoTab = ({ product }: ProductTabsProps) => {
  const t = useT()
  return (
    <div className="py-8 text-[0.9rem] leading-6 text-ink-soft">
      <div className="grid grid-cols-2 gap-x-8 gap-y-5">
        <div className="flex flex-col gap-y-1">
          <span className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-muted">
            {t("pdp.details.origin")}
          </span>
          <p className="text-ink">{product.origin_country ?? "Switzerland"}</p>
        </div>
        <div className="flex flex-col gap-y-1">
          <span className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-muted">
            {t("pdp.details.type")}
          </span>
          <p className="text-ink">{product.type ? product.type.value : "Skincare"}</p>
        </div>
        <div className="flex flex-col gap-y-1">
          <span className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-muted">
            {t("pdp.details.material")}
          </span>
          <p className="text-ink">{product.material ?? "—"}</p>
        </div>
        <div className="flex flex-col gap-y-1">
          <span className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-muted">
            {t("pdp.details.weight")}
          </span>
          <p className="text-ink">{product.weight ? `${product.weight} g` : "—"}</p>
        </div>
      </div>
    </div>
  )
}

const ShippingInfoTab = () => {
  const t = useT()
  return (
    <div className="py-8 text-[0.9rem] leading-6 text-ink-soft">
      <div className="grid grid-cols-1 gap-y-8">
        <div className="flex items-start gap-x-3">
          <FastDelivery />
          <div>
            <span className="font-medium text-ink">{t("pdp.shipping.swiss")}</span>
            <p className="max-w-sm text-ink-soft">
              {t("pdp.shipping.swissBody")}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-3">
          <Refresh />
          <div>
            <span className="font-medium text-ink">{t("pdp.shipping.samples")}</span>
            <p className="max-w-sm text-ink-soft">
              {t("pdp.shipping.samplesBody")}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-3">
          <Back />
          <div>
            <span className="font-medium text-ink">{t("pdp.shipping.returns")}</span>
            <p className="max-w-sm text-ink-soft">
              {t("pdp.shipping.returnsBody")}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTabs
