import { clx } from "@modules/common/components/ui"

/**
 * Déploiement canonique (accordéons, code promo, éditions inline) : hauteur
 * animée via grid-template-rows 0fr → 1fr (aucune hauteur magique en dur),
 * fondu du contenu, contenu inerte (non focalisable) quand replié.
 */
const Collapse = ({
  open,
  id,
  className,
  children,
}: {
  open: boolean
  id?: string
  className?: string
  children: React.ReactNode
}) => (
  <div
    id={id}
    inert={!open || undefined}
    aria-hidden={!open}
    className={clx(
      "grid transition-[grid-template-rows,opacity] duration-500 ease-luxury",
      open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 duration-300"
    )}
  >
    <div className="min-h-0 overflow-hidden">
      <div className={className}>{children}</div>
    </div>
  </div>
)

export default Collapse
