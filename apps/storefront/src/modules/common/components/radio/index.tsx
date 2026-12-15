/**
 * Pastille radio DÉCORATIVE : l'option parente (HeadlessUI Radio) porte déjà
 * role="radio" + aria-checked — pas de second contrôle imbriqué.
 */
const Radio = ({
  checked,
  "data-testid": dataTestId,
}: {
  checked: boolean
  "data-testid"?: string
}) => {
  return (
    <span
      aria-hidden
      data-state={checked ? "checked" : "unchecked"}
      className="relative flex h-5 w-5 shrink-0 items-center justify-center"
      data-testid={dataTestId || "radio-button"}
    >
      <span
        className={
          "flex h-[18px] w-[18px] items-center justify-center rounded-full border transition-colors duration-300 " +
          (checked ? "border-gold-deep" : "border-ink/30")
        }
      >
        {checked && <span className="h-2 w-2 rounded-full bg-gold-deep" />}
      </span>
    </span>
  )
}

export default Radio
