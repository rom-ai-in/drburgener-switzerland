import AlsoLike from "@modules/catalog/components/also-like"
import ClientServices from "@modules/catalog/components/client-services"
import ExploreUniverses from "@modules/catalog/components/explore-universes"
import RecentlyViewed from "@modules/catalog/components/recently-viewed"

/**
 * Fin de page commune (catégorie, collection, fiche produit, recherche,
 * 404) : il y a TOUJOURS une suite — produits proches, historique,
 * autres univers, services de la maison.
 */
export default function ContinueExploring({
  countryCode,
  categoryHandles = [],
  excludeIds,
  universe,
  currentHandle,
  showAlsoLike = true,
}: {
  countryCode: string
  categoryHandles?: string[]
  excludeIds?: string[]
  universe?: string
  /** fiche produit courante (exclue de l'historique) */
  currentHandle?: string
  showAlsoLike?: boolean
}) {
  return (
    <div className="flex flex-col gap-y-16 pb-16 small:gap-y-24 small:pb-24" data-testid="continue-exploring">
      {showAlsoLike && categoryHandles.length > 0 && (
        <AlsoLike countryCode={countryCode} categoryHandles={categoryHandles} excludeIds={excludeIds} />
      )}
      <RecentlyViewed exclude={currentHandle} />
      <ExploreUniverses exclude={universe} />
      <ClientServices />
    </div>
  )
}
