import {readFile,writeFile} from 'node:fs/promises'
import {dirname,relative,sep} from 'node:path'
import type {App} from 'vuepress/core'
import type {Plugin} from 'vite'

// VuePress uses /docs/ for development and SSR. Select the mount before the
// browser creates its history or loads lazy chunks. Keep root download URLs intact.
export const portableClient:Plugin = {
  name:'track:portable-client',
  apply:'build',
  config(config){
    if(config.build?.ssr)return
    return {
      define:{__VUEPRESS_BASE__:'window.__trackBase'},
      experimental:{
        renderBuiltUrl(filename,{hostType}){
          if(hostType==='js')return {runtime:'window.__trackBase+'+JSON.stringify(filename)}
          return {relative:true}
        }
      }
    }
  }
}

// Static HTML uses document-relative URLs, so the first paint and links also
// work without JavaScript. A 404 can be served at an arbitrary nesting depth.
export async function portableHtml(app:App){
  const mount = `window.__trackBase=location.pathname.startsWith('/Track-site/')?'/Track-site/':'/docs/';`
  const fallback = `var b=document.createElement('base');b.href=window.__trackBase;document.head.append(b);`
  for(const page of app.pages){
    const file=page.htmlFilePath
    const path=relative(dirname(file),app.dir.dest()).split(sep).join('/')||'.'
    const html=await readFile(file,'utf8')
    const init=mount+(page.path==='/404.html'?fallback:'')
    let output=html.replace(/(\s(?:href|src|poster)=["'])\/docs\//g,'$1'+path+'/')
      .replace('<head>','<head><script>'+init+'</script>')
    if(page.path==='/404.html'){
      // A browser can start speculative loads before the dynamic base runs.
      output=output
        .replace(/<link ([^>]*?)href="\.\//g,'<link $1data-href="./')
        .replace('</head>',`<script>for(const el of document.querySelectorAll('link[data-href]'))el.href=el.dataset.href</script></head>`)
        .replace(/<img /g,'<img loading="lazy" ')
        .replace(/<script type="module" src="(\.\/assets\/[\w.-]+)" defer><\/script>/,
          '<script type="module">import "$1"</script>')
    }
    await writeFile(file,output)
  }
}
