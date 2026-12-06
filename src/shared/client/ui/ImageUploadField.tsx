"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { ImagePlus, Loader2, X } from "lucide-react"

import { cn } from "@/shared/client/lib/utils"
import {
  UploadError,
  imagekitThumb,
  uploadImage,
  type UploadErrorCode,
} from "@/shared/client/lib/imagekit-upload"

interface Props {
  value: string | null
  onChange: (url: string | null) => void
  folder: string
  labels: { add: string; change: string; remove: string }
  className?: string
  aspectClassName?: string
  invalid?: boolean
  onError?: (code: UploadErrorCode, fileName: string) => void
  onUploadingChange?: (uploading: boolean) => void
}

export function ImageUploadField({
  value,
  onChange,
  folder,
  labels,
  className,
  aspectClassName = "aspect-[3/4]",
  invalid,
  onError,
  onUploadingChange,
}: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const pick = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    onUploadingChange?.(true)
    try {
      onChange(await uploadImage(file, folder))
    } catch (e) {
      onError?.(e instanceof UploadError ? e.code : "upload", file.name)
    } finally {
      setUploading(false)
      onUploadingChange?.(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <div className={className}>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl bg-muted",
          aspectClassName
        )}
      >
        {value && (
          <Image
            src={imagekitThumb(value, 600)}
            alt=""
            fill
            unoptimized
            sizes="400px"
            className="object-cover"
          />
        )}

        {!value && !uploading && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-xs active:bg-muted/70",
              invalid
                ? "border-destructive text-destructive"
                : "border-border text-muted-foreground"
            )}
          >
            <ImagePlus className="h-5 w-5" />
            {labels.add}
          </button>
        )}

        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        )}

        {value && !uploading && (
          <>
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label={labels.remove}
              className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-muted-foreground active:scale-90"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="absolute bottom-1.5 left-1.5 rounded-full bg-background/90 px-2.5 py-0.5 text-[11px] active:opacity-70"
            >
              {labels.change}
            </button>
          </>
        )}
      </div>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => void pick(e.target.files?.[0])}
      />
    </div>
  )
}
