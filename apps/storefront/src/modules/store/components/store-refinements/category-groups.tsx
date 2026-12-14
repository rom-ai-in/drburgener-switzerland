"use client"

import clsx from "clsx"
import { useRefinementList } from "react-instantsearch"

import { useT } from "@lib/i18n"
import { CATEGORY_ATTRIBUTE } from "./attributes"

/**
 * Filtre catégories — modèle Louis Vuitton : plus de liste plate de 43
 * catégories, mais GROUPES éditoriaux (soins du visage, profils de peau,
 * préoccupations, contour des yeux, corps, coffrets & lignes). Toute
 * catégorie hors carte retombe dans « Autres » — aucune perdue.
 *
 * Lignes LV : libellé à gauche, compte à droite, sélection = or + soulignement
 * fin (pas de cases 13 px). Un seul useRefinementList partagé : la sélection
 * dans un groupe met à jour les comptes de tous les autres.
 */

const GROUPS: { titleKey: string; values: string[] }[] = [
  {
    titleKey: "store.groups.facial",
    values: [
      "Luxury Facial Care",
      "Luxury Facial Serums",
      "Luxury Face Creams",
      "Luxury Face Lotions",
      "Luxury Face Masks",
      "Luxury Facial Peelings",
      "Luxury Purity Skincare",
      "Luxurious Hydrating Skincare",
      "Luxurious Lifting Skincare",
      "Luxurious Nourishing Skincare",
      "Luxurious Repair Skincare",
      "Luxurious Vitamin C Radiance Skincare",
      "Luxury Sunscreen Products",
      "Luxury Exfoliants",
      "Skincare Solutions",
      "Cleansing Line",
      "Skin Cleansing",
    ],
  },
  {
    titleKey: "store.groups.profiles",
    values: [
      "Dry skin",
      "Mature skin",
      "Dehydration",
      "Dullness",
      "Sensitive skin",
      "Oily skin",
      "Combined skin",
      "All skin types",
      "Hyperpigmented skin",
    ],
  },
  {
    titleKey: "store.groups.concerns",
    values: [
      "Fineline and Wrinkles",
      "Hyperpigmentation",
      "Acne Breakout",
      "Redness",
      "Dark Circles",
    ],
  },
  {
    titleKey: "store.groups.eye",
    values: ["Eye contour", "The Eye Contour Line", "Patches"],
  },
  {
    titleKey: "store.groups.body",
    values: ["Body Care", "Luxury Body Creams", "Luxury Body Exfoliants"],
  },
  {
    titleKey: "store.groups.sets",
    values: [
      "Gifts",
      "Set",
      "Luxury Limited Edition Skincare",
      "Time Renew",
      "Luxury Nutritional Supplements",
    ],
  },
]

const MAPPED = new Set(GROUPS.flatMap((group) => group.values))

type FacetItem = {
  label: string
  value: string
  count: number
  isRefined: boolean
}

const Row = ({
  item,
  refine,
}: {
  item: FacetItem
  refine: (value: string) => void
}) => (
  <li>
    <label className="group flex cursor-pointer items-center justify-between gap-x-3 py-[0.55rem]">
      <span
        className={clsx(
          "min-w-0 break-words text-[0.8rem] leading-snug transition-colors duration-200",
          item.isRefined
            ? "font-medium text-gold-deep underline decoration-gold-soft underline-offset-4"
            : "text-ink-soft group-hover:text-ink",
        )}
      >
        {item.label}
      </span>
      <span className="shrink-0 text-[0.68rem] tabular-nums text-ink-muted">
        ({item.count})
      </span>
      <input
        type="checkbox"
        checked={item.isRefined}
        onChange={() => refine(item.value)}
        className="sr-only"
        data-testid="category-refinement"
      />
    </label>
  </li>
)

const CategoryGroups = () => {
  const t = useT()
  const { items, refine } = useRefinementList({
    attribute: CATEGORY_ATTRIBUTE,
    limit: 200,
    sortBy: ["count:desc", "name:asc"],
  })

  if (!items.length) {
    return null
  }

  const byValue = new Map(items.map((item) => [item.value, item]))

  const sections = GROUPS.map((group) => ({
    title: t(group.titleKey),
    rows: group.values
      .map((value) => byValue.get(value))
      .filter((item): item is FacetItem => Boolean(item)),
  })).filter((section) => section.rows.length)

  const others = items.filter((item) => !MAPPED.has(item.value))
  if (others.length) {
    sections.push({ title: t("store.groups.other"), rows: others })
  }

  return (
    <div className="flex flex-col" data-testid="category-groups">
      {sections.map((section, index) => (
        <div
          key={section.title}
          className={clsx(
            "flex flex-col gap-y-1 py-6",
            index > 0 && "border-t border-hairline",
          )}
        >
          <span className="mb-2 text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-gold-deep">
            {section.title}
          </span>
          <ul className="flex flex-col">
            {section.rows.map((item) => (
              <Row key={item.value} item={item} refine={refine} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default CategoryGroups