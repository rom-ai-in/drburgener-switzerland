const Radio = ({ checked, 'data-testid': dataTestId }: { checked: boolean, 'data-testid'?: string }) => {
  return (
    <>
      <button
        type="button"
        role="radio"
        aria-checked={checked ? "true" : "false"}
        data-state={checked ? "checked" : "unchecked"}
        className="group relative flex h-5 w-5 items-center justify-center outline-none"
        data-testid={dataTestId || 'radio-button'}
      >
        <div className="flex h-[18px] w-[18px] items-center justify-center rounded-full border border-ink/30 transition-all duration-300 group-data-[state=checked]:border-gold-deep group-focus-visible:ring-2 group-focus-visible:ring-gold-deep/40">
          {checked && (
            <span
              data-state={checked ? "checked" : "unchecked"}
              className="flex items-center justify-center"
            >
              <div className="h-2 w-2 rounded-full bg-gold-deep"></div>
            </span>
          )}
        </div>
      </button>
    </>
  )
}

export default Radio
