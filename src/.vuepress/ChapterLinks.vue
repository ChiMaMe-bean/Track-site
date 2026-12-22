<script setup lang="ts">
import TrackIcon from 'vuepress-theme-track/icon'
import {usePageData,withBase} from 'vuepress/client'
import pages from '@temp/search.js'
import {orderChapters} from './chapters.ts'
const page=usePageData()
const ordered=orderChapters(pages)
const chapters=ordered.filter(entry=>entry.path.endsWith('/')).map(entry=>{
  const split=entry.title.indexOf('：')+1
  return {...entry,label:split?entry.title.slice(0,split):entry.title,subtitle:split?entry.title.slice(split):''}
})
const sections=(entry:typeof ordered[number])=>ordered.filter(p=>p.path.startsWith(entry.path)&&p.path!==entry.path)
</script>
<template>
<a :href="withBase('/guide/')">手册目录</a><a :href="withBase('/demo/')">简介与配置</a>
<details v-for="entry in chapters" :key="entry.path" :open="page.path.startsWith(entry.path)">
<summary class="chapter-heading"><TrackIcon name="folder"/><span>{{entry.label}}<template v-if="entry.subtitle"><br>{{entry.subtitle}}</template></span></summary>
<a :href="withBase(entry.path)" :class="{active:entry.path===page.path}">本章概览</a>
<a v-for="p in sections(entry)" :key="p.path" :class="{active:p.path===page.path}" :href="withBase(p.path)">{{p.title}}</a>
</details>
<a href="https://doc.mstrack.cn/download/使用手册.pdf">PDF 手册 ↗</a>
</template>
