import { Heading, Text } from "@modules/common/components/ui"

import InteractiveLink from "@modules/common/components/interactive-link"
import { getServerT } from "@lib/i18n/server"

const EmptyCartMessage = async () => {
  const t = await getServerT()
  return (
    <div className="py-48 px-2 flex flex-col justify-center items-start" data-testid="empty-cart-message">
      <Heading
        level="h1"
        className="font-display text-4xl font-light text-ink"
      >
        {t("cart.title")}
      </Heading>
      <Text className="mt-4 mb-6 max-w-[32rem] text-[0.95rem] leading-7 text-ink-soft">
        {t("cart.empty.body")}
      </Text>
      <div>
        <InteractiveLink href="/store">{t("cart.empty.cta")}</InteractiveLink>
      </div>
    </div>
  )
}

export default EmptyCartMessage
