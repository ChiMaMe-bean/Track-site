declare module '@temp/search.js' {
  const pages: import('vuepress-theme-track/types').SearchEntry[]
  export default pages
}
declare module '@temp/release.js' {
  const release: (import('./release').Release & {path: string}) | null
  export default release
}
declare module 'virtual:track-notices' {
  const notices: import('./notice-plugin').Notice[]
  export default notices
}
