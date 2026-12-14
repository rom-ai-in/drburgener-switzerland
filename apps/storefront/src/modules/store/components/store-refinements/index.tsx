"use client"

import { LABELS_ATTRIBUTE } from "./attributes"
import CategoryGroups from "./category-groups"
import CurrentRefinements from "./current-refinements"
import OnSaleToggle from "./on-sale-toggle"
import OptionRefinements from "./option-refinements"
import RefinementGroup from "./refinement-group"
import { useT } from "@lib/i18n"

/**
 * Filtres du drawer — modèle Louis Vuitton, réagencés :
 * 1. filtres actifs (chips) ;
 * 2. catégories en GROUPES éditoriaux (jamais de liste plate) ;
 * 3. options produits (formats…) ;
 * 4. promotions ;
 * 5. collections/labels.
 * Pas de prix (ni tri, ni slider) : jamais sur un site de luxe —
 * exclusion explicite, déc 2026. Titres traduits ×10.
 */
const StoreRefinements = ({ currencyCode }: { currencyCode: string }) => {
  const t = useT()
  return (
    <div className="flex flex-col" data-testid="store-refinements">
      <CurrentRefinements currencyCode={currencyCode} />
      <CategoryGroups />
      <OptionRefinements />
      <OnSaleToggle currencyCode={currencyCode} />
      <RefinementGroup attribute={LABELS_ATTRIBUTE} title={t("store.labels")} />
    </div>
  )
}

export default StoreRefinements