"use client"

import { useState, useTransition } from "react"
import { useRouter } from "@/shared/i18n/navigation"
import toast from "react-hot-toast"
import { useTranslations } from "next-intl"

import { Button, ConfirmDialog } from "@/shared/client/ui"
import { haptic } from "@/shared/client/lib/haptic"

import { cancelMyOrder } from "../api/cancel-order"

interface Props {
  orderId: string
  number: number
}

export function CancelOrderButton({ orderId, number }: Props) {
  const t = useTranslations("orders")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)

  const confirm = () => {
    setOpen(false)
    startTransition(async () => {
      const res = await cancelMyOrder({ orderId })
      if (res.ok) {
        haptic.notify("success")
        toast.success(t("cancelled"))
      } else {
        haptic.notify("error")
        toast.error(t(`errors.${res.error}`))
      }
      router.refresh()
    })
  }

  return (
    <>
      <Button
        variant="outline"
        disabled={isPending}
        onClick={() => setOpen(true)}
        className="h-11 w-full rounded-xl text-destructive hover:text-destructive"
      >
        {t("cancel")}
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t("cancelTitle", { number })}
        description={t("cancelHint")}
        confirmLabel={t("cancel")}
        cancelLabel={t("cancelBack")}
        pending={isPending}
        onConfirm={confirm}
      />
    </>
  )
}
