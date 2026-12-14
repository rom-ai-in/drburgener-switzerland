import { Container } from "@modules/common/components/ui"

/** Squelette de carte produit — tokens luxe (ivoire), ratio carte commune. */
const SkeletonProductPreview = () => {
  return (
    <div className="animate-pulse">
      <Container className="aspect-[4/3] w-full bg-ivory-deep/60" />
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <div className="h-4 w-2/5 bg-ivory-deep/60" />
        <div className="h-4 w-1/5 bg-ivory-deep/60" />
      </div>
    </div>
  )
}

export default SkeletonProductPreview