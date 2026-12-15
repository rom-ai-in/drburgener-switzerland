"use client"

import { useId, useState } from "react"

/** Description repliée sur 3 lignes, « Voir plus / Voir moins » (site actuel). */
export default function ExpandableText({
  text,
  more,
  less,
}: {
  text: string
  more: string
  less: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="mt-3">
      <p id={id} className={open ? "t-body" : "t-body line-clamp-3"}>
        {text}
      </p>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="t-action mt-1"
      >
        {open ? less : more}
      </button>
    </div>
  )
}
