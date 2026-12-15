import clsx from "clsx"
import {
  ButtonHTMLAttributes,
  forwardRef,
  HTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react"

// Re-export clsx as clx for compatibility
export { clsx as clx }

/**
 * Primitives UI — langage luxe Dr Burgener : Cormorant (font-display) pour
 * les titres, Jost pour le texte, coins nets, filets hairline, or discret.
 * API inchangée (props/forwardRef) — les composants appelants ne bougent pas.
 */

// Text Component
type TextProps = HTMLAttributes<HTMLParagraphElement> & {
  as?: "p" | "span" | "div"
}

export const Text = forwardRef<HTMLParagraphElement, TextProps>(
  ({ className, as: Component = "p", children, ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={clsx("text-body leading-relaxed text-ink-soft", className)}
        {...props}
      >
        {children}
      </Component>
    )
  }
)
Text.displayName = "Text"

// Heading Component — Cormorant light, jamais de gras
type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  level?: "h1" | "h2" | "h3"
}

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ className, level: Component = "h2", children, ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={clsx(
          "font-display font-light text-ink",
          Component === "h1" && "text-4xl small:text-5xl",
          Component === "h2" && "text-2xl small:text-3xl",
          Component === "h3" && "text-xl",
          className
        )}
        {...props}
      >
        {children}
      </Component>
    )
  }
)
Heading.displayName = "Heading"

// Button Component — boutons luxe : coins nets, capitales espacées, encre → or
type ButtonVariant = "primary" | "secondary" | "quiet" | "transparent" | "inverse"
type ButtonSize = "small" | "medium" | "large"

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
}

/**
 * Classes canoniques d'un bouton — à appliquer aussi aux LIENS qui ont
 * l'apparence d'un bouton (jamais <a><button/></a> : HTML invalide).
 */
export const buttonVariants = ({
  variant = "primary",
  size = "medium",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) =>
  clsx(
    "inline-flex select-none items-center justify-center gap-2 rounded-none font-medium uppercase tracking-caps text-xs leading-none whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-soft focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:pointer-events-none disabled:opacity-40",
    variant === "primary" && "bg-ink text-ivory hover:bg-gold-deep",
    variant === "secondary" &&
      "border border-ink bg-transparent text-ink hover:border-gold-deep hover:text-gold-deep",
    // secondaire discret (actions annexes : « Tout effacer »…)
    variant === "quiet" &&
      "border border-hairline bg-transparent text-ink-soft hover:border-gold-deep hover:text-gold-deep",
    variant === "transparent" && "bg-transparent text-ink hover:bg-ivory-deep",
    // sur fond noir : ivoire plein → champagne au survol (contraste 14:1)
    variant === "inverse" && "bg-ivory text-ink hover:bg-champagne focus-visible:ring-offset-noir",
    size === "small" && "h-10 px-5",
    size === "medium" && "h-12 px-8",
    size === "large" && "h-14 px-10",
    className
  )

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "medium",
      isLoading,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        aria-busy={isLoading || undefined}
        aria-disabled={isLoading || undefined}
        className={buttonVariants({
          variant,
          size,
          // en cours : pleine opacité (≠ désactivé), clics neutralisés,
          // largeur conservée (le libellé reste en place, masqué)
          className: clsx("relative", isLoading && "pointer-events-none cursor-wait", className),
        })}
        {...props}
        onClick={isLoading ? (e) => e.preventDefault() : props.onClick}
      >
        {/* display:contents → mise en page des enfants inchangée ;
            visibility héritée → libellé masqué sans changer la largeur */}
        <span className={clsx("contents", isLoading && "invisible")}>{children}</span>
        {isLoading && (
          <span aria-hidden className="absolute inset-0 flex items-center justify-center">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border border-current border-t-transparent" />
          </span>
        )}
      </button>
    )
  }
)
Button.displayName = "Button"

// Container Component
type ContainerProps = HTMLAttributes<HTMLDivElement>

export const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx("panel", className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
Container.displayName = "Container"

// Badge Component — tons sourdins, cohéents avec la palette ivoire/or
type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  color?: "green" | "red" | "blue" | "orange" | "grey" | "purple"
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, color = "grey", children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={clsx(
          "inline-flex items-center rounded-full px-2.5 py-1 text-2xs font-medium tracking-wide",
          color === "green" && "bg-success-bg text-success",
          color === "red" && "bg-danger-bg text-danger",
          color === "blue" && "bg-info-bg text-info",
          color === "orange" && "bg-warning-bg text-warning",
          color === "grey" && "bg-ivory-deep text-ink-soft",
          color === "purple" && "bg-ivory-deep text-ink-soft",
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
)
Badge.displayName = "Badge"

// IconBadge Component
type IconBadgeProps = HTMLAttributes<HTMLSpanElement>

export const IconBadge = forwardRef<HTMLSpanElement, IconBadgeProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={clsx(
          "inline-flex items-center justify-center rounded-full bg-ivory-deep text-ink-soft p-1",
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
)
IconBadge.displayName = "IconBadge"

// IconButton Component
type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex items-center justify-center rounded-none p-2 text-ink-soft hover:text-ink hover:bg-ivory-deep transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-soft",
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)
IconButton.displayName = "IconButton"

// Label Component — capitales espacées, registre luxe
type LabelProps = LabelHTMLAttributes<HTMLLabelElement>

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={clsx(
          "t-label",
          className
        )}
        {...props}
      >
        {children}
      </label>
    )
  }
)
Label.displayName = "Label"

// Input Component — champ OUVERT : filet unique, jamais de boîte
type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && <Label>{label}</Label>}
        <div className="border-b border-hairline transition-colors duration-200 focus-within:border-gold-soft">
          <input
            ref={ref}
            className={clsx(
              "w-full bg-transparent border-none py-2.5 text-body text-ink placeholder:text-ink-muted/40 outline-none disabled:cursor-not-allowed disabled:opacity-40",
              className
            )}
            {...props}
          />
        </div>
      </div>
    )
  }
)
Input.displayName = "Input"

// Table Components
type TableProps = TableHTMLAttributes<HTMLTableElement>

const TableRoot = forwardRef<HTMLTableElement, TableProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <table
        ref={ref}
        className={clsx("w-full caption-bottom text-sm text-ink", className)}
        {...props}
      >
        {children}
      </table>
    )
  }
)
TableRoot.displayName = "Table"

type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement>

const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <thead
        ref={ref}
        className={clsx("[&_tr]:border-b [&_tr]:border-hairline", className)}
        {...props}
      >
        {children}
      </thead>
    )
  }
)
TableHeader.displayName = "TableHeader"

type TableBodyProps = HTMLAttributes<HTMLTableSectionElement>

const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <tbody
        ref={ref}
        className={clsx("[&_tr:last-child]:border-0", className)}
        {...props}
      >
        {children}
      </tbody>
    )
  }
)
TableBody.displayName = "TableBody"

type TableRowProps = HTMLAttributes<HTMLTableRowElement>

const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <tr
        ref={ref}
        className={clsx(
          "border-b border-hairline transition-colors hover:bg-ivory-deep/60",
          className
        )}
        {...props}
      >
        {children}
      </tr>
    )
  }
)
TableRow.displayName = "TableRow"

type TableHeadProps = ThHTMLAttributes<HTMLTableCellElement>

const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <th
        ref={ref}
        className={clsx(
          "h-12 px-4 text-left align-middle text-2xs uppercase tracking-caps-sm font-normal text-ink-muted [&:has([role=checkbox])]:pr-0",
          className
        )}
        {...props}
      >
        {children}
      </th>
    )
  }
)
TableHead.displayName = "TableHead"

type TableCellProps = TdHTMLAttributes<HTMLTableCellElement>

const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <td
        ref={ref}
        className={clsx("p-4 align-middle text-ink-soft", className)}
        {...props}
      >
        {children}
      </td>
    )
  }
)
TableCell.displayName = "TableCell"

export const Table = Object.assign(TableRoot, {
  Header: TableHeader,
  Body: TableBody,
  Row: TableRow,
  Head: TableHead,
  HeaderCell: TableHead,
  Cell: TableCell,
})

// RadioGroup Components
type RadioGroupProps = HTMLAttributes<HTMLDivElement>

const RadioGroupRoot = forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx("flex flex-col gap-2", className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
RadioGroupRoot.displayName = "RadioGroup"

type RadioGroupItemProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
}

const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ className, label, id, ...props }, ref) => {
    return (
      <div className="flex items-center gap-2.5">
        <input
          ref={ref}
          type="radio"
          id={id}
          className={clsx("h-4 w-4 accent-gold-deep cursor-pointer", className)}
          {...props}
        />
        {label && <Label htmlFor={id}>{label}</Label>}
      </div>
    )
  }
)
RadioGroupItem.displayName = "RadioGroupItem"

export const RadioGroup = Object.assign(RadioGroupRoot, {
  Item: RadioGroupItem,
})

// Checkbox Component
type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    return (
      <div className="flex items-center gap-2.5">
        <input
          ref={ref}
          type="checkbox"
          id={id}
          className={clsx(
            "h-4 w-4 accent-gold-deep cursor-pointer",
            className
          )}
          {...props}
        />
        {label && <Label htmlFor={id}>{label}</Label>}
      </div>
    )
  }
)
Checkbox.displayName = "Checkbox"