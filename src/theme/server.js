import {renderToString} from 'vue/server-renderer'
import {createSite} from './app.js'
export async function render(path) {
  const {app,router} = createSite(true)
  await router.push(path)
  await router.isReady()
  const context = {}
  return {html:await renderToString(app,context),teleports:context.teleports?.['#mica-overlays'] || '',bodyTeleports:context.teleports?.body || ''}
}

