import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types"
import { Badge, Button, Container, Heading, Text } from "@medusajs/ui"
import { useState } from "react"

type Sample = { handle?: string; title?: string }

/**
 * Fiche commande (colonne latérale) : commande cadeau + message, échantillons
 * choisis, et bordereau imprimable (sans prix pour un cadeau).
 * Le bordereau est une route admin authentifiée : on le récupère avec la
 * session du tableau de bord (credentials: "include") puis on l'ouvre en Blob.
 */
const PackingSlipWidget = ({ data: order }: DetailWidgetProps<AdminOrder>) => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const meta = (order.metadata ?? {}) as Record<string, unknown>
  const gift = (meta.gift ?? {}) as { is_gift?: boolean; message?: string }
  const isGift = gift.is_gift === true
  const samples = Array.isArray(meta.samples) ? (meta.samples as Sample[]) : []
  const locale = typeof meta.locale === "string" ? meta.locale : null

  const openSlip = async () => {
    setBusy(true)
    setError(null)
    // Ouvrir la fenêtre AVANT l'appel réseau (sinon bloquée comme pop-up)
    const win = window.open("", "_blank")
    try {
      const res = await fetch(`/admin/drb/orders/${order.id}/packing-slip?lang=fr`, {
        credentials: "include",
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const blob = new Blob([await res.text()], { type: "text/html" })
      const url = URL.createObjectURL(blob)
      if (win) win.location.href = url
      else window.open(url, "_blank")
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (e) {
      win?.close()
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Préparation</Heading>
        {isGift ? <Badge color="grey">Commande cadeau</Badge> : null}
      </div>
      {isGift ? (
        <div className="px-6 py-4">
          <Text size="small" weight="plus">
            Message cadeau
          </Text>
          <Text size="small" className="text-ui-fg-subtle whitespace-pre-line">
            {gift.message ? `« ${gift.message} »` : "—"}
          </Text>
          <Text size="xsmall" className="text-ui-fg-muted mt-2">
            Aucun prix ne doit figurer dans le colis.
          </Text>
        </div>
      ) : null}
      <div className="px-6 py-4">
        <Text size="small" weight="plus">
          Échantillons offerts
        </Text>
        {samples.length ? (
          <ul className="mt-1 list-disc ps-5">
            {samples.map((s, i) => (
              <li key={s.handle ?? i}>
                <Text size="small" className="text-ui-fg-subtle">
                  {s.title ?? s.handle}
                </Text>
              </li>
            ))}
          </ul>
        ) : (
          <Text size="small" className="text-ui-fg-subtle">
            Aucun
          </Text>
        )}
        {locale ? (
          <Text size="xsmall" className="text-ui-fg-muted mt-2">
            Langue du client : {locale}
          </Text>
        ) : null}
      </div>
      <div className="flex flex-col gap-2 px-6 py-4">
        <Button size="small" variant="secondary" onClick={openSlip} isLoading={busy}>
          {isGift ? "Bordereau cadeau (sans prix)" : "Bordereau de livraison"}
        </Button>
        {error ? (
          <Text size="xsmall" className="text-ui-fg-error">
            Bordereau indisponible ({error})
          </Text>
        ) : null}
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "order.details.side.after",
})

export default PackingSlipWidget
