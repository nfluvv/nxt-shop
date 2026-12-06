const UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload"

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]

export type UploadErrorCode = "type" | "size" | "auth" | "upload"

export class UploadError extends Error {
  constructor(public code: UploadErrorCode) {
    super(code)
  }
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) throw new UploadError("type")
  if (file.size > MAX_IMAGE_SIZE) throw new UploadError("size")

  const authRes = await fetch("/api/admin/upload-auth", { cache: "no-store" })
  if (!authRes.ok) throw new UploadError("auth")
  const { token, expire, signature } = await authRes.json()

  const body = new FormData()
  body.append("file", file)
  body.append("fileName", file.name)
  body.append("publicKey", process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY ?? "")
  body.append("token", token)
  body.append("expire", String(expire))
  body.append("signature", signature)
  body.append("folder", folder)
  body.append("useUniqueFileName", "true")

  const res = await fetch(UPLOAD_URL, { method: "POST", body })
  if (!res.ok) throw new UploadError("upload")

  const data = (await res.json()) as { url: string }
  return data.url
}

export function imagekitThumb(url: string, width = 240) {
  if (!url.includes("ik.imagekit.io")) return url
  return `${url}${url.includes("?") ? "&" : "?"}tr=w-${width}`
}
