"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button, ConfirmDialog } from "@/shared/client/ui"
import { cn } from "@/shared/client/lib/utils"
import { haptic } from "@/shared/client/lib/haptic"
import { deleteBanner } from "../api/delete-banner"
import { moveBanner } from "../api/move-banner"
import { setBannerActive } from "../api/set-banner-active"
import type { BannerActionResult } from "../model/types"

interface Props {
  id: string
  isActive: boolean
  isFirst: boolean
  isLast: boolean
}

export function BannerRowControls({ id, isActive, isFirst, isLast }: Props) {
  const t = useTranslations("adminBanners")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const run = (action: () => Promise<BannerActionResult>) => {
    startTransition(async () => {
      const res = await action()
      if (res.ok) {
        haptic.impact()
      } else {
        haptic.notify("error")
        toast.error(t(`errors.${res.error}`))
      }
      router.refresh()
    })
  }

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={isPending}
        onClick={() => run(() => setBannerActive({ id, isActive: !isActive }))}
        className={cn(
          "mr-auto rounded-full border px-3 py-1 text-xs transition-colors active:opacity-70",
          isActive
            ? "border-primary bg-primary/10 font-medium"
            : "border-border/50 text-muted-foreground"
        )}
      >
        {isActive ? t("shown") : t("hidden")}
      </button>

      <Button
        variant="ghost"
        size="icon"
        disabled={isPending || isFirst}
        onClick={() => run(() => moveBanner({ id, direction: "up" }))}
        className="h-8 w-8"
      >
        <ArrowUp className="h-4 w-4" />
        <span className="sr-only">{t("moveUp")}</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        disabled={isPending || isLast}
        onClick={() => run(() => moveBanner({ id, direction: "down" }))}
        className="h-8 w-8"
      >
        <ArrowDown className="h-4 w-4" />
        <span className="sr-only">{t("moveDown")}</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        disabled={isPending}
        onClick={() => setConfirmOpen(true)}
        className="h-8 w-8 text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">{t("delete")}</span>
      </Button>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("deleteTitle")}
        description={t("deleteHint")}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        pending={isPending}
        onConfirm={() => {
          setConfirmOpen(false)
          run(() => deleteBanner({ id }))
        }}
      />
    </div>
  )
}
