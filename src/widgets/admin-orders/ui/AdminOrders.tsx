"use client"

import { useState } from "react"
import type { OrderStatus } from "@prisma/client"
import { useTranslations } from "next-intl"

import { Button } from "@/shared/client/ui"

import { useAdminOrdersQuery } from "../api/use-admin-orders-query"
import { AdminOrderCard } from "./AdminOrderCard"
import { OrderStatusTabs } from "./OrderStatusTabs"

type AdminOrdersProps = {
  initialStatus?: OrderStatus
  initialPage: number
}

export function AdminOrders({ initialStatus, initialPage }: AdminOrdersProps) {
  const t = useTranslations("adminOrders")

  const [status, setStatus] = useState(initialStatus)
  const [page, setPage] = useState(initialPage)

  const { data, isPending, isError } = useAdminOrdersQuery(status, page)

  const syncUrl = (nextStatus: OrderStatus | undefined, nextPage: number) => {
    const params = new URLSearchParams()
    if (nextStatus) params.set("status", nextStatus)
    if (nextPage > 1) params.set("page", String(nextPage))
    const qs = params.toString()
    window.history.replaceState(
      null,
      "",
      qs ? `?${qs}` : window.location.pathname
    )
  }

  const handleStatus = (next: OrderStatus | undefined) => {
    setStatus(next)
    setPage(1)
    syncUrl(next, 1)
  }

  const handlePage = (next: number) => {
    setPage(next)
    syncUrl(status, next)
  }

  if (isError) {
    return <p className="text-sm text-destructive">{t("loadError")}</p>
  }

  return (
    <div className="space-y-4">
      <OrderStatusTabs
        status={status}
        counts={data?.counts ?? {}}
        onChange={handleStatus}
      />

      {isPending ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {t("loading")}
        </p>
      ) : data.orders.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {data.orders.map((order) => (
            <AdminOrderCard key={order.id} order={order} />
          ))}
        </ul>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {t("pagination", { page: data.page, totalPages: data.totalPages })}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => handlePage(page - 1)}
            >
              {t("prev")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= data.totalPages}
              onClick={() => handlePage(page + 1)}
            >
              {t("next")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
