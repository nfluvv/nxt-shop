"use client"

import toast from "react-hot-toast"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button, ConfirmDialog } from "@/shared/client/ui"
import { haptic } from "@/shared/client/lib/haptic"

import { deleteCategory } from "../api/delete-category"
import { moveCategory } from "../api/move-category"

import type { CategoryActionResult } from "../model/types"

interface Props {
  id: string
  name: string
  isFirst: boolean
  isLast: boolean
}

export function CategoryRowControls({ id, name, isFirst, isLast }: Props) {
  const t = useTranslations("adminCategories")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const run = (action: () => Promise<CategoryActionResult>) => {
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
    <>
      <Button
        variant="ghost"
        size="icon"
        disabled={isPending || isFirst}
        onClick={() => run(() => moveCategory({ id, direction: "up" }))}
        className="h-8 w-8"
      >
        <ArrowUp className="h-4 w-4" />
        <span className="sr-only">{t("moveUp")}</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        disabled={isPending || isLast}
        onClick={() => run(() => moveCategory({ id, direction: "down" }))}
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
        title={t("deleteTitle", { name })}
        description={t("deleteHint")}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        pending={isPending}
        onConfirm={() => {
          setConfirmOpen(false)
          run(() => deleteCategory({ id }))
        }}
      />
    </>
  )
}
