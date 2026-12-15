import { Text, clx } from "@modules/common/components/ui"
import * as AccordionPrimitive from "@radix-ui/react-accordion"
import React from "react"

type AccordionItemProps = AccordionPrimitive.AccordionItemProps & {
  title: string
  subtitle?: string
  description?: string
  required?: boolean
  tooltip?: string
  forceMountContent?: true
  headingSize?: "small" | "medium" | "large"
  customTrigger?: React.ReactNode
  complete?: boolean
  active?: boolean
  triggerable?: boolean
  children: React.ReactNode
}

type AccordionProps =
  | (AccordionPrimitive.AccordionSingleProps &
      React.RefAttributes<HTMLDivElement>)
  | (AccordionPrimitive.AccordionMultipleProps &
      React.RefAttributes<HTMLDivElement>)

const Accordion: React.FC<AccordionProps> & {
  Item: React.FC<AccordionItemProps>
} = ({ children, ...props }) => {
  return (
    <AccordionPrimitive.Root {...props}>{children}</AccordionPrimitive.Root>
  )
}

const Item: React.FC<AccordionItemProps> = ({
  title,
  subtitle,
  description,
  children,
  className,
  headingSize: _headingSize = "large",
  customTrigger = undefined,
  forceMountContent = undefined,
  triggerable: _triggerable,
  ...props
}) => {
  return (
    <AccordionPrimitive.Item
      {...props}
      className={clx(
        "group border-t border-hairline last:mb-0 last:border-b",
        className
      )}
    >
      <AccordionPrimitive.Header>
        {/* toute la rangée est le déclencheur (pas seulement le « + ») */}
        <AccordionPrimitive.Trigger className="flex min-h-[56px] w-full items-center justify-between gap-x-6 py-4 text-left text-xs font-medium uppercase tracking-caps text-ink transition-colors duration-200 hover:text-gold-deep focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-soft">
          <span className="flex flex-col">
            {title}
            {subtitle && (
              <span className="mt-1 t-meta normal-case tracking-normal">
                {subtitle}
              </span>
            )}
          </span>
          {customTrigger || <MorphingTrigger />}
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content
        forceMount={forceMountContent}
        className="overflow-hidden radix-state-closed:pointer-events-none radix-state-closed:animate-accordion-close radix-state-open:animate-accordion-open"
      >
        <div className="pb-6">
          {description && <Text>{description}</Text>}
          <div className="w-full">{children}</div>
        </div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  )
}

Accordion.Item = Item

/** « + » qui pivote en « − » à l'ouverture. */
const MorphingTrigger = () => {
  return (
    <span aria-hidden className="relative h-4 w-4 shrink-0">
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current transition-transform duration-300 ease-luxury group-radix-state-open:rotate-90 group-radix-state-open:opacity-0" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
    </span>
  )
}

export default Accordion
