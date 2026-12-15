import { ReactNode } from "react"

/** Remplace les jetons {email} / {phone} d'une chaîne traduite par des liens. */
export default function RichContact({
  text,
  email,
  phone,
}: {
  text: string
  email: ReactNode
  phone: ReactNode
}) {
  const parts = text.split(/(\{email\}|\{phone\})/)
  return (
    <>
      {parts.map((part, i) =>
        part === "{email}" ? (
          <span key={i}>{email}</span>
        ) : part === "{phone}" ? (
          <span key={i}>{phone}</span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}
