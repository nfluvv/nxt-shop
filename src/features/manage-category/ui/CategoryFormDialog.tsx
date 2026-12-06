"use client"

import toast from "react-hot-toast"
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  ImageUploadField,
  Input,
} from "@/shared/client/ui"
import { cn } from "@/shared/client/lib/utils"
import { haptic } from "@/shared/client/lib/haptic"
import type { AdminCategory } from "@/entities/category"

import { saveCategory } from "../api/save-category"
import { categoryFormSchema } from "../model/schema"

interface Props {
  category?: AdminCategory
  parents: { id: string; name: string }[]
  defaultParentId?: string
  trigger: React.ReactNode
}

export function CategoryFormDialog({
  category,
  parents,
  defaultParentId,
  trigger,
}: Props) {
  const t = useTranslations("adminCategories")
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl p-4">
        <DialogHeader>
          <DialogTitle>
            {category ? t("editTitle") : t("createTitle")}
          </DialogTitle>
        </DialogHeader>
        <CategoryForm
          category={category}
          parents={parents}
          defaultParentId={defaultParentId}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function CategoryForm({
  category,
  parents,
  defaultParentId,
  onDone,
}: Omit<Props, "trigger"> & { onDone: () => void }) {
  const t = useTranslations("adminCategories")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [name, setName] = useState(category?.name ?? "")
  const [parentId, setParentId] = useState(
    category?.parentId ?? defaultParentId ?? ""
  )
  const [imageUrl, setImageUrl] = useState<string | null>(
    category?.imageUrl ?? null
  )
  const [uploading, setUploading] = useState(false)
  const [invalid, setInvalid] = useState(false)

  // категорию с подкатегориями нельзя вложить в другую
  const lockedParent = (category?.childrenCount ?? 0) > 0

  const submit = () => {
    const parsed = categoryFormSchema.safeParse({
      name,
      parentId: parentId || null,
      imageUrl,
    })
    if (!parsed.success) {
      setInvalid(true)
      haptic.notify("error")
      return
    }
    setInvalid(false)

    startTransition(async () => {
      const res = await saveCategory({ id: category?.id, ...parsed.data })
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
      <ImageUploadField
        value={imageUrl}
        onChange={setImageUrl}
        folder="categories"
        className="w-28"
        aspectClassName="aspect-square"
        labels={{
          add: t("imageAdd"),
          change: t("imageChange"),
          remove: t("imageRemove"),
        }}
        onError={(code, fileName) =>
          toast.error(t(`uploadErrors.${code}`, { name: fileName }))
        }
        onUploadingChange={setUploading}
      />

      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{t("name")}</span>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={cn(
            "h-11 rounded-xl",
            invalid && name.trim().length < 2 && "border-destructive"
          )}
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{t("parent")}</span>
        <select
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
          disabled={lockedParent}
          className="h-11 w-full rounded-xl border border-border/50 bg-transparent px-3 text-sm disabled:opacity-50"
        >
          <option value="">{t("parentNone")}</option>
          {parents.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {lockedParent && (
          <span className="text-xs text-muted-foreground">
            {t("parentLocked")}
          </span>
        )}
      </label>

      <Button
        onClick={submit}
        disabled={isPending || uploading}
        className="h-12 rounded-xl text-base"
      >
        {isPending ? t("saving") : t("save")}
      </Button>
    </div>
  )
}
