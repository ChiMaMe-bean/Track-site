import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import MarkdownIt from 'markdown-it'

export interface Notice {
  type:'link'|'popup'|'text'
  title:string
  date:string
  pinned:boolean
  link?:string
  html?:string
  content?:string
  autoShow?:boolean
  version?:string
}
type NoticeInput = Pick<Notice,'title'|'date'|'link'|'content'|'autoShow'> &
  Partial<Pick<Notice,'type'|'pinned'>> & {file?:string}

// Compile only referenced files. No extra VuePress routes or client parser.
export function noticePlugin():import('vite').Plugin{
  const id='virtual:track-notices'
  const dir=resolve('src/.vuepress')
  const sources=new Set<string>()
  let base:string
  return {
    name:'track-notices',
    configResolved(config){base=config.base},
    resolveId(source){if(source===id)return '\0'+id},
    hotUpdate({file,modules}){
      // Vite's virtual module is generated from files outside its import graph.
      if(!sources.has(resolve(file)))return
      const mod=this.environment.moduleGraph.getModuleById('\0'+id)
      if(mod)return [...new Set([...modules,mod])]
    },
    load(source){
      if(source!=='\0'+id)return
      const read=(path:string)=>{
        const file=resolve(dir,path)
        sources.add(file)
        this.addWatchFile(file)
        return readFileSync(file,'utf8').replace(/^\uFEFF/,'')
      }
      const url=(s:string)=>s.startsWith('/')&&!s.startsWith('//')&&!s.startsWith(base)?base+s.slice(1):s
      const md=new MarkdownIt({html:false,breaks:true})
      const normalize=md.normalizeLink
      md.normalizeLink=s=>normalize(url(s))
      const records:NoticeInput[]=JSON.parse(read('notices.json'))
      if(!Array.isArray(records))throw Error('notices.json 应为公告数组')
      const notices=records.map((n,i)=>{
        function fail(message:string):never{throw Error('notices.json 第 '+(i+1)+' 条公告：'+message)}
        const type=n.type??(n.link?'link':'text')
        if(!['link','popup','text'].includes(type))fail('类型应为 text、link 或 popup')
        if(!n.title?.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(n.date))fail('请填写标题和日期 YYYY-MM-DD')
        const item:Notice={type,title:n.title,date:n.date,pinned:n.pinned===true}
        if(type==='link'){
          if(!n.link || !/^(\/(?!\/)|https?:\/\/)/i.test(n.link)||!md.validateLink(n.link))fail('请使用站内绝对路径或网页链接')
          item.link=url(n.link)
        }
        if(type==='popup'){
          if(n.file){
            if(!/^[^/\\]+\.md$/i.test(n.file))fail('file 只填写 notices 目录下的 Markdown 文件名')
            item.html=md.render(read('notices/'+n.file))
          }else item.content=n.content
          if(!item.html&&!item.content?.trim())fail('请填写 content 或 file')
          item.autoShow=n.autoShow===true
          item.version=createHash('sha256').update(JSON.stringify([item.title,item.date,item.html,item.content])).digest('hex')
        }
        return item
      })
      notices.sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.date.localeCompare(a.date))
      return 'export default '+JSON.stringify(notices)
    }
  }
}
