<script setup lang="ts">
import TrackIcon from 'vuepress-theme-track/icon'
import {ref,nextTick,onMounted} from 'vue'
import rawNotices from 'virtual:track-notices'
import {withBase} from 'vuepress/client'

const base=withBase('/')
const notices=rawNotices.map(n=>({...n,
  link:n.link?.replace(/^\/docs\//,base),
  html:n.html?.replace(/( (?:href|src)=")\/docs\//g,'$1'+base)
}))

import type {Notice} from './notice-plugin.ts'
const dialog=ref<HTMLDialogElement>()
const current=ref<Notice|null>()
const key=(n:Notice)=>'track-notice:'+n.version
const reminderDelay=24*60*60*1000
function dismissed(n:Notice){
  try{
    const closedAt=Number(localStorage.getItem(key(n)))
    // The old flag "1" has no timestamp. Let it expire on the next visit.
    const elapsed=Date.now()-closedAt
    return closedAt>1 && elapsed>=0 && elapsed<reminderDelay
  }catch{return false}
}
async function show(n:Notice){
  current.value=n
  await nextTick()
  dialog.value?.showModal()
}
function dismiss(){
  if(!current.value)return
  try{localStorage.setItem(key(current.value),String(Date.now()))}catch{/* Private browsing */}
  current.value=null
}
onMounted(()=>{
  // Only one automatic dialog per visit, in notice-list order.
  const first=notices.find(n=>n.autoShow&&!dismissed(n))
  if(first&&!document.querySelector('dialog[open]'))show(first)
})
</script>
<template>
<section v-if="notices.length" class="panel notices">
  <h2><TrackIcon name="notice"/>公告</h2>
  <div>
    <component v-for="(n,i) in notices" :key="i" class="notice-row"
      :is="n.type==='popup'?'button':n.type==='link'?'a':'div'"
      :href="n.link" :aria-haspopup="n.type==='popup'?'dialog':undefined"
      @click="n.type==='popup' && show(n)">
      <span v-if="n.pinned" class="pin">置顶</span>
      <span class="headline">{{n.title}}</span>
      <time :datetime="n.date">{{n.date}}</time>
    </component>
  </div>
</section>
  <dialog v-if="notices.length" ref="dialog" class="notice-dialog" aria-labelledby="notice-heading"
    @close="dismiss" @click="($event.target as Element).closest('a') && dialog?.close()">
    <template v-if="current">
      <header>
        <div><h2 id="notice-heading">{{current.title}}</h2><time>{{current.date}}</time></div>
        <button autofocus aria-label="关闭公告" @click="dialog?.close()">×</button>
      </header>
      <div class="notice-body" tabindex="0">
        <div v-if="current.html" v-html="current.html"></div>
        <div v-else class="plain">{{current.content}}</div>
      </div>
      <div class="notice-actions"><button class="primary" @click="dialog?.close()">我知道了</button></div>
    </template>
  </dialog>
</template>
<style scoped>
.notices .notice-row{display:flex;align-items:baseline;gap:12px;width:100%;text-align:left;
  font:inherit;color:inherit;min-height:44px;padding:10px 0;background:transparent;border:0;border-radius:0}
.notices .notice-row+.notice-row{border-top:1px solid var(--line)}
.headline,.notice-dialog{overflow-wrap:anywhere}
.notice-row time{margin-left:auto;flex:none;color:var(--muted);font-size:13px}
button.notice-row:hover .headline{color:var(--blue)}
button.notice-row .headline::after{content:' ›';color:var(--blue)}
.notice-dialog{width:min(590px,92vw);max-height:86dvh;padding:0}
.notice-dialog[open]{display:flex;flex-direction:column}
@media(prefers-reduced-motion:no-preference){
  .notice-dialog[open]{animation:notice-in .22s cubic-bezier(.2,.7,.3,1)}
  .notice-dialog[open]::backdrop{animation:notice-shade .18s ease-out}
  @keyframes notice-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  @keyframes notice-shade{from{opacity:0}to{opacity:1}}
}
.notice-dialog header,.notice-actions{padding:14px 20px;flex:none}
.notice-dialog header{border-bottom:1px solid var(--line);align-items:flex-start}
.notice-dialog h2{font-size:19px;margin:0 0 4px;line-height:1.4}
.notice-dialog time{font-size:13px;color:var(--muted)}
.notice-dialog header button{flex:none;width:44px;height:44px;font-size:25px;color:inherit}
.notice-body{padding:18px 20px;overflow:auto;overscroll-behavior:contain;line-height:1.8}
.notice-body :deep(img){max-width:100%;height:auto}
.notice-body :deep(pre),.notice-body :deep(table){display:block;overflow:auto}
.notice-body :deep(:first-child){margin-top:0}
.notice-body :deep(:last-child){margin-bottom:0}
.plain{white-space:pre-wrap}
.notice-actions{text-align:right;border-top:1px solid var(--line)}
.notice-actions button{min-height:44px}
@media(max-width:640px){
  .notices .notice-row{flex-wrap:wrap;gap:4px 8px;font-size:15px;line-height:1.6}
  .notices .notice-row time{order:-1;margin:0}
  .notices .notice-row .pin{order:-2}
  .notices .notice-row .headline:last-of-type{flex-basis:100%}
}
</style>
