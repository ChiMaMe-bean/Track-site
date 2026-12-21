import type MarkdownIt from 'markdown-it'
import type Token from 'markdown-it/lib/token.mjs'
import {readFileSync,existsSync} from 'node:fs'
import {resolve,dirname} from 'node:path'

// Reserve the correct space before the PNG loads, including on reload.
// Only author-sized figures get a width. Ordinary screenshots stay intrinsic.
export function manualImages(md:MarkdownIt){
  md.core.ruler.after('inline','manual-images',({tokens,env,Token})=>{
    if(!env.filePath || !/^guide\/ch\d+\//.test(env.filePathRelative))return
    function dimensions(src:string|null){
      if(!src || !/^\.\/images\/[^/\\]+\.png$/i.test(src))return
      const file=resolve(dirname(env.filePath),src)
      if(!existsSync(file))return
      const data=readFileSync(file)
      return [data.readUInt32BE(16),data.readUInt32BE(20)]
    }
    function figure(tag:string,src:string){
      const size=dimensions(src)
      if(!size)return tag
      const [w,h]=size
      const requested=Number(tag.match(/\swidth="(\d+)"|width:\s*(\d+)px/)?.slice(1).find(Boolean))
      const clean=tag.replace(/\s(?:width|height)="\d+"/g,'').replace(/width:\s*\d+px;?/,'')
      if(!requested || requested>=w){
        const ratio='aspect-ratio:auto '+w+'/'+h+';'
        return clean.includes('style="') ? clean.replace('style="','style="'+ratio)
          : clean.replace('<img ','<img style="'+ratio+'" ')
      }
      const height=Math.round(requested*h/w)
      return clean.replace('<img ','<img class="manual-figure" width="'+requested+'" height="'+height+'" ')
    }
    function visit(token:Token){
      if(token.type==='html_block'||token.type==='html_inline')
        token.content=token.content.replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi,figure)
          // Raw HTML links in tables bypass Markdown link resolution.
          .replace(/<a href="\/docs\/(guide\/[\w./-]+)"/g,"<a :href=\"$withBase('/$1')\"")
      if(token.type==='image'){
        const size=dimensions(token.attrGet('src'))
        if(size)token.attrSet('style','aspect-ratio:auto '+size.join('/'))
      }
      token.children?.forEach(visit)
    }
    tokens.forEach(visit)
    layoutFigures({tokens,Token})
  })
}

// Group only adjacent comparison screenshots. Keep unrelated screenshots,
// table cells, text, and inline buttons in their original reading order.
type FigureTokens = { tokens: Token[]; Token: typeof Token }
function layoutFigures({tokens,Token}:FigureTokens){
  function html(content:string){
    const token=new Token('html_inline','',0)
    token.content=content
    return token
  }
  const open=(type:string)=>html('<span class="manual-'+type+'">')
  const close=()=>html('</span>')
  const isImage=(t:Token)=>t?.type==='image'||(t?.type==='html_inline'&&/^<img\b/.test(t.content))
  const gap=(t:Token)=>t.type==='softbreak'||(t.type==='text'&&!t.content.trim())
  const raw=(t:Token)=>t?.type==='html_block'&&/^(?:\s*<img\b[^>]*>)+\s*$/.test(t.content)

  for(let i=0;i<tokens.length;i++){
    const t=tokens[i]
    if(raw(t)){
      // Some comparison images occupy separate HTML blocks.
      while(raw(tokens[i+1]))t.content+=tokens.splice(i+1,1)[0].content
      if((t.content.match(/<img\b/g)?.length ?? 0)>1)
        t.content='<div class="manual-row">'+t.content+'</div>'
      continue
    }
    if(t.type!=='inline'||!t.children)continue
    const parts=t.children
    const images=parts.filter(isImage)
    if(images.length<2)continue

    // Keep the existing step numbers with their images, including the
    // second set of illustrations for steps 2 and 3.
    if(t.content.includes('/2.1.3.1.png')){
      const start=parts.findIndex(n=>n.type==='text'&&n.content.trim()==='①')
      const labels=parts.slice(start).filter(n=>n.type==='text'&&/^[①-⑤]$/.test(n.content.trim()))
      if(start<0 || labels.length!==images.length ||
         !parts.slice(start).every(n=>isImage(n)||gap(n)||labels.includes(n)||n.content==='<br>'))continue
      const steps=images.flatMap((img,j)=>[open('step'),labels[j],img,close()])
      t.children=[...parts.slice(0,start),open('steps'),...steps,close()]
      continue
    }

    // Use the captions from the following paragraph instead of its fixed
    // character offsets. On narrow screens each caption travels with its card.
    if(t.content.includes('/5.3.0.1.png')){
      const captions=tokens[i+3]
      const labels=captions?.children?.filter(n=>n.type==='text'&&n.content.trim())
      if(tokens[i+2]?.type!=='paragraph_open'||tokens[i+4]?.type!=='paragraph_close'||
         captions?.type!=='inline'||labels?.length!==images.length||
         !parts.every(n=>isImage(n)||gap(n))||
         !captions.children?.every(n=>n.type==='text'||(n.type==='html_inline'&&/^<\/?span\b/.test(n.content))))continue
      const cards=images.flatMap((img,j)=>[open('card'),img,labels[j],close()])
      t.children=[open('cards'),...cards,close()]
      tokens.splice(i+2,3)
      continue
    }

    // A wide toolbar and the full dialog below it in 3.2.1 are sequential.
    if(t.content.includes('/3.2.1.2.png'))continue
    const first=parts.indexOf(images[0]),last=parts.indexOf(images[images.length-1])
    if(parts.slice(first,last+1).every(n=>isImage(n)||gap(n))){
      parts.splice(first,last-first+1,open('row'),...images,close())
    }
  }
}
