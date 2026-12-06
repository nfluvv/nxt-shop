import type { OrderStatus } from "@prisma/client"
import { Check } from "lucide-react"
import { useTranslations } from "next-intl"

import { cn } from "@/shared/client/lib/utils"

const STEPS = [
  "NEW",
  "CONFIRMED",
  "SHIPPED",
  "DONE",
] as const satisfies readonly OrderStatus[]

export function OrderProgress({ status }: { status: OrderStatus }) {
  const t = useTranslations("orderStatus")

  const current = STEPS.findIndex((s) => s === status)
  if (current === -1) return null

  return (
    <ol className="flex items-start">
      {STEPS.map((step, i) => {
        const reached = i <= current
        const checked = i < current || status === "DONE"

        return (
          <li
            key={step}
            className="relative flex flex-1 flex-col items-center gap-1.5"
          >
            {i > 0 && (
              <span
                className={cn(
                  "absolute top-3 right-1/2 h-0.5 w-full",
                  reached ? "bg-primary" : "bg-muted"
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                reached
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {checked ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span
              className={cn(
                "text-[11px]",
                reached ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {t(step)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
