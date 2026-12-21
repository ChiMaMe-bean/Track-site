# 轨道编辑器文档站

这里收录轨道编辑器的安装说明、使用手册、视频教程和版本更新记录。网站使用 VuePress 2 和 `vuepress-theme-track` 构建，支持全文搜索、章节导航和深浅色切换。

[简介与配置](src/demo/README.md) · [快速入门](src/guide/ch01/README.md) · [使用手册](src/guide/README.md) · [视频教程](src/guide/bilibili.md) · [更新日志](src/guide/log.md)

## 本地预览

使用 Node.js 22 和 pnpm 10。站点和主题分别使用独立的 Git 仓库。将 `Track-site` 和 `vuepress-theme-track` 放在同一个父目录下。首次安装时，先在主题目录安装依赖，再回到站点目录。以下命令从站点根目录运行，然后打开终端显示的 Local 地址。同一局域网的设备可使用 Network 中对应无线或有线网卡的地址。仅在可信网络使用开发服务，若只需本机预览，请运行 `pnpm dev --host 127.0.0.1`。

```sh
pnpm --dir ../vuepress-theme-track install --frozen-lockfile
pnpm install --frozen-lockfile
pnpm dev
```

日常预览使用 `pnpm dev`。如需清除缓存，先停止当前预览，再运行 `pnpm run dev-clean`。该命令会清理 VuePress 的 `.cache` 和 `.temp` 后启动开发服务。

## 参与文档维护

- 在 [src/guide](src/guide/) 按章节添加 Markdown。比如新建 `ch05/5.6.md`，写上一级标题和正文，VuePress 就会生成 /docs/guide/ch05/5.6.html。无需填写 permalink。已有文章改名或移动时，请同步检查分享链接。
- 在 [notices.json](src/.vuepress/notices.json) 维护首页公告。清空数组即可隐藏公告区。
- 首页版本摘要自动读取 [更新日志](src/guide/log.md)。
- 导航和站点信息由 [site.js](src/.vuepress/site.js) 管理。

## 构建

`pnpm build` 会先清理 VuePress 缓存和临时文件，再构建站点。将生成的 `docs` 文件夹整个上传到网站根目录，即可通过 `/docs/` 访问。首页位于 `docs/index.html`，不需要手动改名。源文档保存在 `src/`，重新构建会覆盖 `docs/`。

站点通过 `link:../vuepress-theme-track` 引用同级主题。预览和构建均使用本地源码，修改主题组件或样式后可直接预览，修改主题入口或配置后请重启开发服务。构建时请确认主题仓库已切换到所需版本。
