import { keepPreviousData, useQuery } from "@tanstack/react-query"
import type { OrderStatus } from "@prisma/client"
import { ADMIN_ORDERS_KEY } from "@/entities/order"

export type AdminOrdersResponse = {
  orders: Array<{
    id: string
    number: number
    status: OrderStatus
    contactName: string
    total: number
    currency: string
    createdAt: string
    paidAt: string | null
    _count: { items: number }
  }>
  total: number
  totalPages: number
  page: number
  counts: Partial<Record<OrderStatus, number>>
}

export const adminOrdersQueryKey = (
  status: OrderStatus | undefined,
  page: number
) => [ADMIN_ORDERS_KEY, status ?? "all", page] as const

export function useAdminOrdersQuery(
  status: OrderStatus | undefined,
  page: number
) {
  return useQuery({
    queryKey: adminOrdersQueryKey(status, page),

    queryFn: async (): Promise<AdminOrdersResponse> => {
      const params = new URLSearchParams({ page: String(page) })
      if (status) params.set("status", status)

      const res = await fetch(`/api/admin/orders?${params}`)
      if (!res.ok) throw new Error("Failed to load orders")

      return res.json()
    },

    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  })
}
