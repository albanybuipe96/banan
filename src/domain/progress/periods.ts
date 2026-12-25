/** The stretch of days the progress panel looks at. */
import { localDay } from '../dates'

/** In days, today among them; `all` is since the learner began. */
export const PERIODS = { fortnight: 14, quarter: 90, all: null } as const
export type Period = keyof typeof PERIODS

/** A day some days before another, both as 2026-12-24. */
export function dayBefore(day: string, days: number): string {
  // noon: a change of the clocks then never moves the date
  const date = new Date(`${day}T12:00:00`)
  date.setDate(date.getDate() - days)
  return localDay(date)
}

/** How many days `day` comes after `start`. */
export const daysBetween = (start: string, day: string): number =>
  Math.round((Date.parse(`${day}T12:00:00Z`) - Date.parse(`${start}T12:00:00Z`)) / 86_400_000)

export function firstDayOf(period: Period, today: string): string {
  const days = PERIODS[period]
  return days === null ? '' : dayBefore(today, days - 1)
}
