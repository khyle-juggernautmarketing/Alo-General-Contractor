/** ALO General Contractor — Central Time (CST/CDT) booking rules */

export const BOOKING_TZ = 'America/Chicago'
export const SLOT_INTERVAL_MINUTES = 15
export const BLOCK_DURATION_MINUTES = 90
export const MAX_DAYS_AHEAD = 3

export const BOOKING_WINDOWS = [
  { startHour: 9, startMinute: 30, endHour: 11, endMinute: 0 },
  { startHour: 13, startMinute: 0, endHour: 15, endMinute: 0 },
] as const

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
}

export type CstParts = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  weekday: number
}

export type TimeSlot = {
  date: string
  time: string
  hour: number
  minute: number
  startUtc: string
  blockEndUtc: string
  label: string
}

export type BlockedRange = {
  startUtc: string
  blockEndUtc: string
}

export function getCstParts(date: Date): CstParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: BOOKING_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    weekday: 'short',
  })

  const parts = formatter.formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '0'

  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    hour: Number(get('hour')),
    minute: Number(get('minute')),
    weekday: WEEKDAY_MAP[get('weekday')] ?? 0,
  }
}

export function formatCstDateKey(date: Date): string {
  const p = getCstParts(date)
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
}

export function cstToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): Date {
  for (let offsetHours = 4; offsetHours <= 7; offsetHours++) {
    const candidate = new Date(Date.UTC(year, month - 1, day, hour + offsetHours, minute, 0))
    const p = getCstParts(candidate)
    if (p.year === year && p.month === month && p.day === day && p.hour === hour && p.minute === minute) {
      return candidate
    }
  }
  return new Date(Date.UTC(year, month - 1, day, hour + 6, minute, 0))
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const utc = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0))
  return formatCstDateKey(utc)
}

export function getTodayCstDateKey(): string {
  return formatCstDateKey(new Date())
}

export function isBookableWeekday(weekday: number): boolean {
  return weekday >= 1 && weekday <= 6
}

export function isDateWithinBookingWindow(dateKey: string): boolean {
  const today = getTodayCstDateKey()
  const max = addDaysToDateKey(today, MAX_DAYS_AHEAD)
  return dateKey >= today && dateKey <= max
}

export function isValidBookableDate(dateKey: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false
  const [y, m, d] = dateKey.split('-').map(Number)
  const probe = cstToUtc(y, m, d, 12, 0)
  const p = getCstParts(probe)
  if (!isBookableWeekday(p.weekday)) return false
  return isDateWithinBookingWindow(dateKey)
}

export function formatTime12h(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  const mm = String(minute).padStart(2, '0')
  return `${h12}:${mm} ${period}`
}

export function formatSlotLabel(dateKey: string, hour: number, minute: number): string {
  const utc = cstToUtc(
    ...dateKey.split('-').map(Number) as [number, number, number],
    hour,
    minute,
  )
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BOOKING_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(utc)
}

export function formatCstDisplay(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BOOKING_TZ,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatCstTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BOOKING_TZ,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

function isStartInWindow(hour: number, minute: number): boolean {
  const startMins = hour * 60 + minute
  return BOOKING_WINDOWS.some((w) => {
    const wStart = w.startHour * 60 + w.startMinute
    const wEnd = w.endHour * 60 + w.endMinute
    return startMins >= wStart && startMins <= wEnd
  })
}

export function generateSlotsForDate(dateKey: string): TimeSlot[] {
  if (!isValidBookableDate(dateKey)) return []

  const [y, m, d] = dateKey.split('-').map(Number)
  const slots: TimeSlot[] = []
  const now = Date.now()

  for (const window of BOOKING_WINDOWS) {
    let mins = window.startHour * 60 + window.startMinute
    const endMins = window.endHour * 60 + window.endMinute

    while (mins <= endMins) {
      const hour = Math.floor(mins / 60)
      const minute = mins % 60

      if (isStartInWindow(hour, minute)) {
        const start = cstToUtc(y, m, d, hour, minute)
        const blockEnd = new Date(start.getTime() + BLOCK_DURATION_MINUTES * 60_000)

        if (start.getTime() > now) {
          slots.push({
            date: dateKey,
            time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
            hour,
            minute,
            startUtc: start.toISOString(),
            blockEndUtc: blockEnd.toISOString(),
            label: formatTime12h(hour, minute),
          })
        }
      }

      mins += SLOT_INTERVAL_MINUTES
    }
  }

  return slots
}

export function getBookableDateKeys(): string[] {
  const today = getTodayCstDateKey()
  const keys: string[] = []

  for (let i = 0; i <= MAX_DAYS_AHEAD; i++) {
    const key = addDaysToDateKey(today, i)
    const [y, m, d] = key.split('-').map(Number)
    const p = getCstParts(cstToUtc(y, m, d, 12, 0))
    if (isBookableWeekday(p.weekday)) keys.push(key)
  }

  return keys
}

export function isSlotBlocked(slot: TimeSlot, blocked: BlockedRange[]): boolean {
  const slotStart = new Date(slot.startUtc).getTime()
  const slotEnd = slotStart + SLOT_INTERVAL_MINUTES * 60_000

  return blocked.some((b) => {
    const blockStart = new Date(b.startUtc).getTime()
    const blockEnd = new Date(b.blockEndUtc).getTime()
    return slotStart < blockEnd && slotEnd > blockStart
  })
}

export function filterAvailableSlots(slots: TimeSlot[], blocked: BlockedRange[]): TimeSlot[] {
  return slots.filter((s) => !isSlotBlocked(s, blocked))
}
