# PAP Blue Bold · 编辑与构建

[返回项目首页](../README.md) · [第零章正文](../chapters/ch00/PAP-Ch0.md) · [第一章正文](../chapters/ch01/PAP-Ch1.md)

## 环境

- Python 3.9 或更高版本，构建脚本只依赖标准库。
- 安装 Tectonic 或 XeLaTeX，并将可执行文件加入 PATH。Tectonic 首次运行通常需要联网下载宏包。
- 提供思源宋体、思源黑体和 JetBrains Mono。将下列字体放入 `template/fonts/`，也可以将环境变量 `PAP_FONTS` 指向字体目录。
  - `SourceHanSerifCN-Regular.ttf`
  - `SourceHanSansCN-Regular.ttf`
  - `SourceHanSansCN-Bold.ttf`
  - `JetBrainsMono-Regular.ttf`
- 可选安装 Poppler 的 `pdftoppm`。可用时浏览器逐页显示图片，其他情况下直接嵌入 PDF。

## 编辑与预览

在 VS Code、Obsidian 等编辑器里打开 `chapters/chNN/PAP-ChN.md`。目录章号补齐两位，文件名中的章号不补零。每章只维护这一份正文。构建脚本将代码示例作为文本排版。

Windows 下双击对应章节的 `preview.cmd`，保持终端窗口打开。保存 Markdown 后，浏览器顶栏会显示更新状态。按 Ctrl+C 停止预览。

以下命令均在仓库根目录执行。

```powershell
# 单次编译第零章
python template/build.py --source chapters/ch00/PAP-Ch0.md

# 单次编译第一章（默认章节）
python template/build.py

# 监听第零章或第一章的改动，任选一条
python template/build.py --source chapters/ch00/PAP-Ch0.md --watch
python template/build.py --watch

# 将第一章草稿单独输出到 tmp/，手动打开预览地址
python template/build.py tmp/draft.pdf --watch --no-browser

# 编译模板试样
python template/build.py --sample
```

| 构建对象 | 默认输出 |
| --- | --- |
| 第零章 | `previews/PAP-Ch0.pdf` |
| 第一章 | `previews/PAP-Ch1-v5.pdf` |
| 模板试样 | `tmp/sample.pdf` |

单章编译只更新对应章节的 PDF。首页链接的 [v2.0 合稿](../previews/PAP-2.0-preview.pdf) 和两张预览图需要在更新试读版时单独刷新。

## 正文写法

- 章标题用 `# Ch.1 类型与变量`，节和知识点分别用 `## 1.2 常见类型`、`### 1.2.1 数值类型`。编号由作者填写。四级标题显示为蓝色段落标题。
- 常用语法包括双星号加粗、反引号行内代码、引用、表格和围栏代码。每段写一行，段间留空行。代码语言用 pycon、python 或 text。pycon 输入以 `>>> ` 开头，输出前留四格。
- 引用首行用 `> **△ 标题**` 标注选择题，用 `> **● 标题**` 标注填空题。普通加粗标题对应提示框。引用内每行包括空行均加引用标记。
- 表格保留首尾竖线和分隔行。两列表头“类型 / 重点内容”使用速览样式，其余两列用方法表。四列用于练习状态表。集合并集符号可写成 `\|`。
- `<!-- page -->` 手动换页，`<!-- compact -->` 缩小段距至下一次手动换页。大幅增删后检查孤行和分页。代码块和提示框整体排版，过长时拆成两块。

转换器支持讲义用到的 Markdown 子集。图片、复杂嵌套列表和任意 HTML 尚未实现。样式在 style/，临时 chapter.tex 随编译目录自动清理。

## 碎碎念块

作者的打趣、题记或短类比使用思源宋体 Regular，字号随正文。每块写一段，与前后正文空一行。标记只用于排版，PDF 中仅显示文字，目录和书签保持原样。

```markdown
> [!aside]
> Just make it easy.
```

LaTeX 模板中使用 `\PAPAside{Just make it easy.}`。中英文均取自 SourceHanSerifCN-Regular.ttf。

## 模板结构

[build.py](build.py) 调用 [markdown_tex.py](markdown_tex.py) 将正文转换为临时的 `chapter.tex`。主入口为 [main.tex](main.tex)，字体和页面设置见 [preamble.tex](preamble.tex)。[opening.tex](opening.tex) 与 [types.tex](types.tex) 供模板试排使用。

## 排版约定

章节与段落标题共用主蓝色。段落小标题使用 `\kind{标题}`，正文重点使用 `\markit{文字}`。保留原有考点引用块和题型标识。

行内代码使用 `\inline{代码}`，交互示例使用 `\sample` 配合 `\p` 和 `\o`。代码块用交错浅灰散点。普通双列表格在首行前调用一次 `\tableStart`，再用 `\pair` 逐行排版。组件定义见 [blue-bold.tex](style/blue-bold.tex)。

## 常见问题

- **浏览器没有自动打开**　复制终端打印的完整本机地址。预览仅监听 `127.0.0.1`。首次编译和转图可能需要一些时间。
- **保存后仍显示旧版**　编译失败时保留上次成功的预览。查看页面顶部或终端报错，修正后再次保存。若 PDF 被阅读器锁定，关闭该文件后重试。
- **离线构建缺少宏包**　已有 `tmp/tectonic-cache/` 时，脚本默认使用本地缓存。联网后可在 PowerShell 中运行 `$env:PAP_OFFLINE = "0"`，再重新编译以补充缓存。
- **清理临时文件**　编译中间文件随临时目录自动清理。手动清理 `tmp/` 时，建议保留 `tectonic-cache/` 以便离线编译。Git 已忽略 `tmp/` 和 `template/fonts/`。
