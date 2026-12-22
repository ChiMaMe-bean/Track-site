<script setup lang="ts">
import TrackIcon from 'vuepress-theme-track/icon'
import release from '@temp/release.js'
import {ref,onUnmounted} from 'vue'
import {withBase} from 'vuepress/client'
import Notices from './Notices.vue'
const t=ref(0)
let frame:number
function play(){
 cancelAnimationFrame(frame)
 const start=performance.now()
 function tick(now:number){
   t.value=Math.max(0,Math.min(30,(now-start)/200))
   if(t.value<30)frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
onUnmounted(()=>cancelAnimationFrame(frame))
</script>
<template>
<main><section class="hero"><div class="wrap split"><div>
<h1>轨道编辑器</h1><p>为《美食大战老鼠》编排放卡时间和位置，<br/>用一条轨道执行刷图和日常任务。</p>
<div class="actions"><a class="primary" :href="withBase('/guide/Download.html')"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>下载轨道</a><a :href="withBase('/guide/ch01/')">快速入门 →</a></div>
<div class="hero-links">
  <a :href="withBase('/demo/')"><TrackIcon name="settings"/>简介与配置</a>
  <a :href="withBase('/notes/message/')"><TrackIcon name="star"/>精华消息</a>
</div></div>
<div class="panel demo"><header><b>放卡时间轴</b><small id="time">{{String(Math.floor(t)).padStart(2,"0")}} / 30 秒</small></header>
<div class="chart"><div class="labels">时间 / 秒<strong>小火炉</strong><strong>棉花糖</strong></div>
<div class="grid"><i style="left:0%">0</i><i style="left:16.666666666666664%">5</i><i style="left:33.33333333333333%">10</i><i style="left:50%">15</i><i style="left:66.66666666666666%">20</i><i style="left:83.33333333333334%">25</i><i style="left:100%">30</i>
<em v-for="(s,i) in [2,9,16,23,30,30]" :key="i" :class="{lit:t>=s}" :style="{left:s/30*100+'%',top:i===5?'126px':'65px'}"></em><div id="cursor" :style="{left:t/30*100+'%'}"></div></div></div>
<footer><a :href="withBase('/guide/ch04/4.2.html')">为什么棉花糖要独立计时？</a><button id="play" @click="play">{{ t===0 ? "▷ 演示一次" : "↻ 重新演示" }}</button></footer></div></div></section>
<div class="wrap"><Notices/>
<div class="features panel"><a :href="withBase('/guide/ch02/')"><svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18M8 3v6M16 9v6M10 15v6"/></svg><div><b>轨道编辑 →</b><p>安排阵型、放卡顺序和触发条件。</p></div></a><a :href="withBase('/guide/ch03/')"><svg viewBox="0 0 24 24"><path d="M3 4h18v16H3zM10 9l5 3-5 3z"/></svg><div><b>任务执行 →</b><p>设置普通任务和高级任务，按计划刷图。</p></div></a><a :href="withBase('/guide/ch04/4.2.html')"><svg viewBox="0 0 24 24"><path d="M9 2h6M12 2v3M12 9v4l3 2M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0"/></svg><div><b>独立计时 →</b><p>看懂系统时间和轨道时间的区别。</p></div></a></div>
<div class="cols"><section class="panel"><h2><TrackIcon name="start"/>快速开始</h2><a :href="withBase('/guide/ch01/1.1.html')">01　安装与配置游戏大厅<span>→</span></a><a :href="withBase('/guide/ch01/1.2.html')">02　第一次单人刷图<span>→</span></a><a :href="withBase('/guide/ch02/2.1.html')">03　编辑自己的阵型<span>→</span></a></section>
<section class="panel"><header><h2><TrackIcon name="history"/>更新日志</h2><a :href="withBase('/guide/log.html')">全部记录 →</a></header><template v-if="release">
<h3><a class="latest" :href="withBase(release.path)+'#'+release.slug">版本 {{release.version}}</a></h3>
<p v-for="item in release.items" :key="item" class="release-item">{{item}}</p>
</template></section></div></div></main>
</template>

<style scoped>
.hero-links{display:flex;align-items:center;gap:16px;margin-top:8px;--icon-size:16px}
.hero-links a{display:inline-flex;align-items:center;gap:6px;min-height:44px;font-size:14px;color:var(--muted)}
.hero-links a:hover,.hero-links a:focus-visible{color:var(--blue)}
.hero-links a+a::before{content:"";height:14px;border-left:1px solid var(--line);margin-right:10px}
.release-item{
  display:-webkit-box;
  -webkit-box-orient:vertical;
  -webkit-line-clamp:2;
  line-clamp:2;
  overflow:hidden;
  overflow-wrap:anywhere;
}
</style>
