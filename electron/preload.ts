// Runs before the page loads, with limited access to Electron. Its only job is to hand the page
// a small, safe set of facts and functions (see shared/desktop-bridge.ts). The page itself has
// no access to Node.js or the file system.
import { contextBridge } from 'electron'
import { BRIDGE_NAME, type DesktopBridge } from '../shared/desktop-bridge'

const bridge: DesktopBridge = {
  isDesktop: true,
  platform: process.platform,
}

contextBridge.exposeInMainWorld(BRIDGE_NAME, bridge)
