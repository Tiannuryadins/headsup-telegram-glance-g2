// Entry point: run on real G2 / simulator when the Even bridge is
// present, otherwise fall back to the browser preview (GitHub Pages demo
// and local testing without glasses).
// The bridge is resolved exactly once here and passed in — awaiting
// waitForEvenAppBridge() a second time inside the adapter is unreliable.
//
// BUGFIX 29 Nov 2026: waitForEvenAppBridge() resolves with a stub bridge
// even in a plain browser (verified: cloud browser + user's phone Chrome
// both landed in glasses mode, preview never ran). So a resolved bridge
// alone does NOT prove real glasses. Verify with getDeviceInfo(): the
// stub never answers (no transport), the real companion does. A
// ?preview=1 query param forces the preview unconditionally.
import { GlanceApp } from './app'
import { runOnGlasses } from './g2'
import { runPreview } from './preview'
import { waitForEvenAppBridge, type EvenAppBridge } from '@evenrealities/even_hub_sdk'

const app = new GlanceApp()

async function hasRealGlasses(bridge: EvenAppBridge): Promise<boolean> {
  const info = await Promise.race([
    bridge.getDeviceInfo().catch(() => null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
  ])
  return info !== null && info !== undefined
}

async function main(): Promise<void> {
  if (new URLSearchParams(window.location.search).has('preview')) {
    runPreview(app)
    return
  }
  const bridge = await Promise.race([
    waitForEvenAppBridge().catch(() => null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
  ])
  if (bridge && (await hasRealGlasses(bridge))) {
    await runOnGlasses(app, bridge)
  } else {
    runPreview(app)
  }
}

void main()
