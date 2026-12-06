import type { OrderStatus } from "@prisma/client"
import { useTranslations } from "next-intl"
import { cn } from "@/shared/client/lib/utils"

const STYLES: Record<OrderStatus, string> = {
  NEW: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  CONFIRMED: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  SHIPPED: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
  DONE: "bg-green-500/15 text-green-600 dark:text-green-400",
  CANCELLED: "bg-muted text-muted-foreground",
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const t = useTranslations("adminOrders")

  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-xs font-medium",
        STYLES[status]
      )}
    >
      {t(`status.${status}`)}
    </span>
  )
}
