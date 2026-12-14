"use client"

import { Heading } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useT } from "@lib/i18n"

const Help = () => {
  const t = useT()
  return (
    <div className="mt-6">
      <Heading className="font-display text-2xl font-light text-ink">
        {t("help.needHelp")}
      </Heading>
      <div className="my-3 text-sm">
        <ul className="gap-y-2 flex flex-col">
          <li>
            <LocalizedClientLink
              href="/contact"
              className="text-ink-soft underline-offset-4 transition-colors hover:text-gold-deep hover:underline"
            >
              {t("help.contact")}
            </LocalizedClientLink>
          </li>
          <li>
            <LocalizedClientLink
              href="/returns"
              className="text-ink-soft underline-offset-4 transition-colors hover:text-gold-deep hover:underline"
            >
              {t("help.returns")}
            </LocalizedClientLink>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default Help
