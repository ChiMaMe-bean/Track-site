import ChapterLinks from './ChapterLinks.vue'
import Home from './Home.vue'
import Download from './Download.vue'
import './article.css'
export {Home,Download,ChapterLinks}
export const brand='轨道编辑器', logo='/logo.ico', downloadPath='/guide/Download.html'
export {default as Footer} from './Footer.vue'
export const github='https://github.com/ChiMaMe-bean/Track-site'
export const navigation: import('vuepress-theme-track/types').TrackSite['navigation']=[
 ['首页','/','home'],
 ['简介与配置','/demo/','settings','more'],['快速入门','/guide/ch01/','start','more'],['使用手册','/guide/','book'],
 ['精华消息','/notes/message/','star','more'],['下载轨道','/guide/Download.html','download'],
 ['视频教程','/guide/bilibili.html','video'],['更新日志','/guide/log.html','history','more']
]
export function currentLink(path:string){
 if(path.startsWith('/demo/'))return '/demo/'
 if(navigation.some(([,href])=>path===href))return path
 return path.startsWith('/guide/')?'/guide/':''
}

export {orderChapters} from './chapters.ts'
