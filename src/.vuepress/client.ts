import {defineClientConfig} from 'vuepress/client'

// Resolve static links before hydration. The header and sidebars survive
// navigation, so their URLs must not depend on the next page's depth.
export default defineClientConfig({
  enhance({siteData}){
    if(typeof window==='undefined')return
    const base=(window as Window & {__trackBase?: `/${string}/`}).__trackBase
    if(!base)return
    siteData.value.base=base
    for(const [tag,attrs] of siteData.value.head){
      if(tag==='link'&&attrs.href==='/docs/logo.ico')attrs.href=base+'logo.ico'
    }
    document.querySelector('link[rel="icon"]')?.setAttribute('href',base+'logo.ico')
    for(const el of document.querySelectorAll('#app a[href],#app img[src]')){
      const attr=el.tagName==='A'?'href':'src'
      const value=el.getAttribute(attr)
      if(value?.startsWith('./')||value?.startsWith('../')){
        const url=new URL(value.split('#')[0],document.baseURI)
        el.setAttribute(attr,url.pathname+url.search+value.slice(value.split('#')[0].length))
      }
    }
  }
})
