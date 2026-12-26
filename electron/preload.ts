// Runs before the page loads, with limited access to Electron. Its only job is to hand the page
// a small, safe set of facts and functions (see shared/desktop-bridge.ts). The page itself has
// no access to Node.js or the file system.
import { contextBridge, ipcRenderer } from 'electron'
import { BRIDGE_NAME, CHANNELS, type DesktopBridge } from '../shared/desktop-bridge'

const bridge: DesktopBridge = {
  isDesktop: true,
  platform: process.platform,
  load: () => ipcRenderer.invoke(CHANNELS.load),
  saveLearner: (learner) => ipcRenderer.invoke(CHANNELS.saveLearner, learner),
  removeLearner: (id) => ipcRenderer.invoke(CHANNELS.removeLearner, id),
  savePractice: (practice) => ipcRenderer.invoke(CHANNELS.savePractice, practice),
  saveLastLearner: (id) => ipcRenderer.invoke(CHANNELS.saveLastLearner, id),
  saveText: (text) => ipcRenderer.invoke(CHANNELS.saveText, text),
  removeText: (id) => ipcRenderer.invoke(CHANNELS.removeText, id),
  saveScore: (score) => ipcRenderer.invoke(CHANNELS.saveScore, score),
  savePdf: (name) => ipcRenderer.invoke(CHANNELS.savePdf, name),
  dataPath: () => ipcRenderer.invoke(CHANNELS.dataPath),
  // the event itself isn't handed on: it would give the page the whole of ipcRenderer
  onShowAbout: (show) => void ipcRenderer.on(CHANNELS.showAbout, () => show()),
}

contextBridge.exposeInMainWorld(BRIDGE_NAME, bridge)
