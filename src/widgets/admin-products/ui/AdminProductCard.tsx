import Image from "next/image"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { cn } from "@/shared/client/lib/utils"
import { formatPrice } from "@/shared/client/lib/format-price"

import type { AdminProductsResponse } from "../api/use-admin-products-query"

type Props = { product: AdminProductsResponse["products"][number] }

export function AdminProductCard({ product }: Props) {
  const t = useTranslations("adminProducts")

  return (
    <li>
      <Link
        href={`/admin/products/${product.id}`}
        className="flex gap-3 rounded-2xl border border-border/50 p-3 active:bg-muted/50"
      >
        <div
          className={cn(
            "relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-muted",
            !product.isActive && "opacity-50"
          )}
        >
          {product.image && (
            <Image
              src={product.image}
              alt=""
              fill
              sizes="48px"
              className="object-cover"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <p className="line-clamp-1 font-medium">{product.title}</p>
          <p className="text-xs text-muted-foreground">{product.category}</p>

          <div className="mt-auto flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">
              {formatPrice(product.price, product.currency)}
            </span>
            <span>{t("variantsCount", { count: product.variantsCount })}</span>
            <span className={cn(product.stock === 0 && "text-destructive")}>
              {t("stockTotal", { count: product.stock })}
            </span>
            {!product.isActive && (
              <span className="ml-auto rounded-full bg-muted px-2 py-0.5">
                {t("archivedBadge")}
              </span>
            )}
          </div>
        </div>
      </Link>
    </li>
  )
}
