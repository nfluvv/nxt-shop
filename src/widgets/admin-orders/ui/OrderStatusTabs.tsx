import type { OrderStatus } from "@prisma/client"
import { useTranslations } from "next-intl"

import { cn } from "@/shared/client/lib/utils"
import { ORDER_STATUSES } from "@/entities/order"

type OrderStatusTabsProps = {
  status?: OrderStatus
  counts: Partial<Record<OrderStatus, number>>
  onChange: (status: OrderStatus | undefined) => void
}

export function OrderStatusTabs({
  status,
  counts,
  onChange,
}: OrderStatusTabsProps) {
  const t = useTranslations("adminOrders")
  const all = Object.values(counts).reduce((sum, n) => sum + (n ?? 0), 0)

  const tab = (active: boolean) =>
    cn(
      "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors active:bg-muted",
      active ? "border-primary bg-primary/10 font-medium" : "border-border/50"
    )

  return (
    <div className="-mx-4 flex scrollbar-none gap-2 overflow-x-auto px-4 [&::-webkit-scrollbar]:hidden">
      <button
        type="button"
        onClick={() => onChange(undefined)}
        className={tab(!status)}
      >
        {t("all")}
        {all > 0 && (
          <span className="rounded-full bg-muted px-1.5 text-xs">{all}</span>
        )}
      </button>

      {ORDER_STATUSES.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          className={tab(status === s)}
        >
          {t(`status.${s}`)}
          {!!counts[s] && (
            <span
              className={cn(
                "rounded-full px-1.5 text-xs",
                s === "NEW" ? "bg-primary text-primary-foreground" : "bg-muted"
              )}
            >
              {counts[s]}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
