/**
 * Every word of the interface, used as `t.section.key`; none in components. `t` is always the set of
 * the language chosen now, so read it where it is shown: a string kept in a constant when a file
 * loads stays in the first language.
 */
import { ref } from 'vue'
import type { LanguageId } from '../../shared/learning'
import { ar } from './ar'
import { en } from './en'

export type Strings = typeof ar

const SETS: Readonly<Record<LanguageId, Strings>> = { ar, en }
const language = ref<LanguageId>('ar')

export const setLanguage = (chosen: LanguageId): void => void (language.value = chosen)
export const currentLanguage = (): LanguageId => language.value

export const t = new Proxy({} as Strings, {
  get: (_, section: keyof Strings) => SETS[language.value][section],
})
