"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"

import { confirmEmailVerification } from "@lib/data/customer"
import { useT } from "@lib/i18n"
import { Button } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type VerificationState = "verifying" | "success" | "error"

const VerifyAccount = () => {
  const t = useT()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [state, setState] = useState<VerificationState>("verifying")
  // Guard against the effect running twice in React Strict Mode, which would
  // consume the single-use token before the customer sees the result.
  const confirmed = useRef(false)

  useEffect(() => {
    if (confirmed.current) {
      return
    }
    confirmed.current = true

    if (!token) {
      setState("error")
      return
    }

    confirmEmailVerification(token).then(({ success }) =>
      setState(success ? "success" : "error")
    )
  }, [token])

  return (
    <div
      className="mx-auto flex w-full max-w-sm flex-col items-center gap-y-5 text-center"
      data-testid="verify-account-page"
    >
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
        Dr Burgener
      </p>
      <h1 className="font-display text-3xl font-light leading-tight text-ink small:text-4xl">
        {t("account.verify.title")}
      </h1>

      {state === "verifying" && (
        <p className="text-sm leading-relaxed text-ink-soft">
          {t("account.verify.verifying")}
        </p>
      )}

      {state === "success" && (
        <>
          <p className="text-sm leading-relaxed text-ink-soft">
            {t("account.verify.success")}
          </p>
          <LocalizedClientLink href="/account">
            <Button variant="primary">{t("account.verify.cta")}</Button>
          </LocalizedClientLink>
        </>
      )}

      {state === "error" && (
        <>
          <p className="text-sm leading-relaxed text-ink-soft">
            {t("account.verify.error")}
          </p>
          <LocalizedClientLink href="/account">
            <Button variant="secondary">{t("account.verify.cta")}</Button>
          </LocalizedClientLink>
        </>
      )}
    </div>
  )
}

export default VerifyAccount