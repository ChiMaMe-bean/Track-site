import {noticePlugin} from './notice-plugin.js'
import {katex} from '@mdit/plugin-katex'
import {manualImages} from './manual-images.js'
import {initialPage} from './dev-render.js'
import {latestRelease} from './release.js'
import {defineUserConfig} from 'vuepress'
import {viteBundler} from '@vuepress/bundler-vite'
import {trackTheme} from 'vuepress-theme-track'
import {resolve} from 'node:path'

const theme=trackTheme({site:resolve('src/.vuepress/site.js')})

export default defineUserConfig({
  host:'0.0.0.0',
  lang:'zh-CN',title:'轨道编辑器',base:'/docs/',
  dest:resolve(process.env.TRACK_GATE==='1'?'.gate/docs':'docs'),
  head:[['link',{rel:'icon',href:'/docs/logo.ico'}]],
  markdown:{headers:{level:[2,3,4]}},
  bundler:viteBundler({
    viteOptions:{
      plugins:[initialPage,noticePlugin()],
      resolve:{dedupe:['vue','vuepress']},
      ssr:{noExternal:['vuepress-theme-track']}
    }
  }),
  theme,
  plugins:[{
    name:'track-release',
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
