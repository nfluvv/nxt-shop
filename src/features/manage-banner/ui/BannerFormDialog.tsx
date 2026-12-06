"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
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
import type { AdminBanner } from "@/entities/banner"

import { saveBanner } from "../api/save-banner"
import { bannerFormSchema } from "../model/schema"

interface Props {
  banner?: AdminBanner
  trigger: React.ReactNode
}

export function BannerFormDialog({ banner, trigger }: Props) {
  const t = useTranslations("adminBanners")
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl p-4">
        <DialogHeader>
          <DialogTitle>
            {banner ? t("editTitle") : t("createTitle")}
          </DialogTitle>
        </DialogHeader>
        <BannerForm banner={banner} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

function BannerForm({
  banner,
  onDone,
}: {
  banner?: AdminBanner
  onDone: () => void
}) {
  const t = useTranslations("adminBanners")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [imageUrl, setImageUrl] = useState<string | null>(
    banner?.imageUrl ?? null
  )
  const [title, setTitle] = useState(banner?.title ?? "")
  const [link, setLink] = useState(banner?.link ?? "")
  const [isActive, setIsActive] = useState(banner?.isActive ?? true)
  const [uploading, setUploading] = useState(false)
  const [invalid, setInvalid] = useState<string[]>([])

  const submit = () => {
    const parsed = bannerFormSchema.safeParse({
      imageUrl,
      title,
      link,
      isActive,
    })
    if (!parsed.success) {
      setInvalid(parsed.error.issues.map((i) => String(i.path[0])))
      haptic.notify("error")
      return
    }
    setInvalid([])

    startTransition(async () => {
      const res = await saveBanner({ id: banner?.id, ...parsed.data })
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
      <div>
        <ImageUploadField
          value={imageUrl}
          onChange={setImageUrl}
          folder="banners"
          aspectClassName="aspect-[2/1]"
          invalid={invalid.includes("imageUrl")}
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
        <p className="mt-1 text-xs text-muted-foreground">{t("imageHint")}</p>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{t("titleLabel")}</span>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={cn(
            "h-11 rounded-xl",
            invalid.includes("title") && "border-destructive"
          )}
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{t("linkLabel")}</span>
        <Input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="/catalog?category=hoodies"
          autoCapitalize="none"
          className={cn(
            "h-11 rounded-xl",
            invalid.includes("link") && "border-destructive"
          )}
        />
        <span className="text-xs text-muted-foreground">{t("linkHint")}</span>
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
        {t("active")}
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
