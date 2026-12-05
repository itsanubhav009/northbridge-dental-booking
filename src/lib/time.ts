/** Date/time helpers. All clinic times are wall-clock times in Europe/London. */

export const CLINIC_TZ = "Europe/London"

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

export const toHHMM = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`

/** Current date and minutes-past-midnight in the clinic's timezone. */
export function clinicNow(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: CLINIC_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00"
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  }
}

/** Parse YYYY-MM-DD as a UTC-noon Date so weekday maths never drifts with DST. */
export const parseDay = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12))
}

export const formatDay = (d: Date) =>
  `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`

export const addDays = (ymd: string, n: number) => {
  const d = parseDay(ymd)
  d.setUTCDate(d.getUTCDate() + n)
  return formatDay(d)
}

export const weekdayOf = (ymd: string) => parseDay(ymd).getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Monday of the week containing `ymd`. */
export const startOfWeek = (ymd: string) => {
  const wd = weekdayOf(ymd)
  return addDays(ymd, wd === 0 ? -6 : 1 - wd)
}

export const daysBetween = (a: string, b: string) =>
  Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000)

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts })

export const labelDayLong = (ymd: string) =>
  fmt({ weekday: "long", day: "numeric", month: "long" }).format(parseDay(ymd))
export const labelDayShort = (ymd: string) =>
  fmt({ weekday: "short", day: "numeric", month: "short" }).format(parseDay(ymd))
export const labelWeekdayShort = (ymd: string) => fmt({ weekday: "short" }).format(parseDay(ymd))
export const labelDayNum = (ymd: string) => fmt({ day: "numeric" }).format(parseDay(ymd))
export const labelMonth = (ymd: string) => fmt({ month: "long", year: "numeric" }).format(parseDay(ymd))

/** "14:30" -> "2:30pm" */
export const label12h = (hhmm: string) => {
  const m = toMin(hhmm)
  const h = Math.floor(m / 60)
  const mm = m % 60
  const suffix = h >= 12 ? "pm" : "am"
  const h12 = h % 12 === 0 ? 12 : h % 12
  return mm === 0 ? `${h12}${suffix}` : `${h12}:${String(mm).padStart(2, "0")}${suffix}`
}

/** Relative label used in chips: Today / Tomorrow / Thu 12 Dec */
export const labelRelative = (ymd: string, today: string) => {
  const diff = daysBetween(today, ymd)
  if (diff === 0) return "Today"
  if (diff === 1) return "Tomorrow"
  return labelDayShort(ymd)
}
