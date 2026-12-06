import Image from "next/image"
import { Pencil, Plus } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/shared/client/ui"
import { cn } from "@/shared/client/lib/utils"
import { imagekitThumb } from "@/shared/client/lib/imagekit-upload"
import type { AdminBanner } from "@/entities/banner"
import { BannerFormDialog, BannerRowControls } from "@/features/manage-banner"

export function AdminBanners({ banners }: { banners: AdminBanner[] }) {
  const t = useTranslations("adminBanners")

  return (
    <div className="space-y-4">
      <BannerFormDialog
        trigger={
          <Button className="h-10 w-full rounded-xl">
            <Plus className="mr-1 h-4 w-4" />
            {t("new")}
          </Button>
        }
      />

      <p className="text-xs text-muted-foreground">{t("hint")}</p>

      {banners.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {banners.map((b, i) => (
            <li
              key={b.id}
              className="overflow-hidden rounded-2xl border border-border/50"
            >
              <div
                className={cn(
                  "relative aspect-2/1 bg-muted",
                  !b.isActive && "opacity-40"
                )}
              >
                <Image
                  src={imagekitThumb(b.imageUrl, 800)}
                  alt=""
                  fill
                  unoptimized
                  sizes="400px"
                  className="object-cover"
                />
              </div>

              <div className="flex items-center gap-2 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {b.title || t("noTitle")}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {b.link || t("noLink")}
                  </p>
                </div>
                <BannerFormDialog
                  banner={b}
                  trigger={
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">{t("edit")}</span>
                    </Button>
                  }
                />
              </div>

              <div className="border-t border-border/50 px-3 py-1.5">
                <BannerRowControls
                  id={b.id}
                  isActive={b.isActive}
                  isFirst={i === 0}
                  isLast={i === banners.length - 1}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
