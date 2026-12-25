/** Where a chart's points and lines go. Time runs the way the page is read. */
import { dayBefore, daysBetween } from './periods'

export interface DayValue {
  day: string
  value: number
}
export interface Plot {
  /** Which way time runs. */
  isRightToLeft: boolean
  width: number
  height: number
  /** Room for the labels: beside the right edge, and over and under the lines. */
  right: number
  left: number
  top: number
  bottom: number
}
export interface PlottedPoint extends DayValue {
  x: number
  y: number
}

/** Fewer days than a week would set two days' practice at the chart's two ends. */
const FEWEST_DAYS = 7

/** The first and last day drawn: from the first practice in the period to today. */
export function span(values: readonly DayValue[], today: string): [string, string] {
  const week = dayBefore(today, FEWEST_DAYS - 1)
  const first = values[0]?.day ?? today
  return [first < week ? first : week, today]
}

/** Round numbers for the lines across: about three, the last not under the greatest value. */
export function speedTicks(values: readonly number[]): number[] {
  const most = Math.max(10, ...values)
  const step = [5, 10, 20, 25, 50, 100].find((one) => one * 3 >= most) ?? Math.ceil(most / 3)
  return [0, 1, 2, 3].map((index) => index * step)
}

/** Accuracy is drawn from the ten below the lowest up to 100: from 0 it would look like one line. */
export function accuracyTicks(values: readonly number[]): number[] {
  const lowest = Math.floor(Math.min(0.9, ...values) * 10 + 1e-9) / 10
  const middle = (lowest + 1) / 2
  return [lowest, middle, 1]
}

const startOf = ({ isRightToLeft, width, left, right }: Plot) =>
  isRightToLeft ? width - right : left

export function plot(
  values: readonly DayValue[],
  ticks: readonly number[],
  [first, last]: readonly [string, string],
  area: Plot,
): { points: PlottedPoint[]; yOf: (value: number) => number } {
  const [low, high] = [ticks[0]!, ticks.at(-1)!]
  const across = area.width - area.left - area.right
  const down = area.height - area.top - area.bottom
  const yOf = (value: number) => area.top + down * (1 - (value - low) / (high - low))
  const xOf = (day: string) =>
    startOf(area) +
    ((area.isRightToLeft ? -1 : 1) * across * daysBetween(first, day)) / daysBetween(first, last)
  return {
    points: values.map((one) => ({ ...one, x: xOf(one.day), y: yOf(one.value) })),
    yOf,
  }
}
