import { textKind, type LessonPart } from '@/domain/path/lessons'
import { t } from '@/strings/ar'

/** What a part of a lesson is called on the path page. */
export function partName(part: LessonPart): string {
  const kind = textKind(part)
  return kind === 'review' ? t.practice.headings.review : t.practice.parts[kind]
}
