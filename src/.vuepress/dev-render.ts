import { renderToString } from 'vue/server-renderer'

// VuePress normally sends an empty #app during development. Render the same
// route with Vite's current modules, without reading a previous docs/ build.
export const initialPage: import('vite').Plugin = {
  name: 'track-initial-page',
  apply: 'serve',
  configEnvironment(name) {
    if (name === 'ssr') {
      return { define: { __VUEPRESS_SSR__: 'true', __VUEPRESS_DEV__: 'false' } }
    }
  },
  async transformIndexHtml(html, { server, originalUrl }) {
    if (!server) return html
    const base = server.config.base
    if (!originalUrl?.startsWith(base) || !html.includes('<div id="app">')) return html
    try {
      const { createVueApp } = await server.ssrLoadModule('vuepress/client-app')
      const { app, router } = await createVueApp()
      await router.push(originalUrl.slice(base.length - 1))
      await router.isReady()
      const markup = await renderToString(app)

      // Vite normally injects CSS through JS. Put the first paint rules inside
      // #app so Vue removes them at mount and hot updates keep working.
      const graph = server.environments.ssr.moduleGraph
      const styles = [...graph.idToModuleMap.values()]
        .map(mod => mod.url)
        .filter(url => url.endsWith('.css'))
      const css = await Promise.all(styles.map(async url => {
        const result = await server.transformRequest(url + (url.includes('?') ? '&' : '?') + 'direct')
        return result?.code
      }))
      const firstPaint = '<style data-track-initial>' + css.join('\n').replace(/<\/style/gi, '<\\/style') + '</style>'
      return html.replace('<div id="app">', tag => tag + firstPaint + markup)
    } catch (error) {
      server.config.logger.warn('Initial render skipped: ' + (error instanceof Error ? error.message : String(error)))
      return html
    }
  }
}
