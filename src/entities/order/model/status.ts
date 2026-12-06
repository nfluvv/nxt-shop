import type { OrderStatus } from "@prisma/client"

export const ORDER_STATUSES = [
  "NEW",
  "CONFIRMED",
  "SHIPPED",
  "DONE",
  "CANCELLED",
] as const satisfies readonly OrderStatus[]

export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  NEW: "CONFIRMED",
  CONFIRMED: "SHIPPED",
  SHIPPED: "DONE",
}

export const PREV_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  CONFIRMED: "NEW",
  SHIPPED: "CONFIRMED",
  DONE: "SHIPPED",
}

export const CANCELLABLE: readonly OrderStatus[] = ["NEW", "CONFIRMED"]
