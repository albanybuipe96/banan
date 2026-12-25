/** What the keyboard on the screen is told. */
import type { KeyboardLook } from '../../../shared/learning'
import type { KeyboardLayout, KeyPress } from '@/domain/layouts/types'

export interface KeyboardProps {
  layout: KeyboardLayout
  /** The characters learned so far; what the other keys type is written faintly. */
  learned: readonly string[]
  /** The press that types the next character. */
  next: KeyPress | null
  /** The key just pressed by mistake. */
  wrongCode: string | null
  /** The learner's choices: the hands, and the Latin letters. */
  look: KeyboardLook
}
