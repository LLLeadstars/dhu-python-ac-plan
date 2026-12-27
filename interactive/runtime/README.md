# 浏览器里的 Python 3.9

页面第一次运行代码时，才在隔离的 iframe 内解压 Pyodide，创建 Web Worker。每次运行脚本都换一个 Worker。图形窗口打开期间，按钮等事件发回原先的 Python 回调。交互窗口也在同一个 Worker 中保留会话。普通程序结束、手动停止或超时后，页面会终止 Worker。HTML 内置所有运行文件，不依赖 CDN 或本地服务器。

- PAPEngine.run({code, stdin, files}) 返回 Promise。结果包括 stdout、stderr、files、gui、version。语法错误和运行时异常也会返回，供页面显示。
- stdin 是一段逐行读取的文本。最后一次 input() 需要空行时，提供一个完整的空行。echo 设为 true 会像交互窗口一样回显输入，设为 "prompt" 仅在有提示词时回显。
- 题目可选传 draws 数组，指定开头几次 randint 的抽取结果。耗尽后恢复普通随机抽取。默认不干预随机数。
- files 按文件名映射到 UTF-8 文本，保存在虚拟工作目录内。兼容样卷中用 open 或 Path.open 读写 C:\素材 与 C:\KS 的文件名。网页不会读取电脑上的同名目录。输入与返回仅支持工作目录下的普通文本文件，最多 40 个，共 1 MiB。
- PAPEngine.event({id, kind, values}) 触发当前窗口的事件，返回结构与 run 相同。控件由 ../tk/shim.py 提供课程范围的兼容实现。
- PAPEngine.shell(payload, fresh) 按 Python 交互模式执行命令。第一条命令传 true 创建会话，之后传 false。输入按本次提交单独提供，变量与虚拟文件在会话内保留。关闭或重置交互窗口会释放当前会话。
- PAPEngine.stop() 终止当前运行。默认执行时限 5 秒，另有 30 秒启动时限。标准输出与错误流各限 64000 个字符。运行库和限制适合课程练习，不能用作处理不受信任代码的评测服务。

## 离线运行包与许可

本目录的 pyodide-0.19.1.tar.gz 是标准 USTAR 压缩包，包含 Pyodide 0.19.1 发布的原始文件和 Mozilla Public License 2.0。除压缩归档外，没有修改上游文件。网页可通过 PAPEngine.downloadRuntime() 取出该包。CPython 3.9.5 的许可也包含在运行时文件系统 /lib/python3.9/LICENSE.txt 里。

- [Pyodide 0.19.1 对应源码](https://github.com/pyodide/pyodide/tree/0.19.1)
- [Pyodide 0.19.1 许可证原文](https://github.com/pyodide/pyodide/blob/0.19.1/LICENSE)
- [CPython 3.9.5 对应源码和许可](https://github.com/python/cpython/tree/v3.9.5)

网页的「关于小灶」可以离线查看和保存三份许可。Pyodide 的文本直接取自压缩包的 `LICENSE`。[CPython 许可副本](LICENSE-CPython-3.9.5.txt) 从该运行环境的 `/lib/python3.9/LICENSE.txt` 原样导出，供浏览器在尚未启动 Python 时展示。构建会校验其内容。小猪的署名及许可见 [NOTICE.txt](../NOTICE.txt)。

需要复核上游内容时，可用 tar 解包。下列前六个文件来自 https://cdn.jsdelivr.net/pyodide/v0.19.1/full/ ，最后一个来自对应源码版本。构建脚本使用 __init__.py 中记录的摘要核对归档，日常重建无需联网。

| 文件 | SHA-256 |
| --- | --- |
| pyodide.js | 5805a100ad2badf9d66f159f18b867ab338b4cb04c4ce9a77b9eb1cad11decd8 |
| pyodide.asm.js | 1f89e4841f4e5ce31601540ec16f6a12a7ec09680432ef399c36353f2b437bbe |
| packages.json | c1a351492fe87429b332b1e956aecb70ae4fda70deeab5ff387da28e9d7f3f27 |
| pyodide.asm.wasm | 4f114cac6c8aa0cc4dae62aa0cf4c4aaadf5ffd9a76dbea609549a786ca99ca8 |
| pyodide.asm.data | c8e1c82c4a6bc1225e40ec1d955d5943c6247356d363354c46d99780e974e9eb |
| pyodide_py.tar | 37114ec3e4b3f3b98c899283e1c7530db1ebc2237b9673d2def7a0af6903a6c9 |
| LICENSE | 1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5 |
