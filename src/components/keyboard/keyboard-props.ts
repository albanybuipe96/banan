/**
 * What the keyboard on the screen is told. It will be redrawn to look more natural (docs/PLAN.md,
 * section 8): a new drawing only has to accept these.
 */
import type { KeyboardLayout, KeyPress } from '@/domain/layouts/types'

export interface KeyboardProps {
  layout: KeyboardLayout
  /** The characters learned so far; the other keys are faded. */
  learned: readonly string[]
  /** The press that types the next character. */
  next: KeyPress | null
  /** The key just pressed by mistake. */
  wrongCode: string | null
}
