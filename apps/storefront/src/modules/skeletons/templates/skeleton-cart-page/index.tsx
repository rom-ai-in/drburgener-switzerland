import repeat from "@lib/util/repeat"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

/** Squelette du panier — même gabarit que CartTemplate (aucun saut à l'hydratation). */
const SkeletonCartPage = () => {
  return (
    <div className="content-container">
      <div className="page-header">
        <div className="h-3 w-40 animate-pulse bg-ivory-deep" />
        <div className="mt-4 h-12 w-72 animate-pulse bg-ivory-deep" />
        <div className="mt-3 h-4 w-48 animate-pulse bg-ivory-deep" />
      </div>
      <div className="grid grid-cols-1 gap-y-12 pb-16 small:grid-cols-[minmax(0,1fr)_400px] small:gap-x-16 small:pb-24">
        <ul className="border-t border-hairline">
          {repeat(3).map((index) => (
            <SkeletonLineItem key={index} />
          ))}
        </ul>
        <div className="panel-quiet flex flex-col gap-y-4">
          <div className="h-8 w-40 animate-pulse bg-ivory" />
          <div className="h-4 w-full animate-pulse bg-ivory" />
          <div className="h-4 w-full animate-pulse bg-ivory" />
          <div className="h-4 w-2/3 animate-pulse bg-ivory" />
          <div className="mt-4 h-12 w-full animate-pulse bg-ivory" />
        </div>
      </div>
    </div>
  )
}

export default SkeletonCartPage
