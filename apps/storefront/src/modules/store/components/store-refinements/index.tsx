"use client"

import { CATEGORY_ATTRIBUTE, LABELS_ATTRIBUTE } from "./attributes"
import CurrentRefinements from "./current-refinements"
import OnSaleToggle from "./on-sale-toggle"
import OptionRefinements from "./option-refinements"
import PriceRange from "./price-range"
import RefinementGroup from "./refinement-group"

/**
 * Sidebar desktop + overlay mobile. Chaque bloc gère sa propre séparation
 * (hairline) et se retire silencieusement quand la facette est vide — le
 * conteneur n'a donc jamais de bordure orpheline.
 *
 * Le tri a déménagé dans la toolbar (boutons au-dessus de la grille,
 * voir toolbar.tsx) : la sidebar ne porte plus que les filtres.
 */
const StoreRefinements = ({ currencyCode }: { currencyCode: string }) => {
  return (
    <div className="flex flex-col" data-testid="store-refinements">
      <CurrentRefinements currencyCode={currencyCode} />
      <OptionRefinements />
      <PriceRange currencyCode={currencyCode} />
      <OnSaleToggle currencyCode={currencyCode} />
      <RefinementGroup attribute={CATEGORY_ATTRIBUTE} title="Category" />
      <RefinementGroup attribute={LABELS_ATTRIBUTE} title="Labels" />
    </div>
  )
}

export default StoreRefinements
