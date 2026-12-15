import { Fragment } from "react"

/**
 * Ligne « A · B · C » : chaque segment reste insécable avec sa puce, de sorte
 * qu'un retour à la ligne ne commence jamais par « · ».
 */
const DotLine = ({
  text,
  dotClassName,
}: {
  text: string
  dotClassName?: string
}) => {
  const parts = text.split(/\s+·\s+/)
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          <span className="whitespace-nowrap">
            {part}
            {i < parts.length - 1 && (
              <span aria-hidden className={dotClassName}>
                {"\u00a0·"}
              </span>
            )}
          </span>
          {i < parts.length - 1 && " "}
        </Fragment>
      ))}
    </>
  )
}

export default DotLine
