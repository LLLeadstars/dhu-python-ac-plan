"""只在 WebAssembly 的虚拟文件系统内运行。由 worker.js 提供 _tk_source 和 JSON 请求。"""

import builtins
import io
import json
import linecache
import os
from pathlib import Path
import random
import sys
import traceback
import types

_WORK = Path.cwd()
_SCRIPT = "main.py"
_stdout_limit = 64000
_file_limit = 1024 * 1024
_real_open, _real_path_open = builtins.open, Path.open
_tk = None
_shell = None
_shell_index = 0


class _Buffer(io.StringIO):
    @property
    def encoding(self):
        return "utf-8"

    def write(self, text):
        if len(text) + self.tell() > _stdout_limit:
            raise RuntimeError("输出超过 64000 个字符。请检查循环或减少打印次数。")
        return super().write(text)


def _path(file):
    # 兼容样卷中的两个 Windows 目录名。绝不会访问宿主机上的同名目录。
    if isinstance(file, (str, os.PathLike)):
        name = os.fspath(file)
        if isinstance(name, str):
            name = name.replace("\\", "/")
            if name.lower().startswith(("c:/素材/", "c:/ks/")):
                return name.rsplit("/", 1)[-1]
    return file


def _load_files(files):
    size = 0
    for name, text in files.items():
        name = _path(name)
        if not name or "/" in name or "\\" in name or name in (".", ".."):
            raise ValueError("请使用单独的文件名，不含目录")
        size += len(text.encode("utf-8"))
        if size > _file_limit or len(files) > 40:
            raise ValueError("最多载入 40 个 UTF-8 文本文件，总大小 1 MiB。")
        (_WORK / name).write_text(text, encoding="utf-8")


def _save_files():
    size = 0
    result = {}
    for path in sorted(_WORK.iterdir()):
        if path.is_symlink() or not path.is_file():
            continue
        size += path.stat().st_size
        if size > _file_limit or len(result) >= 40:
            raise ValueError("文本文件超过 40 个或总大小超过 1 MiB，请缩减输出。")
        result[path.name] = path.read_bytes().decode("utf-8")
    return result


def _initialise(request):
    global _tk
    _load_files(request.get("files") or {})
    # Path.open 在 3.9 中把原路径交给自己的 opener，需在进入方法前完成映射。
    builtins.open = lambda file, *a, **k: _real_open(_path(file), *a, **k)
    Path.open = lambda self, *a, **k: _real_path_open(Path(_path(self)), *a, **k)
    sys.argv = [_SCRIPT]
    if request.get("draws"):
        sequence = iter(request["draws"])
        default_randint = random.randint

        def draw(low, high):
            value = next(sequence, None)
            if value is None:
                return default_randint(low, high)
            if not low <= value <= high:
                raise ValueError("给定抽取值不在 randint 的范围内")
            return value

        random.randint = draw
    if _tk_source:
        _tk = types.ModuleType("tkinter")
        sys.modules["tkinter"] = _tk
        exec(compile(_tk_source, "tkinter.py", "exec"), _tk.__dict__)

    text = request.get("stdin") or ""
    sys.stdin = io.StringIO(text.replace("\r\n", "\n").replace("\r", "\n"))
    echo = request.get("echo")
    if echo:
        original_input = builtins.input

        def echo_input(prompt=""):
            line = original_input(prompt)
            if echo is True or prompt:
                print(line)
            return line

        builtins.input = echo_input


def _shell_vars():
    if _shell is None:
        return {}
    from reprlib import repr as short
    simple = (str, int, bool, float, complex, type(None), list, tuple, set, dict, range)
    return {k: short(v) for k, v in list(_shell.items())[:100] if not k.startswith("_") and type(v) in simple}


def _dispatch(request_text, event):
    global _shell, _shell_index
    request = json.loads(request_text)
    out, err = _Buffer(), _Buffer()
    gui, files = None, {}
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = out, err
    failure = ""
    try:
        if event:
            _tk._event(request_text)
        else:
            if _shell is None:
                _initialise(request)
            else:
                sys.stdin = io.StringIO(request.get("stdin", "").replace("\r\n", "\n").replace("\r", "\n"))
            code = request.get("code", "")
            if request.get("interactive"):
                import ast
                if _shell is None:
                    _shell = {"__name__": "__main__"}
                _shell_index += 1
                name = f"<shell-{_shell_index}>"
                namespace = _shell
                linecache.cache[name] = len(code), None, code.splitlines(True), name
                # 一次粘贴的多条语句也按交互模式执行，表达式走 Python 的 displayhook。
                tree = ast.Interactive(body=ast.parse(code, filename=name).body)
                exec(compile(tree, name, "single"), namespace)
            else:
                linecache.cache[_SCRIPT] = len(code), None, code.splitlines(True), _SCRIPT
                namespace = {"__name__": "__main__", "__file__": _SCRIPT}
                exec(compile(code, _SCRIPT, "exec"), namespace)
    except SystemExit as ex:
        if ex.code not in (None, 0):
            failure = "SystemExit: " + str(ex.code)
    except BaseException as ex:
        # 隐藏适配器自身的 exec、open、input 等调用，让第一行定位到学生代码。
        info = traceback.TracebackException.from_exception(ex)
        info.stack[:] = [frame for frame in info.stack if frame.filename not in ("<exec>", "/lib/python3.9/ast.py")]
        failure = "".join(info.format())[-_stdout_limit:]
    finally:
        sys.stdout, sys.stderr = old_out, old_err
    try:
        if not event and "namespace" in locals():
            for stream in namespace.values():
                if isinstance(stream, io.IOBase) and not stream.closed and stream.writable():
                    stream.flush()
        files = _save_files()
        if _tk is not None:
            gui = json.loads(_tk._dump())
    except Exception as ex:
        failure += "\n" + str(ex)
    return json.dumps(dict(stdout=out.getvalue(), stderr=err.getvalue() + failure,
                           files=files, gui=gui, version=sys.version.split()[0],
                           interactive=_shell is not None, variables=_shell_vars()))
