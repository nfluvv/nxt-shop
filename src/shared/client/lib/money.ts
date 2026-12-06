export const inputToMinor = (v: string) =>
  Math.round(Number.parseFloat(v.replace(",", ".")) * 100)

export const minorToInput = (n: number) =>
  n % 100 === 0 ? String(n / 100) : (n / 100).toFixed(2)
