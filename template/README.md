# PAP Blue Bold

从仓库根目录运行 `python template/build.py` 编译第一章。单章入口、实时预览及正文写法见[项目说明](../README.md#编辑与预览)。运行 `python template/build.py --sample` 将旧版排版示例 opening.tex 和 types.tex 编译为 tmp/sample.pdf。

将 SourceHanSerifCN-Regular.ttf、SourceHanSansCN-Regular.ttf、SourceHanSansCN-Bold.ttf 和 JetBrainsMono-Regular.ttf 放入 fonts/，或用 PAP_FONTS 指定字体目录。字体及 tmp/ 由 Git 忽略。

main.tex 是入口，preamble.tex 配置字体及页面，style/ 保存组件与导航。opening.tex 和 types.tex 为第一章试排示例。构建脚本从 Markdown 生成 chapter.tex 并读取章标题。

## 排版约定

章节与段落标题共用主蓝色。段落小标题使用 `\kind{标题}`，正文重点使用 `\markit{文字}`。保留原有考点引用块和题型标识。

行内代码使用 `\inline{代码}`，交互示例使用 `\sample` 配合 `\p` 和 `\o`。代码块用交错浅灰散点。普通双列表格在首行前调用一次 `\tableStart`，再用 `\pair` 逐行排版。组件定义见 [blue-bold.tex](style/blue-bold.tex)。

## 碎碎念块

作者的打趣、题记或短类比使用思源宋体 Regular，字号随正文。每块写一段，与前后正文空一行。标记只用于排版，PDF 中仅显示文字，目录和书签保持原样。

```markdown
> [!aside]
> Just make it easy.
```

LaTeX 模板中使用 `\PAPAside{Just make it easy.}`。中英文均取自 SourceHanSerifCN-Regular.ttf。
