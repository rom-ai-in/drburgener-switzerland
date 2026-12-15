/**
 * Textes des e-mails transactionnels Dr Burgener — 10 langues.
 * Registre formel (vous / Sie / Lei / usted / 您 / 敬語 / 합쇼체).
 * Ces chaînes restent côté backend (indépendantes des dictionnaires storefront).
 */

export const LANGS = ["en", "fr", "de", "it", "es", "pt", "ar", "zh", "ja", "ko"] as const
export type Lang = (typeof LANGS)[number]

export interface Strings {
  dir: "ltr" | "rtl"
  greeting: (name?: string) => string
  signoff: string
  signature: string
  footerHelp: string
  order: {
    subject: (n: string) => string
    preheader: string
    title: string
    intro: string
    number: string
    date: string
    selection: string
    qty: string
    subtotal: string
    shipping: string
    shippingFree: string
    discount: string
    tax: string
    total: string
    shippingAddress: string
    paymentMethod: string
    samples: string
    gift: string
    giftNote: string
    giftMessage: string
    payInvoice: string
    payBank: string
    payCard: string
    payOther: string
    bankTitle: string
    bankIntro: (total: string) => string
    bankReference: string
    bankBeneficiary: string
    bankIban: string
    bankBic: string
    bankName: string
    bankPending: string
    invoiceNote: string
    closing: string
  }
  shipment: {
    subject: (n: string) => string
    preheader: string
    title: string
    intro: (n: string) => string
    tracking: string
    trackingNumber: string
    trackCta: string
    items: string
    address: string
  }
  reset: {
    subject: string
    preheader: string
    title: string
    intro: string
    cta: string
    expiry: string
    ignore: string
    fallback: string
  }
  withdrawal: {
    subject: (n: string) => string
    preheader: string
    title: string
    intro: (n: string) => string
    next: string
    refund: string
    summary: string
    order: string
    name: string
    email: string
    address: string
    items: string
    receivedAt: string
    message: string
    requestDate: string
  }
  welcome: {
    subject: string
    preheader: string
    title: string
    intro: string
    cta: string
  }
  contact: {
    subject: (ref: string) => string
    preheader: string
    title: string
    intro: string
    reference: string
    yourMessage: string
  }
  slip: {
    title: string
    giftTitle: string
    order: string
    date: string
    shipTo: string
    items: string
    qty: string
    unitPrice: string
    lineTotal: string
    samples: string
    giftMessage: string
    thanks: string
  }
}

const NB = "\u00a0"

const en: Strings = {
  dir: "ltr",
  greeting: (n) => (n ? `Dear ${n},` : "Dear Client,"),
  signoff: "With our warmest regards,",
  signature: "Maison Dr Burgener",
  footerHelp: "For any question, our Client Service is at your disposal:",
  order: {
    subject: (n) => `Your order No.${NB}${n} — Dr Burgener Switzerland`,
    preheader: "Thank you for your order. Here is your summary.",
    title: "Thank you for your order",
    intro:
      "We are delighted to confirm your order. Our team in Lausanne is preparing it with the utmost care.",
    number: "Order No.",
    date: "Date",
    selection: "Your selection",
    qty: "Quantity",
    subtotal: "Subtotal",
    shipping: "Delivery",
    shippingFree: "Complimentary",
    discount: "Discount",
    tax: "Incl. VAT",
    total: "Total",
    shippingAddress: "Delivery address",
    paymentMethod: "Payment method",
    samples: "Your complimentary samples",
    gift: "Gift order",
    giftNote: "No prices will be included in the parcel.",
    giftMessage: "Your message",
    payInvoice: "Invoice",
    payBank: "Bank transfer",
    payCard: "Card",
    payOther: "Payment",
    bankTitle: "Bank transfer",
    bankIntro: (t) =>
      `Please transfer the amount of ${t}, quoting the reference below. Your order will be dispatched as soon as your payment is received.`,
    bankReference: "Reference",
    bankBeneficiary: "Beneficiary",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "Bank",
    bankPending: "Our bank details will be sent to you by our Client Service.",
    invoiceNote: "Payment by invoice — the invoice will be sent to you with your order.",
    closing: "Thank you for your trust.",
  },
  shipment: {
    subject: (n) => `Your order No.${NB}${n} is on its way`,
    preheader: "Your order has left our laboratory in Lausanne.",
    title: "Your order is on its way",
    intro: (n) =>
      `Your order No.${NB}${n} has left our laboratory in Lausanne and is now on its way to you.`,
    tracking: "Shipment tracking",
    trackingNumber: "Tracking number",
    trackCta: "Track my parcel",
    items: "Items shipped",
    address: "Delivery address",
  },
  reset: {
    subject: "Reset your password",
    preheader: "Choose a new password for your Dr Burgener account.",
    title: "Reset your password",
    intro:
      "You have requested to reset the password of your Dr Burgener account. Please click the button below to choose a new one.",
    cta: "Choose a new password",
    expiry: "For your security, this link is valid for 15 minutes.",
    ignore:
      "If you did not make this request, simply disregard this message: your password remains unchanged.",
    fallback: "If the button does not work, copy this link into your browser:",
  },
  withdrawal: {
    subject: (n) => `Your withdrawal request — order No.${NB}${n}`,
    preheader: "We have received your withdrawal request.",
    title: "We have received your withdrawal request",
    intro: (n) => `We acknowledge receipt of your notice of withdrawal regarding order No.${NB}${n}.`,
    next: "Our Client Service will contact you within two working days to arrange the return of the items.",
    refund:
      "Your refund will be made no later than 14 days from receipt of your notice, using the same means of payment; it may be withheld until we have received the returned items.",
    summary: "Summary of your notice",
    order: "Order No.",
    name: "Name",
    email: "E-mail",
    address: "Address",
    items: "Items concerned",
    receivedAt: "Items received on",
    message: "Message",
    requestDate: "Notice received on",
  },
  welcome: {
    subject: "Welcome to Dr Burgener Switzerland",
    preheader: "Your account has been created.",
    title: "Welcome",
    intro:
      "Your Dr Burgener account has been created. You may now follow your orders, save your addresses and find your skincare rituals at any time.",
    cta: "Access my account",
  },
  contact: {
    subject: (r) => `We have received your message — ${r}`,
    preheader: "Our Client Service will reply shortly.",
    title: "Thank you for your message",
    intro:
      "We have received your message. Our Client Service will reply as soon as possible, usually within two working days.",
    reference: "Reference",
    yourMessage: "Your message",
  },
  slip: {
    title: "Packing slip",
    giftTitle: "Gift slip",
    order: "Order No.",
    date: "Date",
    shipTo: "Ship to",
    items: "Items",
    qty: "Qty",
    unitPrice: "Unit price",
    lineTotal: "Total",
    samples: "Complimentary samples",
    giftMessage: "Gift message",
    thanks: "Thank you for choosing Dr Burgener Switzerland.",
  },
}

const fr: Strings = {
  dir: "ltr",
  greeting: (n) => (n ? `Bonjour ${n},` : "Chère cliente, cher client,"),
  signoff: "Avec nos salutations les plus distinguées,",
  signature: "La Maison Dr Burgener",
  footerHelp: `Pour toute question, notre service client se tient à votre disposition${NB}:`,
  order: {
    subject: (n) => `Votre commande n°${NB}${n} — Dr Burgener Switzerland`,
    preheader: "Merci pour votre commande. Voici votre récapitulatif.",
    title: "Merci pour votre commande",
    intro:
      "Nous avons le plaisir de vous confirmer votre commande. Nos équipes à Lausanne la préparent avec le plus grand soin.",
    number: "Commande n°",
    date: "Date",
    selection: "Votre sélection",
    qty: "Quantité",
    subtotal: "Sous-total",
    shipping: "Livraison",
    shippingFree: "Offerte",
    discount: "Remise",
    tax: "Dont TVA",
    total: "Total",
    shippingAddress: "Adresse de livraison",
    paymentMethod: "Mode de paiement",
    samples: "Vos échantillons offerts",
    gift: "Commande cadeau",
    giftNote: "Aucun prix ne figurera dans le colis.",
    giftMessage: "Votre message",
    payInvoice: "Facture",
    payBank: "Virement bancaire",
    payCard: "Carte bancaire",
    payOther: "Paiement",
    bankTitle: "Virement bancaire",
    bankIntro: (t) =>
      `Nous vous remercions d'effectuer votre virement de ${t} en indiquant la référence ci-dessous. Votre commande sera expédiée dès réception de votre paiement.`,
    bankReference: "Référence",
    bankBeneficiary: "Bénéficiaire",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "Banque",
    bankPending: "Nos coordonnées bancaires vous seront transmises par notre service client.",
    invoiceNote: "Paiement sur facture — la facture vous sera adressée avec votre commande.",
    closing: "Nous vous remercions de votre confiance.",
  },
  shipment: {
    subject: (n) => `Votre commande n°${NB}${n} est en route`,
    preheader: "Votre commande a quitté notre laboratoire de Lausanne.",
    title: "Votre commande est en route",
    intro: (n) =>
      `Votre commande n°${NB}${n} a quitté notre laboratoire de Lausanne et vous sera livrée prochainement.`,
    tracking: "Suivi de l'envoi",
    trackingNumber: "Numéro de suivi",
    trackCta: "Suivre mon colis",
    items: "Articles expédiés",
    address: "Adresse de livraison",
  },
  reset: {
    subject: "Réinitialisation de votre mot de passe",
    preheader: "Choisissez un nouveau mot de passe pour votre compte Dr Burgener.",
    title: "Réinitialisation de votre mot de passe",
    intro:
      "Vous avez demandé la réinitialisation du mot de passe de votre compte Dr Burgener. Nous vous invitons à cliquer sur le bouton ci-dessous pour en choisir un nouveau.",
    cta: "Choisir un nouveau mot de passe",
    expiry: "Pour votre sécurité, ce lien est valable 15 minutes.",
    ignore: `Si vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message${NB}: votre mot de passe reste inchangé.`,
    fallback: `Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur${NB}:`,
  },
  withdrawal: {
    subject: (n) => `Votre demande de rétractation — commande n°${NB}${n}`,
    preheader: "Nous avons bien reçu votre demande de rétractation.",
    title: "Nous avons bien reçu votre demande de rétractation",
    intro: (n) =>
      `Nous accusons réception de votre déclaration de rétractation concernant la commande n°${NB}${n}.`,
    next: "Notre service client vous contactera sous deux jours ouvrés afin d'organiser le retour des articles.",
    refund: `Le remboursement interviendra au plus tard 14${NB}jours après réception de votre déclaration, par le même moyen de paiement${NB}; il pourra être différé jusqu'à réception des articles retournés.`,
    summary: "Récapitulatif de votre déclaration",
    order: "Commande n°",
    name: "Nom",
    email: "E-mail",
    address: "Adresse",
    items: "Articles concernés",
    receivedAt: "Articles reçus le",
    message: "Message",
    requestDate: "Déclaration reçue le",
  },
  welcome: {
    subject: "Bienvenue chez Dr Burgener Switzerland",
    preheader: "Votre compte a bien été créé.",
    title: "Bienvenue",
    intro:
      "Votre compte Dr Burgener a bien été créé. Vous pouvez désormais suivre vos commandes, enregistrer vos adresses et retrouver vos rituels de soin à tout moment.",
    cta: "Accéder à mon compte",
  },
  contact: {
    subject: (r) => `Nous avons bien reçu votre message — ${r}`,
    preheader: "Notre service client vous répondra prochainement.",
    title: "Merci pour votre message",
    intro:
      "Nous avons bien reçu votre message. Notre service client vous répondra dans les meilleurs délais, en règle générale sous deux jours ouvrés.",
    reference: "Référence",
    yourMessage: "Votre message",
  },
  slip: {
    title: "Bordereau de livraison",
    giftTitle: "Bordereau cadeau",
    order: "Commande n°",
    date: "Date",
    shipTo: "Livrer à",
    items: "Articles",
    qty: "Qté",
    unitPrice: "Prix unitaire",
    lineTotal: "Total",
    samples: "Échantillons offerts",
    giftMessage: "Message cadeau",
    thanks: "Merci d'avoir choisi Dr Burgener Switzerland.",
  },
}

const de: Strings = {
  dir: "ltr",
  greeting: (n) => (n ? `Guten Tag ${n},` : "Sehr geehrte Kundin, sehr geehrter Kunde,"),
  signoff: "Mit freundlichen Grüssen",
  signature: "Maison Dr Burgener",
  footerHelp: "Bei Fragen steht Ihnen unser Kundenservice gerne zur Verfügung:",
  order: {
    subject: (n) => `Ihre Bestellung Nr.${NB}${n} — Dr Burgener Switzerland`,
    preheader: "Vielen Dank für Ihre Bestellung. Hier ist Ihre Übersicht.",
    title: "Vielen Dank für Ihre Bestellung",
    intro:
      "Wir freuen uns, Ihre Bestellung zu bestätigen. Unser Team in Lausanne bereitet sie mit grösster Sorgfalt vor.",
    number: "Bestellnummer",
    date: "Datum",
    selection: "Ihre Auswahl",
    qty: "Menge",
    subtotal: "Zwischensumme",
    shipping: "Lieferung",
    shippingFree: "Kostenlos",
    discount: "Rabatt",
    tax: "Inkl. MwSt.",
    total: "Gesamtbetrag",
    shippingAddress: "Lieferadresse",
    paymentMethod: "Zahlungsart",
    samples: "Ihre kostenlosen Proben",
    gift: "Geschenkbestellung",
    giftNote: "Im Paket werden keine Preise angegeben.",
    giftMessage: "Ihre Nachricht",
    payInvoice: "Rechnung",
    payBank: "Banküberweisung",
    payCard: "Kreditkarte",
    payOther: "Zahlung",
    bankTitle: "Banküberweisung",
    bankIntro: (t) =>
      `Bitte überweisen Sie den Betrag von ${t} unter Angabe der untenstehenden Referenz. Ihre Bestellung wird nach Zahlungseingang versandt.`,
    bankReference: "Referenz",
    bankBeneficiary: "Begünstigter",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "Bank",
    bankPending: "Unsere Bankverbindung wird Ihnen von unserem Kundenservice mitgeteilt.",
    invoiceNote: "Zahlung auf Rechnung — die Rechnung wird Ihnen mit Ihrer Bestellung zugestellt.",
    closing: "Wir danken Ihnen für Ihr Vertrauen.",
  },
  shipment: {
    subject: (n) => `Ihre Bestellung Nr.${NB}${n} ist unterwegs`,
    preheader: "Ihre Bestellung hat unser Labor in Lausanne verlassen.",
    title: "Ihre Bestellung ist unterwegs",
    intro: (n) =>
      `Ihre Bestellung Nr.${NB}${n} hat unser Labor in Lausanne verlassen und ist nun auf dem Weg zu Ihnen.`,
    tracking: "Sendungsverfolgung",
    trackingNumber: "Sendungsnummer",
    trackCta: "Sendung verfolgen",
    items: "Versandte Artikel",
    address: "Lieferadresse",
  },
  reset: {
    subject: "Zurücksetzen Ihres Passworts",
    preheader: "Wählen Sie ein neues Passwort für Ihr Dr Burgener Konto.",
    title: "Passwort zurücksetzen",
    intro:
      "Sie haben das Zurücksetzen des Passworts Ihres Dr Burgener Kontos angefordert. Bitte klicken Sie auf die Schaltfläche unten, um ein neues Passwort zu wählen.",
    cta: "Neues Passwort wählen",
    expiry: "Aus Sicherheitsgründen ist dieser Link 15 Minuten gültig.",
    ignore:
      "Falls Sie diese Anfrage nicht gestellt haben, können Sie diese Nachricht ignorieren: Ihr Passwort bleibt unverändert.",
    fallback: "Falls die Schaltfläche nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:",
  },
  withdrawal: {
    subject: (n) => `Ihr Widerruf — Bestellung Nr.${NB}${n}`,
    preheader: "Wir haben Ihren Widerruf erhalten.",
    title: "Wir haben Ihren Widerruf erhalten",
    intro: (n) => `Wir bestätigen den Eingang Ihrer Widerrufserklärung zur Bestellung Nr.${NB}${n}.`,
    next: "Unser Kundenservice wird sich innerhalb von zwei Werktagen mit Ihnen in Verbindung setzen, um die Rücksendung der Artikel zu organisieren.",
    refund:
      "Die Rückzahlung erfolgt spätestens 14 Tage nach Eingang Ihrer Erklärung über dasselbe Zahlungsmittel; wir können sie verweigern, bis wir die Waren wieder zurückerhalten haben.",
    summary: "Zusammenfassung Ihrer Erklärung",
    order: "Bestellnummer",
    name: "Name",
    email: "E-Mail",
    address: "Adresse",
    items: "Betroffene Artikel",
    receivedAt: "Waren erhalten am",
    message: "Nachricht",
    requestDate: "Erklärung eingegangen am",
  },
  welcome: {
    subject: "Willkommen bei Dr Burgener Switzerland",
    preheader: "Ihr Konto wurde erstellt.",
    title: "Willkommen",
    intro:
      "Ihr Dr Burgener Konto wurde erstellt. Sie können nun jederzeit Ihre Bestellungen verfolgen, Ihre Adressen speichern und Ihre Pflegerituale wiederfinden.",
    cta: "Zu meinem Konto",
  },
  contact: {
    subject: (r) => `Wir haben Ihre Nachricht erhalten — ${r}`,
    preheader: "Unser Kundenservice antwortet Ihnen in Kürze.",
    title: "Vielen Dank für Ihre Nachricht",
    intro:
      "Wir haben Ihre Nachricht erhalten. Unser Kundenservice wird Ihnen so bald wie möglich antworten, in der Regel innerhalb von zwei Werktagen.",
    reference: "Referenz",
    yourMessage: "Ihre Nachricht",
  },
  slip: {
    title: "Lieferschein",
    giftTitle: "Geschenk-Lieferschein",
    order: "Bestellnummer",
    date: "Datum",
    shipTo: "Lieferung an",
    items: "Artikel",
    qty: "Menge",
    unitPrice: "Stückpreis",
    lineTotal: "Total",
    samples: "Kostenlose Proben",
    giftMessage: "Geschenknachricht",
    thanks: "Vielen Dank, dass Sie sich für Dr Burgener Switzerland entschieden haben.",
  },
}

const it: Strings = {
  dir: "ltr",
  greeting: (n) => (n ? `Gentile ${n},` : "Gentile Cliente,"),
  signoff: "Cordiali saluti,",
  signature: "Maison Dr Burgener",
  footerHelp: "Per qualsiasi domanda, il nostro Servizio Clienti è a Sua disposizione:",
  order: {
    subject: (n) => `Il Suo ordine n.${NB}${n} — Dr Burgener Switzerland`,
    preheader: "Grazie per il Suo ordine. Ecco il riepilogo.",
    title: "Grazie per il Suo ordine",
    intro:
      "Siamo lieti di confermare il Suo ordine. Il nostro team di Losanna lo sta preparando con la massima cura.",
    number: "Ordine n.",
    date: "Data",
    selection: "La Sua selezione",
    qty: "Quantità",
    subtotal: "Subtotale",
    shipping: "Consegna",
    shippingFree: "Offerta",
    discount: "Sconto",
    tax: "IVA inclusa",
    total: "Totale",
    shippingAddress: "Indirizzo di consegna",
    paymentMethod: "Metodo di pagamento",
    samples: "I Suoi campioni omaggio",
    gift: "Ordine regalo",
    giftNote: "Nessun prezzo sarà indicato nel pacco.",
    giftMessage: "Il Suo messaggio",
    payInvoice: "Fattura",
    payBank: "Bonifico bancario",
    payCard: "Carta di credito",
    payOther: "Pagamento",
    bankTitle: "Bonifico bancario",
    bankIntro: (t) =>
      `La preghiamo di effettuare il bonifico di ${t} indicando il riferimento qui sotto. Il Suo ordine sarà spedito non appena riceveremo il pagamento.`,
    bankReference: "Riferimento",
    bankBeneficiary: "Beneficiario",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "Banca",
    bankPending: "Le nostre coordinate bancarie Le saranno comunicate dal nostro Servizio Clienti.",
    invoiceNote: "Pagamento su fattura — la fattura Le sarà inviata insieme all'ordine.",
    closing: "La ringraziamo per la Sua fiducia.",
  },
  shipment: {
    subject: (n) => `Il Suo ordine n.${NB}${n} è in viaggio`,
    preheader: "Il Suo ordine ha lasciato il nostro laboratorio di Losanna.",
    title: "Il Suo ordine è in viaggio",
    intro: (n) =>
      `Il Suo ordine n.${NB}${n} ha lasciato il nostro laboratorio di Losanna ed è ora in viaggio verso di Lei.`,
    tracking: "Tracciamento della spedizione",
    trackingNumber: "Numero di tracciamento",
    trackCta: "Segui il mio pacco",
    items: "Articoli spediti",
    address: "Indirizzo di consegna",
  },
  reset: {
    subject: "Reimpostazione della password",
    preheader: "Scelga una nuova password per il Suo account Dr Burgener.",
    title: "Reimpostazione della password",
    intro:
      "Ha richiesto di reimpostare la password del Suo account Dr Burgener. La invitiamo a cliccare sul pulsante qui sotto per sceglierne una nuova.",
    cta: "Scegliere una nuova password",
    expiry: "Per la Sua sicurezza, questo link è valido per 15 minuti.",
    ignore:
      "Se non ha effettuato Lei questa richiesta, può semplicemente ignorare questo messaggio: la Sua password resta invariata.",
    fallback: "Se il pulsante non funziona, copi questo link nel Suo browser:",
  },
  withdrawal: {
    subject: (n) => `La Sua richiesta di recesso — ordine n.${NB}${n}`,
    preheader: "Abbiamo ricevuto la Sua richiesta di recesso.",
    title: "Abbiamo ricevuto la Sua richiesta di recesso",
    intro: (n) =>
      `Confermiamo la ricezione della Sua dichiarazione di recesso relativa all'ordine n.${NB}${n}.`,
    next: "Il nostro Servizio Clienti La contatterà entro due giorni lavorativi per organizzare la restituzione degli articoli.",
    refund:
      "Il rimborso avverrà al più tardi entro 14 giorni dal ricevimento della Sua dichiarazione, con lo stesso mezzo di pagamento; potrà essere sospeso fino al ricevimento degli articoli restituiti.",
    summary: "Riepilogo della Sua dichiarazione",
    order: "Ordine n.",
    name: "Nome",
    email: "E-mail",
    address: "Indirizzo",
    items: "Articoli interessati",
    receivedAt: "Articoli ricevuti il",
    message: "Messaggio",
    requestDate: "Dichiarazione ricevuta il",
  },
  welcome: {
    subject: "Le diamo il benvenuto da Dr Burgener Switzerland",
    preheader: "Il Suo account è stato creato.",
    title: "Le diamo il benvenuto",
    intro:
      "Il Suo account Dr Burgener è stato creato. Ora può seguire i Suoi ordini, salvare i Suoi indirizzi e ritrovare i Suoi rituali di bellezza in qualsiasi momento.",
    cta: "Accedere al mio account",
  },
  contact: {
    subject: (r) => `Abbiamo ricevuto il Suo messaggio — ${r}`,
    preheader: "Il nostro Servizio Clienti Le risponderà a breve.",
    title: "Grazie per il Suo messaggio",
    intro:
      "Abbiamo ricevuto il Suo messaggio. Il nostro Servizio Clienti Le risponderà al più presto, di norma entro due giorni lavorativi.",
    reference: "Riferimento",
    yourMessage: "Il Suo messaggio",
  },
  slip: {
    title: "Documento di consegna",
    giftTitle: "Documento di consegna regalo",
    order: "Ordine n.",
    date: "Data",
    shipTo: "Consegnare a",
    items: "Articoli",
    qty: "Qtà",
    unitPrice: "Prezzo unitario",
    lineTotal: "Totale",
    samples: "Campioni omaggio",
    giftMessage: "Messaggio regalo",
    thanks: "Grazie per aver scelto Dr Burgener Switzerland.",
  },
}

const es: Strings = {
  dir: "ltr",
  greeting: (n) => (n ? `Estimado/a ${n}:` : "Estimado/a cliente:"),
  signoff: "Atentamente,",
  signature: "Maison Dr Burgener",
  footerHelp: "Para cualquier consulta, nuestro Servicio de Atención al Cliente está a su disposición:",
  order: {
    subject: (n) => `Su pedido n.º${NB}${n} — Dr Burgener Switzerland`,
    preheader: "Gracias por su pedido. Este es su resumen.",
    title: "Gracias por su pedido",
    intro:
      "Nos complace confirmar su pedido. Nuestro equipo de Lausana lo está preparando con el máximo cuidado.",
    number: "Pedido n.º",
    date: "Fecha",
    selection: "Su selección",
    qty: "Cantidad",
    subtotal: "Subtotal",
    shipping: "Envío",
    shippingFree: "Gratuito",
    discount: "Descuento",
    tax: "IVA incluido",
    total: "Total",
    shippingAddress: "Dirección de entrega",
    paymentMethod: "Forma de pago",
    samples: "Sus muestras de regalo",
    gift: "Pedido de regalo",
    giftNote: "El paquete no incluirá ningún precio.",
    giftMessage: "Su mensaje",
    payInvoice: "Factura",
    payBank: "Transferencia bancaria",
    payCard: "Tarjeta",
    payOther: "Pago",
    bankTitle: "Transferencia bancaria",
    bankIntro: (t) =>
      `Le rogamos que realice la transferencia de ${t} indicando la referencia que figura a continuación. Su pedido se enviará en cuanto recibamos el pago.`,
    bankReference: "Referencia",
    bankBeneficiary: "Beneficiario",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "Banco",
    bankPending: "Nuestro Servicio de Atención al Cliente le facilitará nuestros datos bancarios.",
    invoiceNote: "Pago contra factura — la factura se le enviará junto con su pedido.",
    closing: "Le agradecemos su confianza.",
  },
  shipment: {
    subject: (n) => `Su pedido n.º${NB}${n} está en camino`,
    preheader: "Su pedido ha salido de nuestro laboratorio de Lausana.",
    title: "Su pedido está en camino",
    intro: (n) =>
      `Su pedido n.º${NB}${n} ha salido de nuestro laboratorio de Lausana y se encuentra en camino.`,
    tracking: "Seguimiento del envío",
    trackingNumber: "Número de seguimiento",
    trackCta: "Seguir mi paquete",
    items: "Artículos enviados",
    address: "Dirección de entrega",
  },
  reset: {
    subject: "Restablecimiento de su contraseña",
    preheader: "Elija una nueva contraseña para su cuenta Dr Burgener.",
    title: "Restablecimiento de su contraseña",
    intro:
      "Ha solicitado restablecer la contraseña de su cuenta Dr Burgener. Le invitamos a hacer clic en el botón siguiente para elegir una nueva.",
    cta: "Elegir una nueva contraseña",
    expiry: "Por su seguridad, este enlace es válido durante 15 minutos.",
    ignore: "Si no ha realizado esta solicitud, ignore este mensaje: su contraseña no se modificará.",
    fallback: "Si el botón no funciona, copie este enlace en su navegador:",
  },
  withdrawal: {
    subject: (n) => `Su solicitud de desistimiento — pedido n.º${NB}${n}`,
    preheader: "Hemos recibido su solicitud de desistimiento.",
    title: "Hemos recibido su solicitud de desistimiento",
    intro: (n) => `Acusamos recibo de su declaración de desistimiento relativa al pedido n.º${NB}${n}.`,
    next: "Nuestro Servicio de Atención al Cliente se pondrá en contacto con usted en un plazo de dos días hábiles para organizar la devolución de los artículos.",
    refund:
      "El reembolso se efectuará a más tardar 14 días después de la recepción de su declaración, por el mismo medio de pago; podrá retenerse hasta haber recibido los artículos devueltos.",
    summary: "Resumen de su declaración",
    order: "Pedido n.º",
    name: "Nombre",
    email: "Correo electrónico",
    address: "Dirección",
    items: "Artículos afectados",
    receivedAt: "Artículos recibidos el",
    message: "Mensaje",
    requestDate: "Declaración recibida el",
  },
  welcome: {
    subject: "Le damos la bienvenida a Dr Burgener Switzerland",
    preheader: "Su cuenta ha sido creada.",
    title: "Le damos la bienvenida",
    intro:
      "Su cuenta Dr Burgener ha sido creada. A partir de ahora puede seguir sus pedidos, guardar sus direcciones y consultar sus rituales de cuidado en cualquier momento.",
    cta: "Acceder a mi cuenta",
  },
  contact: {
    subject: (r) => `Hemos recibido su mensaje — ${r}`,
    preheader: "Nuestro Servicio de Atención al Cliente le responderá en breve.",
    title: "Gracias por su mensaje",
    intro:
      "Hemos recibido su mensaje. Nuestro Servicio de Atención al Cliente le responderá lo antes posible, normalmente en un plazo de dos días hábiles.",
    reference: "Referencia",
    yourMessage: "Su mensaje",
  },
  slip: {
    title: "Albarán de entrega",
    giftTitle: "Albarán de regalo",
    order: "Pedido n.º",
    date: "Fecha",
    shipTo: "Entregar a",
    items: "Artículos",
    qty: "Cant.",
    unitPrice: "Precio unitario",
    lineTotal: "Total",
    samples: "Muestras de regalo",
    giftMessage: "Mensaje de regalo",
    thanks: "Gracias por elegir Dr Burgener Switzerland.",
  },
}

const pt: Strings = {
  dir: "ltr",
  greeting: (n) => (n ? `Estimado(a) ${n},` : "Estimado(a) Cliente,"),
  signoff: "Com os melhores cumprimentos,",
  signature: "Maison Dr Burgener",
  footerHelp: "Para qualquer questão, o nosso Serviço de Apoio ao Cliente está ao seu dispor:",
  order: {
    subject: (n) => `A sua encomenda n.º${NB}${n} — Dr Burgener Switzerland`,
    preheader: "Obrigado pela sua encomenda. Eis o seu resumo.",
    title: "Obrigado pela sua encomenda",
    intro:
      "Temos o prazer de confirmar a sua encomenda. A nossa equipa em Lausana está a prepará-la com o máximo cuidado.",
    number: "Encomenda n.º",
    date: "Data",
    selection: "A sua seleção",
    qty: "Quantidade",
    subtotal: "Subtotal",
    shipping: "Entrega",
    shippingFree: "Oferta",
    discount: "Desconto",
    tax: "IVA incluído",
    total: "Total",
    shippingAddress: "Morada de entrega",
    paymentMethod: "Método de pagamento",
    samples: "As suas amostras oferta",
    gift: "Encomenda para oferta",
    giftNote: "Nenhum preço constará da embalagem.",
    giftMessage: "A sua mensagem",
    payInvoice: "Fatura",
    payBank: "Transferência bancária",
    payCard: "Cartão",
    payOther: "Pagamento",
    bankTitle: "Transferência bancária",
    bankIntro: (t) =>
      `Pedimos-lhe que efetue a transferência de ${t}, indicando a referência abaixo. A sua encomenda será expedida assim que recebermos o pagamento.`,
    bankReference: "Referência",
    bankBeneficiary: "Beneficiário",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "Banco",
    bankPending: "Os nossos dados bancários ser-lhe-ão comunicados pelo nosso Serviço de Apoio ao Cliente.",
    invoiceNote: "Pagamento por fatura — a fatura ser-lhe-á enviada com a sua encomenda.",
    closing: "Agradecemos a sua confiança.",
  },
  shipment: {
    subject: (n) => `A sua encomenda n.º${NB}${n} está a caminho`,
    preheader: "A sua encomenda saiu do nosso laboratório em Lausana.",
    title: "A sua encomenda está a caminho",
    intro: (n) => `A sua encomenda n.º${NB}${n} saiu do nosso laboratório em Lausana e está a caminho.`,
    tracking: "Seguimento do envio",
    trackingNumber: "Número de seguimento",
    trackCta: "Seguir a minha encomenda",
    items: "Artigos enviados",
    address: "Morada de entrega",
  },
  reset: {
    subject: "Redefinição da sua palavra-passe",
    preheader: "Escolha uma nova palavra-passe para a sua conta Dr Burgener.",
    title: "Redefinição da sua palavra-passe",
    intro:
      "Pediu a redefinição da palavra-passe da sua conta Dr Burgener. Convidamo-lo(a) a clicar no botão abaixo para escolher uma nova.",
    cta: "Escolher uma nova palavra-passe",
    expiry: "Para sua segurança, esta ligação é válida durante 15 minutos.",
    ignore:
      "Se não fez este pedido, ignore simplesmente esta mensagem: a sua palavra-passe permanece inalterada.",
    fallback: "Se o botão não funcionar, copie esta ligação para o seu navegador:",
  },
  withdrawal: {
    subject: (n) => `O seu pedido de livre resolução — encomenda n.º${NB}${n}`,
    preheader: "Recebemos o seu pedido de livre resolução.",
    title: "Recebemos o seu pedido de livre resolução",
    intro: (n) =>
      `Confirmamos a receção da sua declaração de livre resolução relativa à encomenda n.º${NB}${n}.`,
    next: "O nosso Serviço de Apoio ao Cliente entrará em contacto consigo no prazo de dois dias úteis para organizar a devolução dos artigos.",
    refund:
      "O reembolso será efetuado no prazo máximo de 14 dias a contar da receção da sua declaração, pelo mesmo meio de pagamento; poderá ser retido até à receção dos artigos devolvidos.",
    summary: "Resumo da sua declaração",
    order: "Encomenda n.º",
    name: "Nome",
    email: "E-mail",
    address: "Morada",
    items: "Artigos em causa",
    receivedAt: "Artigos recebidos em",
    message: "Mensagem",
    requestDate: "Declaração recebida em",
  },
  welcome: {
    subject: "Bem-vindo(a) à Dr Burgener Switzerland",
    preheader: "A sua conta foi criada.",
    title: "Bem-vindo(a)",
    intro:
      "A sua conta Dr Burgener foi criada. Pode agora acompanhar as suas encomendas, guardar as suas moradas e encontrar os seus rituais de cuidado a qualquer momento.",
    cta: "Aceder à minha conta",
  },
  contact: {
    subject: (r) => `Recebemos a sua mensagem — ${r}`,
    preheader: "O nosso Serviço de Apoio ao Cliente responderá em breve.",
    title: "Obrigado pela sua mensagem",
    intro:
      "Recebemos a sua mensagem. O nosso Serviço de Apoio ao Cliente responder-lhe-á com a maior brevidade, normalmente no prazo de dois dias úteis.",
    reference: "Referência",
    yourMessage: "A sua mensagem",
  },
  slip: {
    title: "Guia de remessa",
    giftTitle: "Guia de remessa para oferta",
    order: "Encomenda n.º",
    date: "Data",
    shipTo: "Entregar a",
    items: "Artigos",
    qty: "Qtd.",
    unitPrice: "Preço unitário",
    lineTotal: "Total",
    samples: "Amostras oferta",
    giftMessage: "Mensagem de oferta",
    thanks: "Obrigado por ter escolhido a Dr Burgener Switzerland.",
  },
}

const ar: Strings = {
  dir: "rtl",
  greeting: (n) => (n ? `حضرة ${n}،` : "عميلنا العزيز،"),
  signoff: "مع خالص التحيات،",
  signature: "دار Dr Burgener",
  footerHelp: "لأي استفسار، يسعد فريق خدمة العملاء لدينا بخدمتكم على:",
  order: {
    subject: (n) => `طلبكم رقم ${n} — Dr Burgener Switzerland`,
    preheader: "شكراً لطلبكم. إليكم ملخص الطلب.",
    title: "شكراً لطلبكم",
    intro: "يسعدنا أن نؤكد طلبكم. يقوم فريقنا في لوزان بتحضيره بأقصى درجات العناية.",
    number: "رقم الطلب",
    date: "التاريخ",
    selection: "اختياركم",
    qty: "الكمية",
    subtotal: "المجموع الفرعي",
    shipping: "التوصيل",
    shippingFree: "مجاني",
    discount: "الخصم",
    tax: "شاملة ضريبة القيمة المضافة",
    total: "الإجمالي",
    shippingAddress: "عنوان التوصيل",
    paymentMethod: "طريقة الدفع",
    samples: "عيناتكم المهداة",
    gift: "طلب هدية",
    giftNote: "لن تُذكر أي أسعار داخل الطرد.",
    giftMessage: "رسالتكم",
    payInvoice: "فاتورة",
    payBank: "تحويل مصرفي",
    payCard: "بطاقة مصرفية",
    payOther: "الدفع",
    bankTitle: "تحويل مصرفي",
    bankIntro: (t) => `يُرجى تحويل مبلغ ${t} مع ذكر المرجع أدناه. سيتم شحن طلبكم فور استلام الدفعة.`,
    bankReference: "المرجع",
    bankBeneficiary: "المستفيد",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "المصرف",
    bankPending: "سيقوم فريق خدمة العملاء لدينا بإرسال بياناتنا المصرفية إليكم.",
    invoiceNote: "الدفع بموجب فاتورة — سترسل إليكم الفاتورة مع طلبكم.",
    closing: "نشكركم على ثقتكم.",
  },
  shipment: {
    subject: (n) => `طلبكم رقم ${n} في الطريق إليكم`,
    preheader: "غادر طلبكم مختبرنا في لوزان.",
    title: "طلبكم في الطريق إليكم",
    intro: (n) => `غادر طلبكم رقم ${n} مختبرنا في لوزان وهو الآن في الطريق إليكم.`,
    tracking: "تتبع الشحنة",
    trackingNumber: "رقم التتبع",
    trackCta: "تتبع طردي",
    items: "المنتجات المشحونة",
    address: "عنوان التوصيل",
  },
  reset: {
    subject: "إعادة تعيين كلمة المرور",
    preheader: "اختاروا كلمة مرور جديدة لحسابكم لدى Dr Burgener.",
    title: "إعادة تعيين كلمة المرور",
    intro:
      "لقد طلبتم إعادة تعيين كلمة المرور الخاصة بحسابكم لدى Dr Burgener. يُرجى النقر على الزر أدناه لاختيار كلمة مرور جديدة.",
    cta: "اختيار كلمة مرور جديدة",
    expiry: "حفاظاً على أمانكم، هذا الرابط صالح لمدة 15 دقيقة.",
    ignore: "إذا لم تقوموا بهذا الطلب، يمكنكم تجاهل هذه الرسالة ببساطة: تبقى كلمة المرور الخاصة بكم دون تغيير.",
    fallback: "إذا لم يعمل الزر، انسخوا هذا الرابط في متصفحكم:",
  },
  withdrawal: {
    subject: (n) => `طلب العدول الخاص بكم — الطلب رقم ${n}`,
    preheader: "لقد استلمنا طلب العدول الخاص بكم.",
    title: "لقد استلمنا طلب العدول الخاص بكم",
    intro: (n) => `نؤكد استلام إشعار العدول الخاص بكم المتعلق بالطلب رقم ${n}.`,
    next: "سيتواصل معكم فريق خدمة العملاء خلال يومي عمل لتنظيم إرجاع المنتجات.",
    refund:
      "سيتم رد المبلغ في موعد أقصاه 14 يوماً من تاريخ استلام إشعاركم، بوسيلة الدفع نفسها؛ ويجوز تأجيله إلى حين استلام المنتجات المرتجعة.",
    summary: "ملخص إشعاركم",
    order: "رقم الطلب",
    name: "الاسم",
    email: "البريد الإلكتروني",
    address: "العنوان",
    items: "المنتجات المعنية",
    receivedAt: "تاريخ استلام المنتجات",
    message: "الرسالة",
    requestDate: "تاريخ استلام الإشعار",
  },
  welcome: {
    subject: "مرحباً بكم في Dr Burgener Switzerland",
    preheader: "تم إنشاء حسابكم.",
    title: "مرحباً بكم",
    intro:
      "تم إنشاء حسابكم لدى Dr Burgener. يمكنكم الآن متابعة طلباتكم وحفظ عناوينكم والعودة إلى طقوس العناية الخاصة بكم في أي وقت.",
    cta: "الدخول إلى حسابي",
  },
  contact: {
    subject: (r) => `لقد استلمنا رسالتكم — ${r}`,
    preheader: "سيرد عليكم فريق خدمة العملاء قريباً.",
    title: "شكراً لرسالتكم",
    intro: "لقد استلمنا رسالتكم. سيرد عليكم فريق خدمة العملاء في أقرب وقت ممكن، عادةً خلال يومي عمل.",
    reference: "المرجع",
    yourMessage: "رسالتكم",
  },
  slip: {
    title: "قسيمة التسليم",
    giftTitle: "قسيمة الهدية",
    order: "رقم الطلب",
    date: "التاريخ",
    shipTo: "التسليم إلى",
    items: "المنتجات",
    qty: "الكمية",
    unitPrice: "سعر الوحدة",
    lineTotal: "الإجمالي",
    samples: "العينات المهداة",
    giftMessage: "رسالة الهدية",
    thanks: "شكراً لاختياركم Dr Burgener Switzerland.",
  },
}

const zh: Strings = {
  dir: "ltr",
  greeting: (n) => (n ? `尊敬的${n}：` : "尊敬的客户："),
  signoff: "谨致问候，",
  signature: "Dr Burgener Switzerland",
  footerHelp: "如有任何疑问，欢迎联系我们的客户服务：",
  order: {
    subject: (n) => `您的订单（编号 ${n}）— Dr Burgener Switzerland`,
    preheader: "感谢您的订购，以下为订单摘要。",
    title: "感谢您的订购",
    intro: "我们很高兴确认您的订单。洛桑的团队正以最细致的用心为您准备。",
    number: "订单编号",
    date: "日期",
    selection: "您的甄选",
    qty: "数量",
    subtotal: "小计",
    shipping: "配送",
    shippingFree: "免费",
    discount: "优惠",
    tax: "含增值税",
    total: "总计",
    shippingAddress: "收货地址",
    paymentMethod: "付款方式",
    samples: "您的赠送小样",
    gift: "礼品订单",
    giftNote: "包裹内将不附任何价格信息。",
    giftMessage: "您的留言",
    payInvoice: "发票付款",
    payBank: "银行转账",
    payCard: "银行卡",
    payOther: "付款",
    bankTitle: "银行转账",
    bankIntro: (t) => `请转账 ${t}，并注明以下参考号。我们将在收到款项后立即为您发货。`,
    bankReference: "参考号",
    bankBeneficiary: "收款人",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "银行",
    bankPending: "我们的客户服务团队将向您提供银行账户信息。",
    invoiceNote: "发票付款 — 发票将随订单一并寄送给您。",
    closing: "感谢您的信任。",
  },
  shipment: {
    subject: (n) => `您的订单（编号 ${n}）已发货`,
    preheader: "您的订单已从我们位于洛桑的实验室发出。",
    title: "您的订单已发货",
    intro: (n) => `您的订单（编号 ${n}）已从我们位于洛桑的实验室发出，正在寄往您的途中。`,
    tracking: "物流追踪",
    trackingNumber: "运单号",
    trackCta: "追踪我的包裹",
    items: "已发货商品",
    address: "收货地址",
  },
  reset: {
    subject: "重置您的密码",
    preheader: "为您的 Dr Burgener 账户设置新密码。",
    title: "重置您的密码",
    intro: "您已申请重置 Dr Burgener 账户的密码。请点击下方按钮设置新密码。",
    cta: "设置新密码",
    expiry: "为保障您的安全，此链接有效期为 15 分钟。",
    ignore: "如果这不是您本人的操作，请忽略此邮件，您的密码将保持不变。",
    fallback: "如果按钮无法使用，请将以下链接复制到浏览器中：",
  },
  withdrawal: {
    subject: (n) => `您的撤销申请 — 订单编号 ${n}`,
    preheader: "我们已收到您的撤销申请。",
    title: "我们已收到您的撤销申请",
    intro: (n) => `我们确认已收到您关于订单（编号 ${n}）的撤销声明。`,
    next: "我们的客户服务团队将在两个工作日内与您联系，安排退货事宜。",
    refund: "退款将在收到您的声明后 14 天内以原支付方式退还；在收到退回商品之前，我们可暂缓退款。",
    summary: "您的声明摘要",
    order: "订单编号",
    name: "姓名",
    email: "电子邮箱",
    address: "地址",
    items: "涉及商品",
    receivedAt: "收货日期",
    message: "留言",
    requestDate: "声明收到日期",
  },
  welcome: {
    subject: "欢迎来到 Dr Burgener Switzerland",
    preheader: "您的账户已创建。",
    title: "欢迎",
    intro: "您的 Dr Burgener 账户已成功创建。您现在可以随时查看订单、保存地址并找回您的护肤仪式。",
    cta: "进入我的账户",
  },
  contact: {
    subject: (r) => `我们已收到您的留言 — ${r}`,
    preheader: "我们的客户服务团队将尽快回复您。",
    title: "感谢您的留言",
    intro: "我们已收到您的留言。客户服务团队将尽快回复您，通常在两个工作日内。",
    reference: "参考号",
    yourMessage: "您的留言",
  },
  slip: {
    title: "装箱单",
    giftTitle: "礼品装箱单",
    order: "订单编号",
    date: "日期",
    shipTo: "收货人",
    items: "商品",
    qty: "数量",
    unitPrice: "单价",
    lineTotal: "合计",
    samples: "赠送小样",
    giftMessage: "礼品留言",
    thanks: "感谢您选择 Dr Burgener Switzerland。",
  },
}

const ja: Strings = {
  dir: "ltr",
  greeting: (n) => (n ? `${n} 様` : "お客様"),
  signoff: "今後ともどうぞよろしくお願い申し上げます。",
  signature: "Dr Burgener Switzerland",
  footerHelp: "ご不明な点がございましたら、カスタマーサービスまでお気軽にお問い合わせください：",
  order: {
    subject: (n) => `ご注文の確認（注文番号 ${n}）— Dr Burgener Switzerland`,
    preheader: "ご注文いただき誠にありがとうございます。ご注文内容をお知らせいたします。",
    title: "ご注文ありがとうございます",
    intro: "ご注文を確かに承りました。ローザンヌのチームが細心の注意を払ってご用意いたします。",
    number: "注文番号",
    date: "注文日",
    selection: "ご注文商品",
    qty: "数量",
    subtotal: "小計",
    shipping: "配送料",
    shippingFree: "無料",
    discount: "割引",
    tax: "うち付加価値税",
    total: "合計",
    shippingAddress: "お届け先",
    paymentMethod: "お支払い方法",
    samples: "無料サンプル",
    gift: "ギフト注文",
    giftNote: "お荷物には価格を記載いたしません。",
    giftMessage: "メッセージ",
    payInvoice: "請求書払い",
    payBank: "銀行振込",
    payCard: "クレジットカード",
    payOther: "お支払い",
    bankTitle: "銀行振込",
    bankIntro: (t) =>
      `下記の参照番号をご記入のうえ、${t} をお振り込みください。ご入金を確認次第、商品を発送いたします。`,
    bankReference: "参照番号",
    bankBeneficiary: "受取人",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "銀行名",
    bankPending: "振込先の口座情報は、カスタマーサービスより別途ご案内いたします。",
    invoiceNote: "請求書払い — 請求書はご注文の商品に同封してお送りいたします。",
    closing: "このたびはご愛顧を賜り、誠にありがとうございます。",
  },
  shipment: {
    subject: (n) => `ご注文の商品を発送いたしました（注文番号 ${n}）`,
    preheader: "ご注文の商品がローザンヌのラボラトリーより発送されました。",
    title: "ご注文の商品を発送いたしました",
    intro: (n) => `ご注文（注文番号 ${n}）の商品をローザンヌのラボラトリーより発送いたしました。`,
    tracking: "配送状況",
    trackingNumber: "追跡番号",
    trackCta: "配送状況を確認する",
    items: "発送商品",
    address: "お届け先",
  },
  reset: {
    subject: "パスワード再設定のご案内",
    preheader: "Dr Burgener アカウントの新しいパスワードを設定してください。",
    title: "パスワードの再設定",
    intro:
      "Dr Burgener アカウントのパスワード再設定のリクエストを承りました。下のボタンより新しいパスワードを設定してください。",
    cta: "新しいパスワードを設定する",
    expiry: "安全のため、このリンクの有効期限は15分間です。",
    ignore: "お心当たりのない場合は、このメールを破棄してください。パスワードは変更されません。",
    fallback: "ボタンが機能しない場合は、以下のリンクをブラウザにコピーしてください：",
  },
  withdrawal: {
    subject: (n) => `撤回のお申し出について（注文番号 ${n}）`,
    preheader: "撤回のお申し出を承りました。",
    title: "撤回のお申し出を承りました",
    intro: (n) => `ご注文（注文番号 ${n}）に関する撤回のお申し出を確かに受領いたしました。`,
    next: "商品のご返送について、2営業日以内にカスタマーサービスよりご連絡いたします。",
    refund:
      "返金は、お申し出の受領から14日以内に、お支払い時と同じ方法にて行います。返品商品の到着を確認するまで返金を保留させていただく場合がございます。",
    summary: "お申し出内容",
    order: "注文番号",
    name: "お名前",
    email: "メールアドレス",
    address: "ご住所",
    items: "対象商品",
    receivedAt: "商品受領日",
    message: "メッセージ",
    requestDate: "お申し出受領日",
  },
  welcome: {
    subject: "Dr Burgener Switzerland へようこそ",
    preheader: "アカウントが作成されました。",
    title: "ようこそ",
    intro:
      "Dr Burgener アカウントの作成が完了いたしました。ご注文状況の確認、ご住所の登録、スキンケアのリチュアルをいつでもご利用いただけます。",
    cta: "マイアカウントへ",
  },
  contact: {
    subject: (r) => `お問い合わせを承りました — ${r}`,
    preheader: "カスタマーサービスより追ってご連絡いたします。",
    title: "お問い合わせありがとうございます",
    intro: "お問い合わせを確かに承りました。通常2営業日以内に、カスタマーサービスよりご返信いたします。",
    reference: "受付番号",
    yourMessage: "お問い合わせ内容",
  },
  slip: {
    title: "納品書",
    giftTitle: "ギフト用納品書",
    order: "注文番号",
    date: "日付",
    shipTo: "お届け先",
    items: "商品",
    qty: "数量",
    unitPrice: "単価",
    lineTotal: "合計",
    samples: "無料サンプル",
    giftMessage: "ギフトメッセージ",
    thanks: "Dr Burgener Switzerland をお選びいただき、誠にありがとうございます。",
  },
}

const ko: Strings = {
  dir: "ltr",
  greeting: (n) => (n ? `${n} 고객님,` : "고객님,"),
  signoff: "감사합니다.",
  signature: "Dr Burgener Switzerland",
  footerHelp: "문의 사항이 있으시면 고객 서비스로 언제든지 연락해 주십시오:",
  order: {
    subject: (n) => `주문이 확인되었습니다 (주문 번호 ${n}) — Dr Burgener Switzerland`,
    preheader: "주문해 주셔서 감사합니다. 주문 내역을 안내해 드립니다.",
    title: "주문해 주셔서 감사합니다",
    intro: "고객님의 주문이 확인되었습니다. 로잔의 저희 팀이 정성을 다해 준비하고 있습니다.",
    number: "주문 번호",
    date: "주문일",
    selection: "주문 상품",
    qty: "수량",
    subtotal: "소계",
    shipping: "배송비",
    shippingFree: "무료",
    discount: "할인",
    tax: "부가세 포함",
    total: "합계",
    shippingAddress: "배송지",
    paymentMethod: "결제 수단",
    samples: "증정 샘플",
    gift: "선물 주문",
    giftNote: "소포에는 가격이 표시되지 않습니다.",
    giftMessage: "메시지",
    payInvoice: "청구서 결제",
    payBank: "계좌 이체",
    payCard: "카드",
    payOther: "결제",
    bankTitle: "계좌 이체",
    bankIntro: (t) =>
      `아래 참조 번호를 기재하여 ${t}을(를) 이체해 주십시오. 입금이 확인되는 즉시 상품을 발송해 드립니다.`,
    bankReference: "참조 번호",
    bankBeneficiary: "예금주",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    bankName: "은행",
    bankPending: "저희 계좌 정보는 고객 서비스에서 별도로 안내해 드립니다.",
    invoiceNote: "청구서 결제 — 청구서는 주문 상품과 함께 보내 드립니다.",
    closing: "저희를 신뢰해 주셔서 감사합니다.",
  },
  shipment: {
    subject: (n) => `주문하신 상품이 발송되었습니다 (주문 번호 ${n})`,
    preheader: "주문하신 상품이 로잔 연구소에서 출고되었습니다.",
    title: "주문하신 상품이 발송되었습니다",
    intro: (n) => `주문 번호 ${n}의 상품이 로잔 연구소에서 출고되어 고객님께 배송 중입니다.`,
    tracking: "배송 조회",
    trackingNumber: "운송장 번호",
    trackCta: "배송 조회하기",
    items: "발송 상품",
    address: "배송지",
  },
  reset: {
    subject: "비밀번호 재설정 안내",
    preheader: "Dr Burgener 계정의 새 비밀번호를 설정해 주십시오.",
    title: "비밀번호 재설정",
    intro:
      "Dr Burgener 계정의 비밀번호 재설정을 요청하셨습니다. 아래 버튼을 눌러 새 비밀번호를 설정해 주십시오.",
    cta: "새 비밀번호 설정",
    expiry: "보안을 위해 이 링크는 15분 동안만 유효합니다.",
    ignore: "요청하신 적이 없다면 이 메시지를 무시하셔도 됩니다. 비밀번호는 변경되지 않습니다.",
    fallback: "버튼이 작동하지 않으면 아래 링크를 브라우저에 복사해 주십시오:",
  },
  withdrawal: {
    subject: (n) => `청약 철회 요청 접수 (주문 번호 ${n})`,
    preheader: "청약 철회 요청이 접수되었습니다.",
    title: "청약 철회 요청이 접수되었습니다",
    intro: (n) => `주문 번호 ${n}에 대한 청약 철회 의사 표시를 접수하였음을 알려 드립니다.`,
    next: "상품 반송 절차를 안내해 드리기 위해 영업일 기준 2일 이내에 고객 서비스에서 연락드리겠습니다.",
    refund:
      "환불은 의사 표시를 접수한 날로부터 14일 이내에 동일한 결제 수단으로 처리되며, 반송 상품을 수령할 때까지 보류될 수 있습니다.",
    summary: "접수 내용",
    order: "주문 번호",
    name: "성명",
    email: "이메일",
    address: "주소",
    items: "해당 상품",
    receivedAt: "상품 수령일",
    message: "메시지",
    requestDate: "접수일",
  },
  welcome: {
    subject: "Dr Burgener Switzerland에 오신 것을 환영합니다",
    preheader: "계정이 생성되었습니다.",
    title: "환영합니다",
    intro:
      "Dr Burgener 계정이 생성되었습니다. 이제 언제든지 주문 내역을 확인하고, 배송지를 저장하고, 스킨케어 리추얼을 찾아보실 수 있습니다.",
    cta: "내 계정으로 이동",
  },
  contact: {
    subject: (r) => `문의가 접수되었습니다 — ${r}`,
    preheader: "고객 서비스에서 곧 답변해 드리겠습니다.",
    title: "문의해 주셔서 감사합니다",
    intro:
      "문의가 정상적으로 접수되었습니다. 고객 서비스에서 가능한 한 빨리, 보통 영업일 기준 2일 이내에 답변해 드리겠습니다.",
    reference: "접수 번호",
    yourMessage: "문의 내용",
  },
  slip: {
    title: "배송 명세서",
    giftTitle: "선물 배송 명세서",
    order: "주문 번호",
    date: "날짜",
    shipTo: "받는 분",
    items: "상품",
    qty: "수량",
    unitPrice: "단가",
    lineTotal: "합계",
    samples: "증정 샘플",
    giftMessage: "선물 메시지",
    thanks: "Dr Burgener Switzerland를 선택해 주셔서 감사합니다.",
  },
}

export const STRINGS: Record<Lang, Strings> = { en, fr, de, it, es, pt, ar, zh, ja, ko }

/** Locale Intl par défaut quand la commande ne porte qu'une langue. */
const DEFAULT_INTL: Record<Lang, string> = {
  en: "en-GB",
  fr: "fr-CH",
  de: "de-CH",
  it: "it-CH",
  es: "es-ES",
  pt: "pt-PT",
  ar: "ar",
  zh: "zh-CN",
  ja: "ja-JP",
  ko: "ko-KR",
}

/** 'fr-FR' → 'fr', 'zh-Hant' → 'zh', inconnu → 'en'. */
export function resolveLang(locale?: unknown): Lang {
  if (typeof locale !== "string" || !locale) return "en"
  const base = locale.trim().toLowerCase().split(/[-_]/)[0] as Lang
  return (LANGS as readonly string[]).includes(base) ? base : "en"
}

/** Locale BCP-47 valide pour Intl (chiffres latins en arabe : cohérent avec n° de commande/IBAN). */
export function resolveIntl(locale: unknown, lang: Lang): string {
  let tag = DEFAULT_INTL[lang]
  if (typeof locale === "string" && resolveLang(locale) === lang) {
    try {
      tag = Intl.getCanonicalLocales(locale.replace("_", "-"))[0] ?? tag
    } catch {
      // locale invalide : défaut de la langue
    }
  }
  return lang === "ar" ? `${tag}-u-nu-latn` : tag
}
