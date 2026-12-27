"""将运行库、沙盒和 Tk 兼容层打包进单页。构建期间不下载文件。"""

import base64
import hashlib
import json
import tarfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ARCHIVE = HERE / "pyodide-0.19.1.tar.gz"
DIGEST = "0f605e7608145c549eabf1be2ebb4706ca47398dc9e7b5e7e47395600bb54c85"


def notices():
    """展示随运行库分发的原文，不需联网或启动 Python。"""
    with tarfile.open(ARCHIVE, "r:gz") as archive:
        pyodide = archive.extractfile("LICENSE").read().decode("utf-8")
    cpython = (HERE / "LICENSE-CPython-3.9.5.txt").read_text(encoding="utf-8")
    if hashlib.sha256(cpython.encode()).hexdigest() != "599826df92bfdcd2702eac691072498bb096c55af04ee984cf90f70ed77b5a70":
        raise ValueError("CPython 许可与运行库里的 LICENSE.txt 不一致。")
    return {"pyodide": pyodide, "cpython": cpython}


def bundle():
    data = ARCHIVE.read_bytes()
    if hashlib.sha256(data).hexdigest() != DIGEST:
        raise ValueError("Pyodide 的本地压缩包与已验证的版本不一致。")

    def source(path):
        return path.read_text(encoding="utf-8").strip()

    def quote(value):
        return json.dumps(value, ensure_ascii=False).replace("<", r"\u003c")

    tk = HERE.parent / "tk" / "shim.py"
    pieces = {
        "RUNTIME": base64.b64encode(data).decode("ascii"),
        "WORKER": quote(source(HERE / "worker.js")),
        "ADAPTER": quote(source(HERE / "adapter.py")),
        "TKINTER": quote(source(tk) if tk.exists() else ""),
    }
    script = source(HERE / "engine.js")
    for name, value in pieces.items():
        marker = "@@" + name + "@@"
        if script.count(marker) != 1:
            raise ValueError("缺少嵌入位置 " + marker)
        script = script.replace(marker, value)
    return script
