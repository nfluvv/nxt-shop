import Link from "next/link"
import { useTranslations } from "next-intl"

import { formatPrice } from "@/shared/client/lib/format-price"
import { formatDateTime } from "@/shared/client/lib/format-date"
import { OrderStatusBadge } from "@/entities/order"

import type { AdminOrdersResponse } from "../api/use-admin-orders-query"

type AdminOrderCardProps = {
  order: AdminOrdersResponse["orders"][number]
}

export function AdminOrderCard({ order }: AdminOrderCardProps) {
  const t = useTranslations("adminOrders")

  return (
    <li>
      <Link
        href={`/admin/orders/${order.number}`}
        className="flex flex-col gap-2 rounded-2xl border border-border/50 p-3.5 active:bg-muted/50"
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 truncate font-semibold">
            #{order.number} · {order.contactName}
          </span>
          <span className="shrink-0 font-semibold">
            {formatPrice(order.total, order.currency)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <OrderStatusBadge status={order.status} />
          {order.paidAt && <span className="text-green-600">{t("paid")}</span>}
          <span>{t("itemsCount", { count: order._count.items })}</span>
          <span className="ml-auto">
            {formatDateTime(new Date(order.createdAt))}
          </span>
        </div>
      </Link>
    </li>
  )
}
