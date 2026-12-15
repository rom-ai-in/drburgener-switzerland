"use client"

import { clx } from "@modules/common/components/ui"
import React, { useState } from "react"

import PlaceholderImage from "@modules/common/icons/placeholder-image"

type ThumbnailProps = {
  thumbnail?: string | null
  images?: { url?: string }[] | null
  size?: "small" | "medium" | "large" | "full" | "square"
  isFeatured?: boolean
  className?: string
  alt?: string
  "data-testid"?: string
}

/**
 * Vignette produit canonique (panier, tiroir, commandes) : cadre carré net,
 * fond papier + filet hairline, packshot en `contain` (jamais coupé), sans
 * ombre ni arrondi. <img> natif eager : fiable dans les tiroirs/portails.
 */
const Thumbnail: React.FC<ThumbnailProps> = ({
  thumbnail,
  images,
  size = "small",
  isFeatured,
  className,
  alt = "",
  "data-testid": dataTestid,
}) => {
  const initialImage = thumbnail || images?.[0]?.url
  const [failed, setFailed] = useState(false)

  return (
    <div
      className={clx(
        "relative w-full overflow-hidden border border-hairline bg-ivory-paper",
        className,
        {
          "aspect-[11/14]": isFeatured,
          "aspect-[9/16]": !isFeatured && size !== "square",
          "aspect-square": size === "square",
          "w-[180px]": size === "small",
          "w-[290px]": size === "medium",
          "w-[440px]": size === "large",
          "w-full": size === "full",
        }
      )}
      data-testid={dataTestid}
    >
      {initialImage && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={initialImage}
          alt={alt}
          loading="eager"
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-contain object-center"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-ink-muted">
          <PlaceholderImage size={size === "small" ? 16 : 24} />
        </div>
      )}
    </div>
  )
}

export default Thumbnail
