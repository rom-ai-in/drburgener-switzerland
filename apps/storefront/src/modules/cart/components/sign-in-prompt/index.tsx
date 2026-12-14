import { Button, Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getServerT } from "@lib/i18n/server"

const SignInPrompt = async () => {
  const t = await getServerT()
  return (
    <div className="flex items-center justify-between bg-ivory-paper">
      <div>
        <Heading level="h2" className="font-display text-xl font-light text-ink">
          {t("account.haveAccount")}
        </Heading>
        <Text className="mt-2 text-[0.85rem] text-ink-soft">
          {t("account.signInBetter")}
        </Text>
      </div>
      <div>
        <LocalizedClientLink href="/account">
          <Button variant="secondary" className="h-10" data-testid="sign-in-button">
            {t("account.signIn")}
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default SignInPrompt
