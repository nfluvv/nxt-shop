"use client"

import { useRef, useState, useTransition } from "react"
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react"
import {
  UploadError,
  imagekitThumb,
  uploadImage,
} from "@/shared/client/lib/imagekit-upload"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useTranslations } from "next-intl"

import { Button, Input } from "@/shared/client/ui"
import { cn } from "@/shared/client/lib/utils"
import { haptic } from "@/shared/client/lib/haptic"
import { ADMIN_PRODUCTS_KEY } from "@/entities/product"

import { createProduct } from "../api/create-product"
import { updateProduct } from "../api/update-product"
import { EMPTY_PRODUCT_FORM, EMPTY_VARIANT } from "../model/defaults"
import { productFormSchema, type ProductFormValues } from "../model/schema"

interface Props {
  productId?: string
  defaultValues?: ProductFormValues
  categories: { id: string; label: string }[]
}
const MAX_IMAGES = 10

const splitList = (s: string, sep: RegExp) =>
  s
    .split(sep)
    .map((x) => x.trim())
    .filter(Boolean)
const comboKey = (size: string, color: string) =>
  `${size.toLowerCase()}|${color.toLowerCase()}`
const bad = (error: unknown) => (error ? "border-destructive" : "")

export function ProductForm({ productId, defaultValues, categories }: Props) {
  const t = useTranslations("adminProducts")
  const router = useRouter()
  const queryClient = useQueryClient()
  const [isPending, startTransition] = useTransition()

  const fileInput = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(0)

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return

    const room = Math.max(0, MAX_IMAGES - images.fields.length - uploading)
    const list = Array.from(files).slice(0, room)
    if (list.length < files.length) toast.error(t("upload.tooMany"))

    setUploading((n) => n + list.length)

    for (const file of list) {
      try {
        const url = await uploadImage(file, "products")
        images.append({ url })
      } catch (e) {
        const code = e instanceof UploadError ? e.code : "upload"
        toast.error(t(`upload.errors.${code}`, { name: file.name }))
      } finally {
        setUploading((n) => n - 1)
      }
    }

    if (fileInput.current) fileInput.current.value = ""
  }

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: defaultValues ?? EMPTY_PRODUCT_FORM,
  })
  const {
    register,
    control,
    formState: { errors },
  } = form

  const images = useFieldArray({ control, name: "images" })
  const variants = useFieldArray({ control, name: "variants" })

  const [sizesText, setSizesText] = useState("")
  const [colorsText, setColorsText] = useState("")
  const imagesInvalid = Boolean(errors.images)

  const generate = () => {
    const sizes = splitList(sizesText, /[\s,;]+/)
    const colors = splitList(colorsText, /[,;]+/)
    if (sizes.length === 0 && colors.length === 0) return

    const current = form.getValues("variants")
    const onlyBlank =
      current.length === 1 &&
      !current[0].variantId &&
      !current[0].size &&
      !current[0].color
    if (onlyBlank) variants.remove(0)

    const existing = new Set(
      (onlyBlank ? [] : current).map((x) => comboKey(x.size, x.color))
    )

    for (const color of colors.length ? colors : [""]) {
      for (const size of sizes.length ? sizes : [""]) {
        if (existing.has(comboKey(size, color))) continue
        variants.append({ ...EMPTY_VARIANT, size, color })
      }
    }
    setSizesText("")
    setColorsText("")
  }

  const submit = form.handleSubmit(
    (values) => {
      startTransition(async () => {
        const res = productId
          ? await updateProduct({ id: productId, ...values })
          : await createProduct(values)

        if (!res.ok) {
          haptic.notify("error")
          toast.error(t(`errors.${res.error}`))
          return
        }

        haptic.notify("success")
        toast.success(t("saved"))
        await queryClient.invalidateQueries({ queryKey: [ADMIN_PRODUCTS_KEY] })
        router.replace("/admin/products")
      })
    },
    () => {
      haptic.notify("error")
      toast.error(t("errors.validation"))
    }
  )

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <Section title={t("basics")}>
        <Field label={t("titleLabel")}>
          <Input
            {...register("title")}
            className={cn("h-11 rounded-xl", bad(errors.title))}
          />
        </Field>

        <Field label={t("description")}>
          <textarea
            {...register("description")}
            rows={4}
            className="w-full resize-none rounded-xl border border-border/50 bg-transparent px-3.5 py-2.5 text-sm outline-none focus-visible:border-primary/40"
          />
        </Field>

        <Field label={t("category")}>
          <select
            {...register("categoryId")}
            className={cn(
              "h-11 w-full rounded-xl border border-border/50 bg-transparent px-3 text-sm",
              bad(errors.categoryId)
            )}
          >
            <option value="">{t("categoryPlaceholder")}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-2">
          <Field label={t("price")}>
            <Input
              {...register("price")}
              inputMode="decimal"
              className={cn("h-11 rounded-xl", bad(errors.price))}
            />
          </Field>
          <Field label={t("oldPrice")}>
            <Input
              {...register("oldPrice")}
              inputMode="decimal"
              className={cn("h-11 rounded-xl", bad(errors.oldPrice))}
            />
          </Field>
        </div>
      </Section>

      <Section title={t("images")} hint={t("imagesHint")}>
        <div className="grid grid-cols-1 gap-2">
          {images.fields.map((field, i) => (
            <div
              key={field.id}
              className="relative aspect-3/4 overflow-hidden rounded-xl bg-muted"
            >
              <Image
                src={imagekitThumb(field.url)}
                alt=""
                fill
                unoptimized
                sizes="33vw"
                className="object-cover"
              />

              {i === 0 ? (
                <span className="absolute bottom-1.5 left-1.5 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-medium">
                  {t("upload.main")}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => images.move(i, 0)}
                  className="absolute bottom-1.5 left-1.5 rounded-full bg-background/90 px-2 py-0.5 text-[10px] active:opacity-70"
                >
                  {t("upload.makeMain")}
                </button>
              )}

              <button
                type="button"
                onClick={() => images.remove(i)}
                aria-label={t("remove")}
                className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-muted-foreground active:scale-90"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {Array.from({ length: uploading }).map((_, n) => (
            <div
              key={`uploading-${n}`}
              className="flex aspect-3/4 items-center justify-center rounded-xl bg-muted"
            >
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ))}

          {images.fields.length + uploading < MAX_IMAGES && (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className={cn(
                "flex aspect-1/0.5 flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-xs active:bg-muted",
                imagesInvalid
                  ? "border-destructive text-destructive"
                  : "border-border text-muted-foreground"
              )}
            >
              <ImagePlus className="h-5 w-5" />
              {t("upload.add")}
            </button>
          )}
        </div>

        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => void handleFiles(e.target.files)}
        />
      </Section>

      <Section title={t("variants")}>
        <div className="flex flex-col gap-2 rounded-2xl bg-muted/40 p-3">
          <p className="text-xs font-medium text-muted-foreground">
            {t("generateTitle")}
          </p>
          <Input
            value={sizesText}
            onChange={(e) => setSizesText(e.target.value)}
            placeholder={t("sizesHint")}
            className="h-10 rounded-xl bg-background"
          />
          <Input
            value={colorsText}
            onChange={(e) => setColorsText(e.target.value)}
            placeholder={t("colorsHint")}
            className="h-10 rounded-xl bg-background"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={generate}
            className="h-10 rounded-xl"
          >
            {t("generate")}
          </Button>
        </div>

        {variants.fields.map((field, i) => {
          const hex = form.watch(`variants.${i}.colorHex`)
          const hexOk = /^#[0-9a-fA-F]{6}$/.test(hex)
          const ve = errors.variants?.[i]
          return (
            <div
              key={field.id}
              className="flex flex-col gap-2.5 rounded-2xl border border-border/50 p-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <Field label={t("size")}>
                  <Input
                    {...register(`variants.${i}.size`)}
                    className={cn("h-10 rounded-xl", bad(ve?.size))}
                  />
                </Field>
                <Field label={t("color")}>
                  <Input
                    {...register(`variants.${i}.color`)}
                    className={cn("h-10 rounded-xl", bad(ve?.color))}
                  />
                </Field>
                <Field label={t("hex")}>
                  <div className="relative">
                    <span
                      className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 rounded-full border border-border/60"
                      style={{ background: hexOk ? hex : "transparent" }}
                    />
                    <Input
                      {...register(`variants.${i}.colorHex`)}
                      placeholder="#111111"
                      className={cn("h-10 rounded-xl pl-9", bad(ve?.colorHex))}
                    />
                  </div>
                </Field>
                <Field label={t("stock")}>
                  <Input
                    {...register(`variants.${i}.stock`)}
                    inputMode="numeric"
                    className={cn("h-10 rounded-xl", bad(ve?.stock))}
                  />
                </Field>
              </div>

              <div className="flex items-end justify-between gap-2">
                <Field label={t("priceDelta")}>
                  <Input
                    {...register(`variants.${i}.priceDelta`)}
                    inputMode="decimal"
                    className={cn("h-10 w-28 rounded-xl", bad(ve?.priceDelta))}
                  />
                </Field>
                <label className="flex h-10 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    {...register(`variants.${i}.isActive`)}
                  />
                  {t("variantActive")}
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={variants.fields.length === 1}
                  onClick={() => variants.remove(i)}
                  className="h-10 w-10 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">{t("remove")}</span>
                </Button>
              </div>
            </div>
          )
        })}

        <Button
          type="button"
          variant="outline"
          onClick={() => variants.append(EMPTY_VARIANT)}
          className="h-10 rounded-xl"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          {t("addVariant")}
        </Button>
      </Section>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" {...register("isActive")} className="mt-0.5" />
        <span>
          <span className="font-medium">{t("active")}</span>
          <span className="block text-xs text-muted-foreground">
            {t("activeHint")}
          </span>
        </span>
      </label>

      <div className="-mx-4 border-t border-border/50 bg-background/95 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
        <Button
          type="submit"
          disabled={isPending || uploading > 0}
          className="h-12 w-full rounded-xl text-base"
        >
          {isPending ? t("saving") : t("save")}
        </Button>
      </div>
    </form>
  )
}

function Section({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <div>
        <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
        {hint && <p className="text-xs text-muted-foreground/70">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}
