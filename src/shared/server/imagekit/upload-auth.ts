import "server-only"

import { createHmac, randomUUID } from "node:crypto"

const TTL_SECONDS = 10 * 60

export function getUploadAuth() {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY
  if (!privateKey) throw new Error("IMAGEKIT_PRIVATE_KEY is not set")

  const token = randomUUID()
  const expire = Math.floor(Date.now() / 1000) + TTL_SECONDS
  const signature = createHmac("sha1", privateKey)
    .update(token + expire)
    .digest("hex")

  return { token, expire, signature }
}
