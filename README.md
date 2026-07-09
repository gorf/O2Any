# O2Any

把 Obsidian 笔记渲染成适合微信公众号的样式，并支持发布到草稿箱。

## 快速开始

```bash
npm install
npm run dev      # 开发模式（监听改动）
npm run build    # 生产构建（生成 main.js）
```

## 常用脚本

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 本地开发，改代码后自动重新打包 |
| `npm run build` | 类型检查 + 生产打包 |
| `npx ts-node src/utils/markdown-normalize.test.ts` | 表格预处理自测 |

## 最近修复（对应上游 Issue）

### Issue #1：本地图片渲染不出来

- Windows 下 `app://` 路径斜杠不一致时，上传草稿会找不到图
- 封面 / 正文 Markdown 图片按「当前笔记所在目录」解析相对路径
- Wiki 嵌入图片 `![[xxx.png]]` 也走同一套解析逻辑

### Issue #3：使用过程中的问题

1. **Callout 图标与标题错位**  
   图标尺寸改为跟随 `--callout-icon-size`，标题行垂直居中对齐。
2. **表格后有空行就不渲染 / 表格中间空行被截断**  
   在交给 marked 前做表格规范化：去掉表格内部空行，并保证表格前后有空行。
3. **代码块颜色偏浅、长行逐行滚动**  
   恢复深色代码块背景；整块 `<pre>` 统一横向滚动，不再每行各自出滚动条。

## 目录说明（给新手）

- `src/render/`：Markdown → HTML 的渲染核心（像「排版车间」）
- `src/views/`：Obsidian 里看到的预览界面
- `src/assets/default-styles/`：默认样式（callout / 表格 / 代码块等）
- `themes/`：可选主题皮肤
- `main.js`：打包后的插件入口（Obsidian 实际加载的文件）

## 开发小结

- 微信公众号对 HTML/CSS 限制较多，样式尽量写在默认 CSS 里，并注意主题覆盖。
- marked 对 GFM 表格比 Obsidian 更严格，遇到「编辑器里正常、预览里坏了」时，优先检查表格空行。
- 本地图片有多条路径（Markdown 图片、Wiki 嵌入、封面、上传），修改时尽量复用 `resolveVaultImageFile`。
