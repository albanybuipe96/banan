// Starts the Vue app: the styles, what is saved, then the page.
import './styles/fonts.css'
import './styles/fonts-to-choose.css'
import './styles/base.css'
import './styles/glass.css'
import './styles/glass-pane.css'
import './styles/header.css'
import './styles/panels.css'
import './styles/font-picker.css'
import './styles/learners.css'
import './styles/path.css'
import './styles/practice.css'
import './styles/keyboard.css'
import './styles/hands.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { chooseStorage } from './storage/learning-storage'
import { useLearningStore } from './stores/learning-store'

const app = createApp(App).use(createPinia())
// first what is saved, then the page: no welcome flashes by for a learner who is already known
void useLearningStore()
  .start(chooseStorage())
  .then(() => app.mount('#app'))
