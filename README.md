# 《随海》3.0

在线游玩：**https://pankelan0217-afk.github.io/suihai/**

网页叙事解谜 / 档案恢复类作品。打开首页后停在资料目录，按小字备注先查看「渔讯」备份；读完林汐与阿礁的聊天后，论坛与官网同时开放。

- 首次打开为资料目录 `index.html`
- 进度保存在浏览器 localStorage
- 后台登录：用户名 `admin`，密码 `xudu2012`
- 本项目为虚构作品，人物、机构、事件均不存在

## 本地运行

解压后进入本目录，运行：

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

打开 http://127.0.0.1:8080/index.html 即可。

## 技术

纯静态 HTML / CSS / JavaScript，无构建步骤，可直接部署在 GitHub Pages、Netlify、Cloudflare Pages 等静态托管上。
