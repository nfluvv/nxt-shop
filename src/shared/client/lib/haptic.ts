type ImpactStyle = "light" | "medium" | "heavy" | "rigid" | "soft"
type NotificationType = "success" | "error" | "warning"

function getHaptic() {
  if (typeof window === "undefined") return null

  const webApp = window.Telegram?.WebApp
  if (!webApp?.isVersionAtLeast?.("6.1")) return null

  return webApp.HapticFeedback ?? null
}

export const haptic = {
  impact: (style: ImpactStyle = "light") => {
    try {
      getHaptic()?.impactOccurred(style)
    } catch {}
  },

  notify: (type: NotificationType) => {
    try {
      getHaptic()?.notificationOccurred(type)
    } catch {}
  },

  selection: () => {
    try {
      getHaptic()?.selectionChanged()
    } catch {}
  },
}
