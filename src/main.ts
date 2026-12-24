// Starts the Vue app: the styles, then the page.
import './styles/fonts.css'
import './styles/base.css'
import './styles/header.css'
import './styles/lessons.css'
import './styles/practice.css'
import './styles/keyboard.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

createApp(App).use(createPinia()).mount('#app')
