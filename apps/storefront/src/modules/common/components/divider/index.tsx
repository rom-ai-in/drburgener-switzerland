import { clx } from "@modules/common/components/ui"

/** Filet canonique : 1 px hairline, aucune marge implicite. */
const Divider = ({ className }: { className?: string }) => (
  <div role="separator" className={clx("h-px w-full bg-hairline", className)} />
)

export default Divider
