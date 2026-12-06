"use client"

import type { ReactNode } from "react"
import { Button, SettingsRow } from "@/shared/client/ui"

interface Props {
  label: string
  icon?: ReactNode
  message?: string
  variant?: "row" | "button"
}

export function ContactSupport({
  label,
  icon,
  message,
  variant = "button",
}: Props) {
  const username = process.env.NEXT_PUBLIC_SUPPORT_USERNAME?.replace(/^@/, "")
  if (!username) return null

  const open = () => {
    const url = `https://t.me/${username}${message ? `?text=${encodeURIComponent(message)}` : ""}`
    const webApp = window.Telegram?.WebApp

    if (webApp?.isVersionAtLeast?.("6.1")) webApp.openTelegramLink(url)
    else window.open(url, "_blank")
  }

  if (variant === "row") {
    return <SettingsRow icon={icon} label={label} onClick={open} />
  }

  return (
    <Button variant="ghost" onClick={open} className="h-11 w-full rounded-xl">
      {label}
    </Button>
  )
}
