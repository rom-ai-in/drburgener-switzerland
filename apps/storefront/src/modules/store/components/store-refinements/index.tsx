"use client"

import { CATEGORY_ATTRIBUTE, LABELS_ATTRIBUTE } from "./attributes"
import CurrentRefinements from "./current-refinements"
import OnSaleToggle from "./on-sale-toggle"
import OptionRefinements from "./option-refinements"
import RefinementGroup from "./refinement-group"
import { useT } from "@lib/i18n"

/**
 * Filtres du drawer (modèle LV). Chaque bloc gère sa propre séparation
 * (hairline) et se retire silencieusement quand la facette est vide — le
 * conteneur n'a donc jamais de bordure orpheline. Titres traduits ×10.
 *
 * Filtre prix RETIRÉ (positionnement luxe : on ne filtre pas au prix).
 * Le tri vit dans la toolbar desktop + section dédiée du drawer (mobile).
 */
const StoreRefinements = ({ currencyCode }: { currencyCode: string }) => {
  const t = useT()
  return (
    <div className="flex flex-col" data-testid="store-refinements">
      <CurrentRefinements currencyCode={currencyCode} />
      <OptionRefinements />
      <OnSaleToggle currencyCode={currencyCode} />
      <RefinementGroup
        attribute={CATEGORY_ATTRIBUTE}
        title={t("store.category")}
      />
      <RefinementGroup attribute={LABELS_ATTRIBUTE} title={t("store.labels")} />
    </div>
  )
}

export default StoreRefinements
