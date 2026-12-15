"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useParams } from "next/navigation"

import { track, toItem } from "@lib/analytics/track"
import { addToCart } from "@lib/data/cart"
import { useT } from "@lib/i18n"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { typo } from "@lib/util/typography"
import { getWishlistProducts, type WishlistProduct } from "@lib/wishlist/actions"
import {
  addToWishlist,
  parseSharedItems,
  useWishlist,
  wishlistShareUrl,
} from "@lib/wishlist/store"
import RecentlyViewed from "@modules/catalog/components/recently-viewed"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, buttonVariants, clx } from "@modules/common/components/ui"
import CardImage from "@modules/products/components/card-image"
import WishlistHeart from "@modules/wishlist/components/wishlist-heart"

type Products = Record<string, WishlistProduct | null>

/** Charge (une fois) les cartes des handles demandés. */
function useProducts(handles: string[], countryCode: string) {
  const [products, setProducts] = useState<Products>({})
  const requested = useRef(new Set<string>())
  const key = handles.join(",")

  useEffect(() => {
    const missing = handles.filter((h) => !requested.current.has(h))
    if (!missing.length) return
    missing.forEach((h) => requested.current.add(h))
    getWishlistProducts(missing, countryCode)
      .then((rows) => {
        setProducts((prev) => {
          const next = { ...prev }
          for (const h of missing) next[h] = rows.find((r) => r.handle === h) ?? null
          return next
        })
      })
      .catch(() => missing.forEach((h) => requested.current.delete(h)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, countryCode])

  return products
}

function CardSkeleton() {
  return (
    <li aria-hidden className="animate-pulse">
      <div className="aspect-[4/3] w-full bg-ivory-deep" />
      <div className="mt-4 h-3 w-3/4 bg-ivory-deep" />
      <div className="mt-6 h-10 w-full bg-ivory-deep" />
    </li>
  )
}

function WishlistCard({
  product,
  countryCode,
  index,
}: {
  product: WishlistProduct
  countryCode: string
  index: number
}) {
  const t = useT()
  const [state, setState] = useState<"idle" | "adding" | "added" | "error">("idle")

  const onAdd = async () => {
    if (!product.variantId || state === "adding") return
    setState("adding")
    try {
      await addToCart({ variantId: product.variantId, quantity: 1, countryCode })
      notifyCartUpdated()
      track("add_to_cart", {
        currency: product.currency ?? undefined,
        items: [
          toItem({
            handle: product.handle,
            title: product.title,
            variant: product.variantTitle,
            price: product.price,
            quantity: 1,
            listName: "wishlist",
          }),
        ],
      })
      setState("added")
      window.setTimeout(() => setState("idle"), 2000)
    } catch {
      setState("error")
    }
  }

  return (
    <li className="group flex flex-col" data-testid="wishlist-item" data-handle={product.handle}>
      <div className="relative w-full">
        <LocalizedClientLink href={`/products/${product.handle}`} className="block w-full">
          {product.thumbnail ? (
            <CardImage src={product.thumbnail} alt={product.title} natural />
          ) : (
            <div className="aspect-[4/3] w-full bg-ivory-deep" />
          )}
        </LocalizedClientLink>
        <WishlistHeart
          handle={product.handle}
          title={product.title}
          analytics={{ price: product.price, currency: product.currency, listName: "wishlist" }}
        />
      </div>
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="mt-4 block t-product-name line-clamp-2 transition-colors duration-200 group-hover:text-gold-deep"
      >
        {typo(product.title)}
      </LocalizedClientLink>
      <div className="mt-auto pt-5">
        <Button
          type="button"
          variant="secondary"
          size="small"
          className="w-full whitespace-normal text-center leading-tight !px-2 !tracking-caps-sm small:!px-5 small:!tracking-caps"
          onClick={onAdd}
          isLoading={state === "adding"}
          disabled={!product.variantId}
          data-testid="wishlist-add-to-bag"
          data-index={index}
        >
          {!product.variantId
            ? t("common.outOfStock")
            : state === "added"
            ? t("wishlist.addedToBag")
            : t("wishlist.addToBag")}
        </Button>
        {state === "error" && (
          <p role="alert" className="t-meta mt-2 text-danger">
            {t("wishlist.addToBagError")}
          </p>
        )}
      </div>
    </li>
  )
}

function Grid({
  handles,
  products,
  countryCode,
}: {
  handles: string[]
  products: Products
  countryCode: string
}) {
  return (
    <ul
      className="grid grid-cols-2 items-stretch gap-x-3 gap-y-12 small:grid-cols-3 small:gap-x-4 small:gap-y-16 medium:grid-cols-4"
      data-testid="wishlist-grid"
    >
      {handles.map((h, i) => {
        const p = products[h]
        if (p === undefined) return <CardSkeleton key={h} />
        if (p === null) return null
        return <WishlistCard key={h} product={p} countryCode={countryCode} index={i} />
      })}
    </ul>
  )
}

function ShareButton({ handles, countryCode }: { handles: string[]; countryCode: string }) {
  const t = useT()
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle")
  const url = useMemo(
    () =>
      typeof window === "undefined"
        ? ""
        : wishlistShareUrl(window.location.origin, countryCode, handles),
    [handles, countryCode]
  )

  const onShare = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setState("copied")
      window.setTimeout(() => setState("idle"), 2500)
    } catch {
      setState("manual")
    }
  }

  return (
    <div className="flex flex-col items-start gap-y-3 small:items-end">
      <button
        type="button"
        onClick={onShare}
        className="t-link inline-flex items-center gap-x-2"
        data-testid="wishlist-share"
        data-url={url}
      >
        <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M8 10.5V2M5 4.5 8 1.5l3 3M3.5 7.5v6h9v-6" />
        </svg>
        <span aria-live="polite">
          {state === "copied" ? t("wishlist.shareCopied") : t("wishlist.share")}
        </span>
      </button>
      {state === "manual" && (
        <label className="flex w-full flex-col gap-y-2 small:w-[360px]">
          <span className="t-meta">{t("wishlist.shareFallback")}</span>
          <input
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            autoFocus
            className="h-10 w-full border-b border-hairline bg-transparent text-meta text-ink focus:border-gold-soft focus:outline-none"
          />
        </label>
      )}
    </div>
  )
}

/**
 * Page « Ma wishlist » (LV) : liste locale (+ compte si connecté), sans
 * prix (choix de marque), « Ajouter au panier », partage par lien
 * `?items=`, invitation à se connecter, « Consulté récemment » en suite.
 */
export default function WishlistTemplate({
  loggedIn,
  sharedRaw,
}: {
  loggedIn: boolean
  sharedRaw?: string
}) {
  const t = useT()
  const { countryCode } = useParams() as { countryCode: string }
  const list = useWishlist()
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])

  const mine = useMemo(() => list.map((e) => e.handle), [list])
  const shared = useMemo(() => parseSharedItems(sharedRaw), [sharedRaw])
  const allHandles = useMemo(() => Array.from(new Set([...shared, ...mine])), [shared, mine])
  const products = useProducts(hydrated ? allHandles : shared, countryCode)

  const sharedMissing = shared.filter((h) => !mine.includes(h))
  const [sharedAdded, setSharedAdded] = useState(false)

  // view_item_list : une fois par composition de liste chargée
  const viewKey = useRef("")
  useEffect(() => {
    if (!hydrated) return
    const loaded = mine.map((h) => products[h]).filter((p): p is WishlistProduct => !!p)
    if (!loaded.length || loaded.length !== mine.filter((h) => products[h] !== null).length) return
    const k = loaded.map((p) => p.handle).join(",")
    if (k === viewKey.current) return
    viewKey.current = k
    track("view_item_list", {
      item_list_id: "wishlist",
      item_list_name: "wishlist",
      currency: loaded[0]?.currency ?? undefined,
      items: loaded.map((p, i) =>
        toItem({ handle: p.handle, title: p.title, price: p.price, index: i, listName: "wishlist" })
      ),
    })
  }, [hydrated, mine, products])

  const addShared = useCallback(() => {
    addToWishlist(sharedMissing)
    setSharedAdded(true)
  }, [sharedMissing])

  const count = hydrated ? mine.length : 0

  return (
    <div className="bg-ivory-paper" data-testid="wishlist-page">
      {shared.length > 0 && (
        <section className="content-container page-header" data-testid="wishlist-shared">
          <p className="t-eyebrow">{t("wishlist.title")}</p>
          <div className="mt-4 flex flex-col gap-6 small:flex-row small:items-end small:justify-between">
            <div>
              <h1 className="t-page-title">{t("wishlist.shared.title")}</h1>
              <p className="t-body mt-4 max-w-[560px]">{t("wishlist.shared.intro")}</p>
            </div>
            <Button
              type="button"
              size="medium"
              className="w-full small:w-auto"
              onClick={addShared}
              disabled={!hydrated || (!sharedMissing.length && !sharedAdded)}
              data-testid="wishlist-shared-add"
            >
              {sharedAdded || (hydrated && !sharedMissing.length)
                ? t("wishlist.shared.added")
                : t("wishlist.shared.addAll")}
            </Button>
          </div>
          <div className="mt-10 small:mt-14">
            <Grid handles={shared} products={products} countryCode={countryCode} />
          </div>
        </section>
      )}

      <section
        className={clx(
          "content-container",
          shared.length ? "section border-t border-hairline" : "page-header"
        )}
        data-testid="wishlist-mine"
      >
        <div className="flex flex-col gap-6 small:flex-row small:items-end small:justify-between">
          <div>
            {shared.length ? (
              <h2 className="t-section-title">{t("wishlist.title")}</h2>
            ) : (
              <h1 className="t-page-title">{t("wishlist.title")}</h1>
            )}
            {hydrated && count > 0 && (
              <p className="t-meta mt-3" data-testid="wishlist-count">
                {t("wishlist.count", { count })}
              </p>
            )}
          </div>
          {hydrated && count > 0 && <ShareButton handles={mine} countryCode={countryCode} />}
        </div>

        {!loggedIn && (
          <div className="panel-quiet mt-8 flex flex-col gap-4 small:flex-row small:items-center small:justify-between" data-testid="wishlist-login-prompt">
            <p className="t-body">{t("wishlist.loginPrompt")}</p>
            <LocalizedClientLink
              href="/account"
              className={buttonVariants({ variant: "secondary", size: "small", className: "w-full small:w-auto" })}
            >
              {t("account.login.signIn")}
            </LocalizedClientLink>
          </div>
        )}

        <div className="mt-10 small:mt-14">
          {!hydrated ? (
            <ul aria-hidden className="grid grid-cols-2 gap-x-3 gap-y-12 small:grid-cols-3 small:gap-x-4 medium:grid-cols-4">
              <CardSkeleton />
              <CardSkeleton />
            </ul>
          ) : count === 0 ? (
            <div className="border-t border-hairline py-16 text-center small:py-24" data-testid="wishlist-empty">
              <p className="font-display text-2xl font-light text-ink">{t("wishlist.empty.title")}</p>
              <p className="t-body mx-auto mt-4 max-w-[46ch]">{t("wishlist.empty.body")}</p>
              <LocalizedClientLink
                href="/store"
                className={buttonVariants({ size: "large", className: "mt-10 w-full xsmall:w-auto" })}
                data-testid="wishlist-empty-cta"
              >
                {t("wishlist.empty.cta")}
              </LocalizedClientLink>
            </div>
          ) : (
            <Grid handles={mine} products={products} countryCode={countryCode} />
          )}
        </div>
      </section>

      <div className="content-container pb-20 small:pb-28">
        <RecentlyViewed />
      </div>
    </div>
  )
}
