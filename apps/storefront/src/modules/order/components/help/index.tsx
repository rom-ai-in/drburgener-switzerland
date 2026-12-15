"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useT } from "@lib/i18n"

const Help = () => {
  const t = useT()
  return (
    <section className="border-t border-hairline pt-8">
      <h2 className="t-block-title">{t("help.needHelp")}</h2>
      <ul className="mt-5 flex flex-col gap-y-1">
        <li>
          <LocalizedClientLink href="/contact" className="t-action">
            {t("help.contact")}
          </LocalizedClientLink>
        </li>
        <li>
          <LocalizedClientLink href="/returns" className="t-action">
            {t("help.returns")}
          </LocalizedClientLink>
        </li>
      </ul>
    </section>
  )
}

export default Help
