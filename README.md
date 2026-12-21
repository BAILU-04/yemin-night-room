# BAILU — Night Room

柴佳丽 / BAILU 的可交互 3D 创作房间。公开地址：[BAILU-04.github.io/yemin-night-room](https://bailu-04.github.io/yemin-night-room/)。这是独立的 GitHub Pages 版本，保留房间、CRT 电视、作品磁带、电脑、雨夜音效与镜头过渡。

## 本地预览与发布

在本仓库目录运行：

```sh
python3 -m http.server 4178 --directory dist
```

然后打开 [本地预览](http://localhost:4178/)。发布内容为 `dist/`，可通过 GitHub Actions 上传该目录并部署至 GitHub Pages；无需构建步骤。页面资源、模块和站内跳转均适配仓库子路径 `/yemin-night-room/`，也可在本地根目录预览。请通过 HTTP 访问，不要直接双击 HTML。

## 页面与内容

- [3D 房间](https://bailu-04.github.io/yemin-night-room/?room=1)：点击进入，选择作品磁带、电脑与房间物件。
- [LO-FI 阅读版](https://bailu-04.github.io/yemin-night-room/?reading=1)：个人介绍及 10 个实际作品。
- [完整项目目录](https://bailu-04.github.io/yemin-night-room/projects.html)：13 个公开仓库，支持搜索及分类筛选。
- [MOSSLUME 画廊](https://bailu-04.github.io/yemin-night-room/gallery.html)：4 张封面、实机、概念与标题加载画面。
- [来源署名](https://bailu-04.github.io/yemin-night-room/credits.html)。

项目目录来自 2026-10-26（北京时间）核验的 GitHub 公开仓库，包括工具与 Skill 6 个、交互与游戏 4 个、个人主页与资料仓库 3 个。MOSSLUME 对应 `forest-island-necesse`；百妖牌馆试玩链接指向该项目的 `game-thirteen/`。所有外部项目与仓库链接保持原地址。

个人资料在 `dist/content.json`，目录在 `dist/github-projects.json`。轻量版内容位于 `dist/index.html`，电视节目位于 `dist/scene/channels/`，磁带和电脑内容位于 `dist/scene/desktop.js` 与 `dist/scene/pc/basic.js`；更新作品时需同步这些位置。

## 来源与署名

本版本按用户指定参考，基于 [Felix Rieseberg](https://felixrieseberg.com/) 的公开网页、场景和交互源文件进行个人化。原场景设计与代码归原作者所有，未将其标为开源授权，也不代表原作者的主页或合作项目。逐项照片、环境音和音乐署名保留于房间内的 CREDITS 卡片及 `dist/credits.html`。

Three.js 运行库与其 MIT 许可位于 `dist/vendor/three-0.169.0/`；字体文件及其许可保留于 `dist/fonts/`。房间家具与道具来源包括 [Poly Haven](https://polyhaven.com/models)，音效来源与 Creative Commons 署名可在 CREDITS 中查看。个人资料和项目属于柴佳丽 / BAILU，项目截图来自对应公开项目，MOSSLUME 画廊图像由用户提供。
