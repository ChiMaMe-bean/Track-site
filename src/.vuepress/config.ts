import {portableClient,portableHtml} from './mount.ts'
import {noticePlugin} from './notice-plugin.ts'
import {katex} from '@mdit/plugin-katex'
import {manualImages} from './manual-images.ts'
import {initialPage} from './dev-render.ts'
import {latestRelease} from './release.ts'
import {defineUserConfig} from 'vuepress'
import {viteBundler} from '@vuepress/bundler-vite'
import type {TrackSite} from 'vuepress-theme-track/types'
import type {Plugin} from 'vite'
import {tsImport} from 'tsx/esm/api'
import {resolve} from 'node:path'

// Check the dynamically aliased site module against the theme at compile time.
type SiteModule<T extends TrackSite> = T
export type Site = SiteModule<typeof import('./site.ts')>

// VuePress bundles the site config but leaves linked packages to Node.
const {trackTheme}:typeof import('vuepress-theme-track')=await tsImport('vuepress-theme-track',import.meta.url)
const theme=trackTheme({site:resolve('src/.vuepress/site.ts')})

// VuePress rc.20 rewrites vue-router to a deprecated shim. Use the package entry.
const routerEntry: Plugin = {
  name:'track:router-entry',
  config(config){
    const aliases=config.resolve?.alias
    if(!config.resolve || !Array.isArray(aliases))return
    config.resolve.alias=aliases.filter(alias=>
      alias.replacement!=='vue-router/dist/vue-router.esm-bundler.js'
    )
  }
}

export default defineUserConfig({
  host:'0.0.0.0',
  lang:'zh-CN',title:'轨道编辑器',base:'/docs/',
  dest:resolve(process.env.TRACK_GATE==='1'?'.gate/docs':'docs'),
  head:[['link',{rel:'icon',href:'/docs/logo.ico'}]],
  markdown:{headers:{level:[2,3,4]}},
  bundler:viteBundler({
    viteOptions:{
      plugins:[portableClient,routerEntry,initialPage,noticePlugin()],
      resolve:{dedupe:['vue','vuepress']},
      ssr:{noExternal:['vuepress-theme-track']}
    }
  }),
  theme,
  plugins:[{
    name:'track-release',
    onGenerated:portableHtml,
    extendsMarkdown(md){
      md.use(katex,{output:'mathml'})
      manualImages(md)
    },
    async onPrepared(app){
      const log=app.pages.find(p=>p.filePathRelative==='guide/log.md')
      const release=log&&latestRelease(log.contentRendered)
      await app.writeTemp('release.js','export default '+JSON.stringify(release?{...release,path:log.path}:null))
    }
  }]
})
