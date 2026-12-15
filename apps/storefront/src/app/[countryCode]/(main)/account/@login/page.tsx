import { Metadata } from "next"

import { retrieveCustomer } from "@lib/data/customer"
import { getServerT } from "@lib/i18n/server"
import LoginTemplate from "@modules/account/templates/login-template"

export async function generateMetadata(): Promise<Metadata> {
  // Les deux slots parallèles (@login / @dashboard) sont résolus à chaque
  // requête : client connecté → laisser le titre de la page du tableau de
  // bord (sinon toutes les pages compte s'intitulaient « Se connecter »).
  const customer = await retrieveCustomer().catch(() => null)
  if (customer) {
    return {}
  }
  const t = await getServerT()
  return {
    title: t("account.login.signIn"),
    description: t("account.meta.login"),
  }
}

export default function Login() {
  return <LoginTemplate />
}
