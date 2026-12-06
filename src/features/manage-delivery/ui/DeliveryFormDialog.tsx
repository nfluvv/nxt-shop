"use client"

import { useState, useTransition } from "react"
import toast from "react-hot-toast"
import { useTranslations } from "next-intl"

import { useRouter } from "@/shared/i18n/navigation"
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
} from "@/shared/client/ui"
import { cn } from "@/shared/client/lib/utils"
import { haptic } from "@/shared/client/lib/haptic"
import { minorToInput } from "@/shared/client/lib/money"
import type { AdminDelivery } from "@/entities/delivery"

import { saveDelivery } from "../api/save-delivery"
import { deliveryFormSchema } from "../model/schema"

interface Props {
  delivery?: AdminDelivery
  trigger: React.ReactNode
}

export function DeliveryFormDialog({ delivery, trigger }: Props) {
  const t = useTranslations("adminDelivery")
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl p-4">
        <DialogHeader>
          <DialogTitle>
            {delivery ? t("editTitle") : t("createTitle")}
          </DialogTitle>
        </DialogHeader>
        <DeliveryForm delivery={delivery} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

function DeliveryForm({
  delivery,
  onDone,
}: {
  delivery?: AdminDelivery
  onDone: () => void
}) {
  const t = useTranslations("adminDelivery")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [name, setName] = useState(delivery?.name ?? "")
  const [price, setPrice] = useState(
    delivery ? minorToInput(delivery.price) : "0"
  )
  const [needAddress, setNeedAddress] = useState(delivery?.needAddress ?? true)
  const [isActive, setIsActive] = useState(delivery?.isActive ?? true)
  const [invalid, setInvalid] = useState<string[]>([])

  const submit = () => {
    const parsed = deliveryFormSchema.safeParse({
      name,
      price,
      needAddress,
      isActive,
    })
    if (!parsed.success) {
      setInvalid(parsed.error.issues.map((i) => String(i.path[0])))
      haptic.notify("error")
      return
    }
    setInvalid([])

    startTransition(async () => {
      const res = await saveDelivery({ id: delivery?.id, ...parsed.data })
      if (!res.ok) {
        haptic.notify("error")
        toast.error(t(`errors.${res.error}`))
        return
      }
      haptic.notify("success")
      toast.success(t("saved"))
      onDone()
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{t("name")}</span>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={cn(
            "h-11 rounded-xl",
            invalid.includes("name") && "border-destructive"
          )}
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{t("price")}</span>
        <Input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          inputMode="decimal"
          className={cn(
            "h-11 rounded-xl",
            invalid.includes("price") && "border-destructive"
          )}
        />
        <span className="text-xs text-muted-foreground">{t("priceHint")}</span>
      </label>

      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={needAddress}
          onChange={(e) => setNeedAddress(e.target.checked)}
          className="mt-0.5"
        />
        <span>
          <span className="font-medium">{t("needAddress")}</span>
          <span className="block text-xs text-muted-foreground">
            {t("needAddressHint")}
          </span>
        </span>
      </label>

      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
        {t("active")}
      </label>

      <Button
        onClick={submit}
        disabled={isPending}
        className="h-12 rounded-xl text-base"
      >
        {isPending ? t("saving") : t("save")}
      </Button>
    </div>
  )
}
