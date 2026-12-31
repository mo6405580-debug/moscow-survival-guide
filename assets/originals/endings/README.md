# 冬日篇结局插画

本目录保存 11 张 ImageGen 原稿。游戏使用 [18 张横幅](../../endings/)，包括 12 张第一季结局图、5 张首夜专用插画和 1 张选稿画面。头版照片与导出的周报使用同一张完整横图，标题、日期、留言和数字由游戏排版。

## 提示词与参考图

- [首夜相遇与周四选稿](night.md) 收录候车厅、邻居、小橘和编辑室的三套双幅画。
- [冰雪、夜班与返程](first.md) 收录第一季 01 至 04 号结局的两套双幅画。
- [安娜、明信片、小橘与朋友](hearts.md) 收录 05、06、07、10 号结局的四张单幅原稿。
- [地铁、结余、爵士与归家](city.md) 收录 08、09、11、12 号结局的两套双幅画。

## 原稿和游戏文件

首夜和第一季分别编号。[首夜结局 05、06、07](../../../game/endings.js) 分别与第一季 01、02、03 共用同一张图。游戏文件名与 [资源清单](../../manifest.js) 中的 ID 对应。

| PNG 原稿 | 位置 | WebP 成品 | 用途 |
| --- | --- | --- | --- |
| [windows.png](windows.png) | 上 | [night-01](../../endings/night-01.webp) | 首夜 01 · 机场长椅与首班车 |
| [neighbor.png](neighbor.png) | 上 | [night-02](../../endings/night-02.webp) | 首夜 02 · 奥列格连猫带箱抱回去 |
| [neighbor.png](neighbor.png) | 下 | [night-03](../../endings/night-03.webp) | 首夜 03 · 先认识 41 室的邻居 |
| [threshold.png](threshold.png) | 上 | [night-04](../../endings/night-04.webp) | 首夜 04 · 门缝里的小橘 |
| [threshold.png](threshold.png) | 下 | [night-08](../../endings/night-08.webp) | 首夜 08 · 小橘伸出的爪子 |
| [01-02.png](01-02.png) | 上 | [01](../../endings/01.webp) | 首夜 05 与第一季 01 · 零下二十度的冰雕 |
| [01-02.png](01-02.png) | 下 | [02](../../endings/02.webp) | 首夜 06 与第一季 02 · 莫斯科环城夜游 |
| [03-04.png](03-04.png) | 上 | [03](../../endings/03.webp) | 首夜 07 与第一季 03 · 便利店夜班洗碗工 |
| [03-04.png](03-04.png) | 下 | [04](../../endings/04.webp) | 第一季 04 · 还是祖国好 |
| [05.png](05.png) | 全幅 | [05](../../endings/05.webp) | 第一季 05 · 莫斯科的冬天不太冷 |
| [06.png](06.png) | 全幅 | [06](../../endings/06.webp) | 第一季 06 · 博物馆街的拐角 |
| [07.png](07.png) | 全幅 | [07](../../endings/07.webp) | 第一季 07 · 二号铲屎官 |
| [08-09.png](08-09.png) | 上 | [08](../../endings/08.webp) | 第一季 08 · 俄语奇迹 |
| [08-09.png](08-09.png) | 下 | [09](../../endings/09.webp) | 第一季 09 · 莫斯科小财神 |
| [10.png](10.png) | 全幅 | [10](../../endings/10.webp) | 第一季 10 · 第二故乡 |
| [11-12.png](11-12.png) | 上 | [11](../../endings/11.webp) | 第一季 11 · 莫斯科地下的秘密 |
| [11-12.png](11-12.png) | 下 | [12](../../endings/12.webp) | 第一季 12 · 短暂的冬日旅人 |
| [windows.png](windows.png) | 下 | [editor](../../endings/editor.webp) | 第七天 · 安娜递来稿纸，挑选今晚的头版 |

## 重新导出

[导出脚本](../../../tools/export-endings.cjs) 将 1254 × 1254 双幅原稿沿中线分格，按每套图的边界避开接缝。1774 × 887 单幅图保留全部画面。所有图片等比缩至 1200 × 600，以 WebP 质量 90 编码。

在项目根目录用可加载 sharp 的 Node.js 执行。以下命令在单独目录核对输出，保留现有成品。原始导出环境使用 sharp 0.35.6 和 libwebp 1.6.0，编码库版本不同可能产生字节差异。

```sh
out=$(mktemp -d)
node tools/export-endings.cjs "$out"
diff -qr assets/endings "$out"
```

要将修改后的原稿用于游戏，运行 `node tools/export-endings.cjs` 会覆盖 `assets/endings/` 中对应的 18 张 WebP。随后运行 `node tools/build.mjs` 更新单文件游戏和离线周报资源。
