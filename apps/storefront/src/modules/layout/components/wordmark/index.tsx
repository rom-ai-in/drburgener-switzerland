/**
 * Logotype canonique « DR BURGENER / SUISSE · 1955 » — unique source pour
 * l'en-tête, le tunnel de commande et tout autre emplacement du lockup.
 */
const Wordmark = ({ since }: { since: string }) => (
  <>
    <span
      data-wordmark
      className="whitespace-nowrap font-display text-lg font-medium uppercase tracking-caps text-ink small:text-xl small:tracking-caps-lg"
    >
      Dr Burgener
    </span>
    <span
      data-wordmark
      className="mt-1.5 whitespace-nowrap text-wordmark font-medium uppercase tracking-caps-xl text-gold-deep"
    >
      {since}
    </span>
  </>
)

export default Wordmark
