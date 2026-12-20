# Zoe's pink moon

纯 HTML / CSS / JS 的个人博客，不需要安装任何东西，可以直接放到 GitHub Pages 上。

## 改哪里

| 想改的东西 | 文件 |
| --- | --- |
| 日记、收藏的内容 | `js/content.js` |
| 关于我、标题、页脚的文字 | `index.html` |
| 收信邮箱 | `js/main.js` 顶部的 `MY_EMAIL` |
| 颜色、字体（大标题 Cormorant Italic，小字 Nunito） | `css/style.css` 顶部的 `:root` |
| 星球上小物件的位置和大小 | `index.html` 里的 `data-angle` / `data-lift`，以及 `js/planet.js` 顶部的 `SIZE`、`MOBILE` |

## 素材

- `assets/raw/`：原始素材
- `assets/img/`：抠好的透明背景人物（`me-dark.png`、`me-blonde.png`）

## 本地预览

```bash
python3 -m http.server 8765 --directory ~/Developer/personal-website
```

然后在浏览器打开 http://localhost:8765 。
