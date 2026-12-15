import React from "react"

/**
 * En-tête canonique des pages de l'espace client : surtitre or, titre
 * Cormorant (t-section-title — la page vit à côté de la navigation compte),
 * chapô optionnel. Une seule source pour profil / adresses / commandes.
 */
const AccountPageHeader = ({
  eyebrow,
  title,
  copy,
  children,
  "data-testid": dataTestId,
}: {
  eyebrow: string
  title: React.ReactNode
  copy?: React.ReactNode
  children?: React.ReactNode
  "data-testid"?: string
}) => (
  <header className="mb-10 flex flex-col gap-y-3 small:mb-12">
    <span className="t-eyebrow">{eyebrow}</span>
    <h1 className="t-section-title" data-testid={dataTestId}>
      {title}
    </h1>
    {copy && <p className="t-body max-w-lg">{copy}</p>}
    {children}
  </header>
)

export default AccountPageHeader
