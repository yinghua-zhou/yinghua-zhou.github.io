# 周应华 Harry · 学术主页

默认网址：[lx312613-del.github.io](https://lx312613-del.github.io/)

代码仓库：[lx312613-del/lx312613-del.github.io](https://github.com/lx312613-del/lx312613-del.github.io)

网页为原生 HTML、CSS、JavaScript 静态网站，无需安装依赖，也无需构建。按提供的参考图采用左侧个人资料、右侧学术内容的双栏布局，以白色、橙金色和浅柠檬黄搭配衬线标题，使用金色标题下划线、暖色图标与浅黄色重点卡片。手机上自动改为单栏。

已使用提供的证件照，并填入周应华、Harry、华南理工大学和在读博士生信息。研究方向、论文、院系、入学时间和邮箱尚待补充，没有填入虚构成果。

## 打开预览

直接双击 `index.html` 即可打开；中英文切换、导航和个人资料均可在本地使用，不依赖外部字体或网络资源。

也可以在本文件夹运行以下命令，然后在浏览器中打开显示的本地地址：

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

按 Ctrl+C 可停止服务器。

## 文件说明

| 文件 | 用途 |
| --- | --- |
| `index.html` | 页面结构与默认中文元信息 |
| `styles.css` | 版式、颜色、手机布局与打印样式 |
| `profile.js` | 姓名、简介、研究、论文、经历、邮箱等资料 |
| `main.js` | 中英文切换、内容显示、手机导航 |
| `assets/portrait.jpg` | 网页使用的照片副本 |
| `assets/favicon.svg` | 浏览器标签图标 |
| `.nojekyll` | GitHub Pages 静态发布标记 |

原始 `证件照.jpg` 保留在文件夹中。网页使用 `assets/portrait.jpg`，未修改原照片。

## 更新资料

编辑 `profile.js` 中的 `window.PROFILE`。中英文文本使用 `{ zh: '中文', en: 'English' }`；也可以直接填写一个字符串，两种语言都会使用该内容。修改后保存并刷新浏览器。

以下均为格式示例，请替换成真实资料后使用。

研究方向：

```javascript
research: [
  {
    title: { zh: '你的研究方向', en: 'Your research area' },
    description: { zh: '介绍研究对象与核心问题。', en: 'Describe the topic and central questions.' }
  }
],
```

论文成果按希望展示的顺序填写，通常将最新或代表性成果放在前面：

```javascript
publications: [
  {
    title: '论文真实标题',
    authors: '作者名单',
    venue: '期刊或会议名称',
    year: '发表年份',
    description: '研究摘要（可选）',
    url: '' // 有真实 DOI 或论文地址时再填写
  }
],
```

邮箱填写到 `email`；个人链接填写到 `links`。未填写邮箱时显示“公开邮箱待补充”；没有填写的简历及学术平台链接不会生成空按钮。

如需简历下载，将 PDF 放到 `assets/cv.pdf`，再把 `cv` 改为 `'assets/cv.pdf'`。

网页标题、搜索摘要和少量界面文案位于 `index.html` 与 `main.js`。若以后修改姓名或站点身份，也应同步修改这两个文件。

## 发布到 GitHub Pages

1. 创建名为 `你的用户名.github.io` 的公开仓库。
2. 上传 `index.html`、`styles.css`、`profile.js`、`main.js`、`.nojekyll` 及 `assets` 文件夹，保持目录结构。
3. 仓库 Settings → Pages → Source 选择 Deploy from a branch。
4. 选择 main 分支、/(root)，保存并等待部署完成。
5. 通过 Pages 中的 Visit site 打开网站。

不需要上传原始 `证件照.jpg`；网页只使用 assets 中的副本。`.gitignore` 已排除原照片、日志和本地预览文件。网站通过 GitHub Pages 从 `main` 分支根目录发布，更新该分支后会自动重新部署。

[GitHub Pages 官方发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
