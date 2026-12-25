/** The certificates of the learner, and the one that is being looked at. */
import { defineStore } from 'pinia'
import { useGameStore } from './game-store'
import { useLearningStore } from './learning-store'
import { usePanelStore } from './panel-store'
import { usePracticeStore } from './practice-store'
import { useProgressStore } from './progress-store'
import {
  certificateOf,
  lessonsMastered,
  lessonsOf,
  STAGE_IDS,
  type Certificate,
  type StageId,
} from '@/domain/certificates'
import { fileName } from '@/domain/file-name'
import { desktopBridge } from '@/storage/learning-storage'
import { t } from '@/strings'

export interface StageProgress {
  stage: StageId
  certificate: Certificate | null
  mastered: number
  lessons: number
}

export const useCertificatesStore = defineStore('certificates', {
  state: () => ({
    /** Whose certificate is open, and which: another learner's never shows in its place. */
    open: null as { learnerId: string; stage: StageId } | null,
    /** How saving the last PDF went. */
    saved: null as 'saved' | 'failed' | null,
  }),
  getters: {
    stages(): StageProgress[] {
      const { data, learnerId } = useLearningStore()
      const { terms } = useProgressStore()
      return STAGE_IDS.map((stage) => ({
        stage,
        certificate: certificateOf(stage, data.attempts, learnerId, terms),
        mastered: lessonsMastered(stage, data.attempts, learnerId, terms),
        lessons: lessonsOf(stage).length,
      }))
    },
    shown(): Certificate | null {
      if (!this.open || this.open.learnerId !== useLearningStore().learnerId) return null
      return this.stages.find(({ stage }) => stage === this.open!.stage)!.certificate
    },
    /** The certificate that the last practice brought; the whole path's before its last stage's. */
    justEarned(): Certificate | null {
      const { data, learnerId } = useLearningStore()
      const last = data.attempts.filter((one) => one.learnerId === learnerId).at(-1)
      const isNew = (one: Certificate | null) => one !== null && one.at === last?.at
      return (
        this.stages
          .map(({ certificate }) => certificate)
          .filter(isNew)
          .at(-1) ?? null
      )
    },
  },
  actions: {
    show(stage: StageId) {
      const { learnerId } = useLearningStore()
      if (learnerId === null) return
      // a result stays, to come back to; what is under way is left as from the bar
      const practice = usePracticeStore()
      if (!practice.result) practice.leave()
      useGameStore().leave()
      usePanelStore().close()
      this.saved = null
      this.open = { learnerId, stage }
    },
    close() {
      this.open = null
    },
    /** In the desktop app: straight to a PDF, where the learner chooses. */
    async savePdf() {
      const bridge = desktopBridge()
      if (!bridge || !this.shown) return
      this.saved = null
      const title = t.certificates.stages[this.shown.stage]
      const { learner } = useLearningStore()
      const name = fileName(`${t.certificates.title} ${title} ${learner?.name ?? ''}`, 'pdf')
      const outcome = await bridge.savePdf(name)
      if (outcome !== 'cancelled') this.saved = outcome
    },
  },
})
