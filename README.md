# 轨道编辑器文档站

[简介与配置](src/demo/README.md) · [快速入门](src/guide/ch01/README.md) · [使用手册](src/guide/README.md) · [视频教程](src/guide/bilibili.md) · [更新日志](src/guide/log.md)

本站使用 VuePress 2、TypeScript 和 [vuepress-theme-track](https://github.com/ChiMaMe-bean/vuepress-theme-track) 构建。日常维护手册和更新日志只需编辑 Markdown。站点配置、公告和页面内容由本仓库管理，主题独立维护。

## 本地预览

使用 Node.js 22 和 pnpm 10。首次安装时，在同一个父目录下克隆两个仓库。已有本地副本时，跳过对应的 `git clone` 命令。

```sh
git clone https://github.com/ChiMaMe-bean/Track-site.git
git clone https://github.com/ChiMaMe-bean/vuepress-theme-track.git
cd Track-site
pnpm --dir ../vuepress-theme-track install --frozen-lockfile
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的 **Local** 地址，默认路径为 `/docs/`。同一局域网内的手机可访问 **Network** 地址。仅需本机访问时，使用 `pnpm dev --host 127.0.0.1`。

### 常用命令

以下命令均在 `Track-site` 根目录执行。

| 命令 | 用途 |
| --- | --- |
| `pnpm dev` | 启动开发预览 |
| `pnpm dev-clean` | 清理 VuePress 缓存和临时文件后启动预览 |
| `pnpm typecheck` | 检查站点的 TypeScript、Vue 组件和主题接口 |
| `pnpm --dir ../vuepress-theme-track typecheck` | 检查主题源码 |
| `pnpm build` | 清理缓存和临时文件，生成静态站点 |

站点通过 `link:../vuepress-theme-track` 使用同级目录中的主题源码。修改主题组件或样式后可直接预览。修改主题入口或站点配置后，建议重启开发服务。

## 维护内容

| 内容 | 编辑位置 | 说明 |
| --- | --- | --- |
| 使用手册 | [src/guide/](src/guide/) | 按章节组织 Markdown，文件路径决定页面地址 |
| 首页公告 | [notices.json](src/.vuepress/notices.json) | 支持纯文字、链接和弹窗。长篇弹窗正文放在 [notices/](src/.vuepress/notices/)，清空数组即可隐藏公告区 |
| 版本记录 | [log.md](src/guide/log.md) | 首页自动提取最新版本的前两条记录 |
| 站点导航和 GitHub 链接 | [site.ts](src/.vuepress/site.ts) | 配置站名、导航、下载路径和仓库地址 |
| VuePress 配置 | [config.ts](src/.vuepress/config.ts) | 配置访问路径、主题和 Markdown 扩展 |

例如，新增 `src/guide/ch05/5.6.md` 并写入一级标题和正文后，页面地址为 `/docs/guide/ch05/5.6.html`，无需填写 `permalink`。新增章节可创建 `ch06/README.md` 和 `ch06/6.1.md`，侧栏会自动列出第六章。移动或重命名已有文件时，请检查站内链接和已分享的地址。

## 构建与部署

`pnpm build` 的输出目录为 `docs/`，首页是 `docs/index.html`。手动部署时，将整个 `docs/` 放到网站根目录，确保能从 `/docs/` 访问。重新构建会覆盖输出目录，请在 `src/` 中编辑源文件。

[部署工作流](.github/workflows/docs.yml) 在站点 `main` 分支收到推送或手动运行时，拉取主题的 `main` 分支，安装两个仓库的依赖并构建。构建产物直接放在 `html` 分支根目录，随后通过 Webhook 通知服务器更新。

仅推送主题仓库不会触发站点部署。需要发布主题变更时，可在站点仓库的 **Actions → 部署文档** 中选择 `main` 手动运行。
