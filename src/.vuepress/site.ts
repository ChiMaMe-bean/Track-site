import ChapterLinks from './ChapterLinks.vue'
import Home from './Home.vue'
import Download from './Download.vue'
import './article.css'
export {Home,Download,ChapterLinks}
export const brand='轨道编辑器', logo='/logo.ico', downloadPath='/guide/Download.html'
export {default as Footer} from './Footer.vue'
export const github='https://github.com/ChiMaMe-bean/Track-site'
export const navigation: [string,string][]=[
 ['首页','/'],
 ['简介与配置','/demo/'],['快速入门','/guide/ch01/'],['使用手册','/guide/'],
 ['精华消息','/notes/message/'],['下载轨道','/guide/Download.html'],
 ['视频教程','/guide/bilibili.html'],['更新日志','/guide/log.html']
]
export function currentLink(path:string){
 if(path.startsWith('/demo/'))return '/demo/'
 if(navigation.some(([,href])=>path===href))return path
 return path.startsWith('/guide/')?'/guide/':''
}

export {orderChapters} from './chapters.ts'
