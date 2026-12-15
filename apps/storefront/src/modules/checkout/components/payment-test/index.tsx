import { useT } from "@lib/i18n"
import { Badge } from "@modules/common/components/ui"

const PaymentTest = ({ className }: { className?: string }) => {
  const t = useT()
  return (
    <Badge color="orange" className={className}>
      <span className="font-semibold">{t("checkout.testAttention")}</span>{" "}
      {t("checkout.testOnly")}
    </Badge>
  )
}

export default PaymentTest
