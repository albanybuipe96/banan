/** How large the texts to type are, and how much of them a page then has room for. */
import type { TextSize } from '../../shared/learning'
import { LONGEST_PAGE } from './drills/text-practice'

export const TEXT_SCALE: Readonly<Record<TextSize, number>> = { small: 0.85, usual: 1, large: 1.22 }

/** Larger letters take more room across and down; smaller ones leave the page as long as it was. */
export const pageLengthFor = (size: TextSize): number =>
  Math.round(LONGEST_PAGE / Math.max(TEXT_SCALE[size], 1) ** 2)
