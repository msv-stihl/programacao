export function parseDateOnly(value: string) {
  const [y, m, d] = value.split('-').map((x) => Number(x))
  return new Date(y, m - 1, d, 12, 0, 0, 0)
}

export function toDateOnlyString(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatDateBR(date: Date) {
  const d = String(date.getDate()).padStart(2, '0')
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const y = String(date.getFullYear())
  return `${d}/${m}/${y}`
}

export function startOfIsoWeek(date: Date) {
  const day = (date.getDay() + 6) % 7
  const d = new Date(date)
  d.setDate(date.getDate() - day)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0)
}

export function endOfIsoWeek(date: Date) {
  const start = startOfIsoWeek(date)
  const d = new Date(start)
  d.setDate(start.getDate() + 6)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0)
}

export function isoWeekNumber(date: Date) {
  const d = new Date(date)
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7))
  const week1 = new Date(d.getFullYear(), 0, 4, 12, 0, 0, 0)
  return (
    1 +
    Math.round(
      ((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) /
        7,
    )
  )
}

