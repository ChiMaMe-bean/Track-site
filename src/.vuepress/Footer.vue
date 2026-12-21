<script setup lang="ts">
import {withBase} from 'vuepress/client'
const year=new Date().getFullYear()
</script>
<template>
  <div class="credits">
    <div>Power by <a target="_blank" href="https://v2.vuepress.vuejs.org/">VuePress</a></div>
    <div>轨道编辑器由云涛晓雾开发，轨道网站由ちまめ开发</div>
    <div>轨道内测组：云涛晓雾，ちまめ，石墨烯，繁水，nauxuyoahz，叹一声~知己难留，果儿，絵月etsuki，江怿，诺言</div>
    <div>Copyright © 2025-{{year}} ちまめ</div>
    <div class="beian-links">
      <a href="https://beian.mps.gov.cn/#/query/webSearch?code=43010402002137" rel="noreferrer" target="_blank"><img alt="备案编号图标" :src="withBase('/beian.png')" width="20">湘公网安备43010402002137号</a>
      <a href="https://beian.miit.gov.cn/" target="_blank">湘ICP备2025113886号-1</a>
    </div>
  </div>
</template>
<style scoped>
.credits{width:100%;text-align:center;line-height:1.9;font-size:13px;text-wrap:pretty}
.beian-links{display:flex;flex-wrap:wrap;justify-content:center;gap:0 14px}
.beian-links img{vertical-align:middle;margin-right:4px}
</style>
