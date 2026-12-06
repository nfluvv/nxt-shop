"use client"

import { useState, useTransition } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/client/ui"
import { ArrowDownUp } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "@/shared/client/lib/utils"

const SORTS = ["new", "price_asc", "price_desc"] as const
type SortValue = (typeof SORTS)[number]

interface Props {
  label?: string
}

export function CatalogSort({ label }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const t = useTranslations("catalog")
  const [, startTransition] = useTransition()

  const [open, setOpen] = useState(false)

  // Вычисляем текущее значение сортировки напрямую из URL.
  // Это избавляет от необходимости использовать useState + useEffect 
  // и полностью решает ошибку линтера react-hooks/set-state-in-effect.
  const currentSort = (searchParams.get("sort") ?? "new") as SortValue

  const apply = (value: SortValue) => {
    const params = new URLSearchParams(searchParams.toString())

    if (value === "new") {
      params.delete("sort")
    } else {
      params.set("sort", value)
    }

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    })
    setOpen(false)
  }

  const chip = (active: boolean) =>
    cn(
      "rounded-xl px-3.5 py-1.5 text-sm transition-colors text-left",
      active && "bg-primary/15 font-medium"
    )

  return (
    <div className="flex flex-col gap-3">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className="h-10 w-full rounded-xl bg-muted/30 shadow-none justify-center gap-2"
          >
            <ArrowDownUp className="h-4 w-4 shrink-0" />
            <span className="truncate">{label}</span>
          </Button>
        </DialogTrigger>

        <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <DialogHeader>
            <DialogTitle>{t("filters.sort")}</DialogTitle>
          </DialogHeader>

          <div className="mt-2 grid grid-cols-1 gap-2">
            {SORTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => apply(s)}
                className={chip(currentSort === s)}
              >
                {t(`sort.${s}`)}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}