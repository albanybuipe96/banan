// Starts the Vue app: the styles, what is saved, then the page.
import './styles/fonts.css'
import './styles/fonts-to-choose.css'
import './styles/base.css'
import './styles/glass.css'
import './styles/glass-pane.css'
import './styles/header.css'
import './styles/panels.css'
import './styles/about.css'
import './styles/font-picker.css'
import './styles/sounds.css'
import './styles/own-texts.css'
import './styles/learners.css'
import './styles/path.css'
import './styles/path-small.css'
import './styles/card-glass.css'
import './styles/practice.css'
import './styles/placement.css'
import './styles/keyboard.css'
import './styles/progress.css'
import './styles/games.css'
import './styles/game-settings.css'
import './styles/journey.css'
import './styles/rewards.css'
import './styles/certificates.css'
import './styles/print.css'
import './styles/background.css'
import './styles/themes.css'
import './styles/hands.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { measureTrack } from './audio/measure-track'
import { chooseStorage } from './storage/learning-storage'
import { browserMusic } from './storage/music-storage'
import { useLearningStore } from './stores/learning-store'
import { useMusicStore } from './stores/music-store'

const app = createApp(App).use(createPinia())
// first what is saved, then the page: no welcome flashes by for a learner who is already known
void useLearningStore()
  .start(chooseStorage())
  .then(() => app.mount('#app'))
void useMusicStore().start(browserMusic, measureTrack)
