import Image from "next/image"
import { useTranslations } from "next-intl"

import { Link } from "@/shared/i18n/navigation"
import { formatPrice } from "@/shared/client/lib/format-price"
import { formatDateTime } from "@/shared/client/lib/format-date"

import type { UserOrderListItem } from "../api/queries"
import { OrderStatusBadge } from "./OrderStatusBadge"

export function OrderCard({ order }: { order: UserOrderListItem }) {
  const t = useTranslations("orders")
  const more = order._count.items - order.items.length

  return (
    <li>
      <Link
        href={`/orders/${order.number}`}
        className="flex flex-col gap-3 rounded-2xl border border-border/50 p-3.5 active:bg-muted/50"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold">#{order.number}</p>
            <p className="text-xs text-muted-foreground">
              {formatDateTime(order.createdAt)}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="flex items-center gap-2">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="relative h-14 w-11 overflow-hidden rounded-lg bg-muted"
            >
              {item.imageUrl && (
                <Image
                  src={item.imageUrl}
                  alt=""
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              )}
            </div>
          ))}
          {more > 0 && (
            <span className="flex h-14 w-11 items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
              +{more}
            </span>
          )}

          <div className="ml-auto text-right">
            <p className="font-semibold">
              {formatPrice(order.total, order.currency)}
            </p>
            <p className="text-xs text-muted-foreground">
              {order.paidAt
                ? t("paid")
                : t("itemsCount", { count: order._count.items })}
            </p>
          </div>
        </div>
      </Link>
    </li>
  )
}
