"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import type { OrderStatus } from "@prisma/client"
import toast from "react-hot-toast"
import { useTranslations } from "next-intl"
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/client/ui"
import { haptic } from "@/shared/client/lib/haptic"
import { CANCELLABLE, NEXT_STATUS } from "@/entities/order"
import type { OrderActionResult } from "../model/types"
import { changeOrderStatus } from "../api/change-order-status"
import { markOrderPaid } from "../api/mark-order-paid"

interface Props {
  orderId: string
  status: OrderStatus
  isPaid: boolean
}

export function OrderActions({ orderId, status, isPaid }: Props) {
  const t = useTranslations("adminOrders")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [cancelOpen, setCancelOpen] = useState(false)

  const next = NEXT_STATUS[status]
  const canCancel = CANCELLABLE.includes(status)
  const canPay = !isPaid && status !== "CANCELLED"

  const run = (action: () => Promise<OrderActionResult>) => {
    startTransition(async () => {
      const res = await action()
      if (res.ok) {
        haptic.notify("success")
        router.refresh()
      } else {
        haptic.notify("error")
        toast.error(t(`errors.${res.error}`))
        router.refresh()
      }
    })
  }

  if (!next && !canCancel && !canPay) return null

  return (
    <div className="flex flex-col gap-2">
      {next && (
        <Button
          disabled={isPending}
          onClick={() => run(() => changeOrderStatus({ orderId, to: next }))}
          className="h-12 rounded-xl text-base"
        >
          {t(`actions.to.${next}`)}
        </Button>
      )}

      {canPay && (
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => run(() => markOrderPaid({ orderId }))}
          className="h-11 rounded-xl"
        >
          {t("actions.markPaid")}
        </Button>
      )}

      {canCancel && (
        <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              disabled={isPending}
              className="h-11 rounded-xl text-destructive hover:text-destructive"
            >
              {t("actions.cancel")}
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-2xl">
            <DialogHeader>
              <DialogTitle>{t("actions.cancelConfirm")}</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              {t("actions.cancelHint")}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setCancelOpen(false)}
                className="h-11 flex-1 rounded-xl"
              >
                {t("actions.back")}
              </Button>
              <Button
                variant="destructive"
                disabled={isPending}
                onClick={() => {
                  setCancelOpen(false)
                  run(() => changeOrderStatus({ orderId, to: "CANCELLED" }))
                }}
                className="h-11 flex-1 rounded-xl"
              >
                {t("actions.cancel")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
