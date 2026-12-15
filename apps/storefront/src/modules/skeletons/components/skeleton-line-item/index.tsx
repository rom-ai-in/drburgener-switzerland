import { clx } from "@modules/common/components/ui"

/** Squelette d'une ligne panier/commande — même grille que la ligne réelle. */
const SkeletonLineItem = ({ compact }: { compact?: boolean }) => {
  return (
    <li
      className={clx(
        "grid items-start border-b border-hairline last:border-b-0",
        compact
          ? "grid-cols-[64px_1fr] gap-x-4 py-4"
          : "grid-cols-[88px_1fr] gap-x-5 py-6 small:grid-cols-[120px_1fr] small:gap-x-8 small:py-8"
      )}
    >
      <div className="aspect-square w-full animate-pulse bg-ivory-deep" />
      <div className="flex flex-col gap-y-2">
        <div className="h-4 w-2/3 animate-pulse bg-ivory-deep" />
        <div className="h-3 w-1/3 animate-pulse bg-ivory-deep" />
        {!compact && <div className="mt-4 h-10 w-32 animate-pulse bg-ivory-deep" />}
      </div>
    </li>
  )
}

export default SkeletonLineItem
