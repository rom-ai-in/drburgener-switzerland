"use client"

import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"

import Accordion from "./accordion"
import { useLocale, useT } from "@lib/i18n"
import { CONTACT } from "@lib/contact"
import { HttpTypes } from "@medusajs/types"
import {
  formatNet,
  getProductProof,
  type ProductProof,
} from "@modules/products/components/product-proof/data"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const t = useT()
  const locale = useLocale()
  const proof = getProductProof(product, locale)
  const tabs = [
    // Bénéfices publiés (brochure de la Maison) — seulement si la donnée existe
    ...(proof.benefits.length
      ? [{ label: t("pdp.proof.benefits"), component: <BenefitsTab proof={proof} /> }]
      : []),
    // Composition : INCI (si fourni), contenu net, PAO, origine, précautions
    {
      label: t("pdp.inci.title"),
      component: <CompositionTab proof={proof} locale={locale} />,
    },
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

const BenefitsTab = ({ proof }: { proof: ProductProof }) => (
  <ul className="flex flex-col gap-y-3 pt-2 text-sm leading-6 text-ink-soft" data-testid="product-benefits">
    {proof.benefits.map((b) => (
      <li key={b} className="flex items-start gap-x-3">
        <span className="mt-2.5 h-px w-3 shrink-0 bg-gold-deep" aria-hidden="true" />
        {b}
      </li>
    ))}
  </ul>
)

const CompositionTab = ({ proof, locale }: { proof: ProductProof; locale: string }) => {
  const t = useT()
  const rows: { label: string; value: string }[] = []
  if (proof.net) rows.push({ label: t("pdp.inci.netContent"), value: formatNet(proof.net, locale) })
  if (proof.pao) {
    const months = proof.pao.replace(/\D/g, "")
    rows.push({
      label: t("pdp.inci.pao"),
      value: months ? t("pdp.inci.paoValue", { months }) : proof.pao,
    })
  }
  if (proof.madeInSwitzerland) rows.push({ label: t("pdp.inci.origin"), value: t("pdp.inci.madeInCH") })

  return (
    <div className="flex flex-col gap-y-7 pt-2 text-sm leading-6 text-ink-soft" data-testid="product-composition">
      <div className="flex flex-col gap-y-2">
        <span className="t-label">{t("pdp.inci.listLabel")}</span>
        {proof.inci ? (
          <p className="break-words text-xs uppercase leading-6 tracking-caps-sm text-ink" data-testid="product-inci">
            {proof.inci}
          </p>
        ) : (
          <p data-testid="product-inci-onpack">{t("pdp.inci.onPack", { email: CONTACT.email })}</p>
        )}
      </div>

      {rows.length > 0 && (
        <dl className="grid grid-cols-1 gap-y-5 xsmall:grid-cols-2 xsmall:gap-x-8">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-y-1">
              <dt className="t-label">{r.label}</dt>
              <dd className="text-ink">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {(proof.warnings.length > 0 || proof.isCosmetic) && (
        <div className="flex flex-col gap-y-2" data-testid="product-warnings">
          <span className="t-label">{t("pdp.inci.warnings")}</span>
          {proof.warnings.map((w) => (
            <p key={w}>{w}</p>
          ))}
          {proof.isCosmetic && <p>{t("pdp.inci.generalWarnings")}</p>}
        </div>
      )}
    </div>
  )
}

const ProductInfoTab = ({ product }: ProductTabsProps) => {
  const t = useT()
  return (
    <div className="py-8 text-sm leading-6 text-ink-soft">
      <div className="grid grid-cols-2 gap-x-8 gap-y-5">
        <div className="flex flex-col gap-y-1">
          <span className="t-label">
            {t("pdp.details.origin")}
          </span>
          <p className="text-ink">{product.origin_country ?? t("contact.switzerland")}</p>
        </div>
        <div className="flex flex-col gap-y-1">
          <span className="t-label">
            {t("pdp.details.type")}
          </span>
          <p className="text-ink">{product.type ? product.type.value : t("nav.skincare")}</p>
        </div>
        <div className="flex flex-col gap-y-1">
          <span className="t-label">
            {t("pdp.details.material")}
          </span>
          <p className="text-ink">{product.material ?? "—"}</p>
        </div>
        <div className="flex flex-col gap-y-1">
          <span className="t-label">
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
    <div className="py-8 text-sm leading-6 text-ink-soft">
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
