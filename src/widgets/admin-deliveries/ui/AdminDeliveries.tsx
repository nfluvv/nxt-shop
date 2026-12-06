import { Pencil, Plus } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/shared/client/ui"
import { cn } from "@/shared/client/lib/utils"
import { formatPrice } from "@/shared/client/lib/format-price"
import type { AdminDelivery } from "@/entities/delivery"
import {
  DeliveryFormDialog,
  DeliveryRowControls,
} from "@/features/manage-delivery"

export function AdminDeliveries({
  deliveries,
}: {
  deliveries: AdminDelivery[]
}) {
  const t = useTranslations("adminDelivery")

  return (
    <div className="space-y-4">
      <DeliveryFormDialog
        trigger={
          <Button className="h-10 w-full rounded-xl">
            <Plus className="mr-1 h-4 w-4" />
            {t("new")}
          </Button>
        }
      />

      <p className="text-xs text-muted-foreground">{t("hint")}</p>

      {deliveries.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {deliveries.map((d, i) => (
            <li
              key={d.id}
              className="overflow-hidden rounded-2xl border border-border/50"
            >
              <div
                className={cn(
                  "flex items-center gap-2 p-3",
                  !d.isActive && "opacity-50"
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{d.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.price === 0 ? t("free") : formatPrice(d.price, "RUB")}
                    {" · "}
                    {d.needAddress ? t("withAddress") : t("noAddress")}
                    {d.ordersCount > 0 &&
                      ` · ${t("ordersCount", { count: d.ordersCount })}`}
                  </p>
                </div>
                <DeliveryFormDialog
                  delivery={d}
                  trigger={
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">{t("edit")}</span>
                    </Button>
                  }
                />
              </div>

              <div className="border-t border-border/50 px-3 py-1.5">
                <DeliveryRowControls
                  id={d.id}
                  name={d.name}
                  isActive={d.isActive}
                  canDelete={d.ordersCount === 0}
                  isFirst={i === 0}
                  isLast={i === deliveries.length - 1}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
