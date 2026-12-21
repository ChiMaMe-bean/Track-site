import {load} from 'cheerio'

// The log groups patch releases under the corresponding minor release.
// Compare numeric components, since patches within a group are oldest first.
export interface Release {
 version:string
 slug:string
 items:string[]
}
export function latestRelease(html:string): Release | null{
 const $=load(html)
 const releases:Release[]=[]
 $('h3[id],h4[id]').each((_,heading)=>{
   const h=$(heading)
   const version=h.text().trim().match(/^【(\d+(?:\.\d+)+)】$/)?.[1]
   if(!version)return
   const items=h.next('ol,ul').children('li').slice(0,2).map((_,li)=>$(li).text().trim()).get()
   releases.push({version,slug:h.attr('id')!,items})
 })
 return releases.sort((a,b)=>b.version.localeCompare(a.version,'en',{numeric:true}))[0]??null
}
