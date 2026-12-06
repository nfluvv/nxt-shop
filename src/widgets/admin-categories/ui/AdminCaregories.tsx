import { Pencil, Plus } from "lucide-react"
import { useTranslations } from "next-intl"
import Image from "next/image"

import { Button } from "@/shared/client/ui"
import { imagekitThumb } from "@/shared/client/lib/imagekit-upload"
import type { AdminCategory, AdminCategoryNode } from "@/entities/category"
import {
  CategoryFormDialog,
  CategoryRowControls,
} from "@/features/manage-category"

type Parent = { id: string; name: string }

export function AdminCategories({ tree }: { tree: AdminCategoryNode[] }) {
  const t = useTranslations("adminCategories")
  const roots: Parent[] = tree.map(({ id, name }) => ({ id, name }))

  return (
    <div className="space-y-4">
      <CategoryFormDialog
        parents={roots}
        trigger={
          <Button className="h-10 w-full rounded-xl">
            <Plus className="mr-1 h-4 w-4" />
            {t("new")}
          </Button>
        }
      />

      {tree.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {tree.map((node, i) => (
            <li
              key={node.id}
              className="overflow-hidden rounded-2xl border border-border/50"
            >
              <CategoryRow
                category={node}
                parents={roots.filter((p) => p.id !== node.id)}
                isFirst={i === 0}
                isLast={i === tree.length - 1}
              />

              {node.children.length > 0 && (
                <ul className="border-t border-border/50 bg-muted/20 pl-5">
                  {node.children.map((child, j) => (
                    <li
                      key={child.id}
                      className="border-b border-border/50 last:border-b-0"
                    >
                      <CategoryRow
                        category={child}
                        parents={roots}
                        isFirst={j === 0}
                        isLast={j === node.children.length - 1}
                      />
                    </li>
                  ))}
                </ul>
              )}

              <div className="border-t border-border/50 px-3 py-1.5">
                <CategoryFormDialog
                  parents={roots}
                  defaultParentId={node.id}
                  trigger={
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 rounded-lg text-muted-foreground"
                    >
                      <Plus className="mr-1 h-3.5 w-3.5" />
                      {t("addChild")}
                    </Button>
                  }
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function CategoryRow({
  category,
  parents,
  isFirst,
  isLast,
}: {
  category: AdminCategory
  parents: Parent[]
  isFirst: boolean
  isLast: boolean
}) {
  const t = useTranslations("adminCategories")

  return (
    <div className="flex items-center gap-2 p-2.5">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted font-black text-muted-foreground">
        {category.imageUrl ? (
          <Image
            src={imagekitThumb(category.imageUrl, 80)}
            alt=""
            fill
            unoptimized
            sizes="40px"
            className="object-cover"
          />
        ) : (
          category.name.charAt(0)
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{category.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {category.slug} ·{" "}
          {t("productsCount", { count: category.productsCount })}
        </p>
      </div>

      <CategoryFormDialog
        category={category}
        parents={parents}
        trigger={
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Pencil className="h-4 w-4" />
            <span className="sr-only">{t("edit")}</span>
          </Button>
        }
      />
      <CategoryRowControls
        id={category.id}
        name={category.name}
        isFirst={isFirst}
        isLast={isLast}
      />
    </div>
  )
}
