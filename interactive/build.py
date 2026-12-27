"""构建 PAP 期末小灶离线网页。只预演题库参考解和第 1 章的变量示例。"""
import argparse
import ast
import base64
import contextlib
import io
import json
import math
import random
import re
import sys
import types
from pathlib import Path
from unittest.mock import patch

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from questions import A, B, C, GUIDE
from practice import PRACTICE
from gap_hints import hints_for

ROOT = HERE.parent
OUTPUT = ROOT / "previews" / "PAP-小灶.html"
META = {
    "P": ("小灶一", "抽号、饮品与点餐", None),
    "Q": ("小灶二", "抽查、查询与计费", None),
    "R": ("小灶三", "统计、取餐与装箱", None),
    "3": ("模拟卷 3", "点餐下单 · 武功统计", ["345", 1, 13]),
    "4": ("模拟卷 4", "游乐园门票 · 水果销售", ["345", 5, 18]),
    "5": ("模拟卷 5", "酒店预订 · 加权成绩", ["345", 9, 22]),
    "A": ("模拟 A 卷", "图书借阅 · 武功统计", ["A", 1, 7]),
    "B": ("模拟 B 卷", "游乐园门票 · 水果销售", ["B", 1, 7]),
    "C": ("模拟 C 卷", "酒店预订 · 加权成绩", ["C", 1, 6]),
    "Y": ("2024 A 场", "网约车计费 · 成绩筛选", ["Y", 1, 1]),
}


def complete(question):
    parts = iter(question["code"].split("___"))
    return next(parts) + "".join(values[0] + part for (values, _), part in zip(question["blanks"], parts))


def trace(question, data):
    """从真实 Python 行事件取上一步完成后的状态，忽略内部推导式与库函数。"""
    draws = isinstance(data, list)
    feed = iter(data if draws else data.splitlines())
    src = complete(question)
    # 与课程使用的 3.9 一致。新版解释器会把 while True 的空表头、
    # 单行推导式内部的每轮迭代也报告为行事件。两者都不单独展示。
    tree = ast.parse(src, feature_version=9)
    headers = {n.lineno for n in ast.walk(tree)
               if isinstance(n, ast.While) and isinstance(n.test, ast.Constant)
               and n.test.value is True and n.body[0].lineno > n.lineno}
    expressions = {n.lineno for n in ast.walk(tree)
                   if isinstance(n, (ast.ListComp, ast.SetComp, ast.DictComp))
                   and n.lineno == n.end_lineno}
    marker = "<pap-trace>"
    log, stack = [], {}
    output = io.StringIO()
    pos = 0

    def take(*args):
        nonlocal pos
        pos += 1
        value = next(feed)
        if draws:
            assert args[0] <= value <= args[1], (args, value)
        elif args:
            print(args[0], value, sep="")
        return value

    def emit(frame, value=None):
        if len(log) >= 800:
            raise ValueError("推演步数过多")
        values = {}
        for k, v in frame.f_locals.items():
            if k.startswith("_") or callable(v) or isinstance(v, types.ModuleType):
                continue
            values[k] = repr(v)
        if value is not None:
            values["return"] = repr(value)
        scope = frame.f_code.co_name
        log.append([stack[frame], values, output.getvalue().rstrip(), pos, "" if scope == "<module>" else scope])

    def record(frame, event, arg):
        if frame.f_code.co_filename != marker or frame.f_code.co_name in (
                "<genexpr>", "<listcomp>", "<setcomp>", "<dictcomp>"):
            return
        if event == "line" and (frame.f_lineno in headers or
                                frame.f_lineno in expressions and stack.get(frame) == frame.f_lineno):
            return record
        if event in ("line", "return") and frame in stack:
            emit(frame, arg)
        if event == "line":
            stack[frame] = frame.f_lineno
        elif event == "return":
            stack.pop(frame, None)
        return record

    original_trace = sys.gettrace()
    with contextlib.redirect_stdout(output), patch.object(random, "randint", take):
        try:
            sys.settrace(record)
            exec(compile(src, marker, "exec"), {"__name__": "__main__", "input": take})
        finally:
            sys.settrace(original_trace)
    return {"feed": data, "steps": log}


def bank():
    from papers import originals
    from programs import PROGRAMS
    groups = {key: items + gaps for key, items, gaps in zip("PQR", [A, B, C], PRACTICE)}
    groups.update(originals())
    exams = {}
    for k, (name, detail, doc) in META.items():
        qs = groups[k] + PROGRAMS[k]
        assert len(qs) == 15
        for n, q in enumerate(qs, 1):
            assert all(ref in GUIDE for ref in q["refs"]), (k, n, q["refs"])
            if n <= 10:
                assert q["correct"] < len(q["options"])
            elif n <= 13:
                assert q["code"].count("___") == len(q["blanks"]) == 5, (k, n)
                q["gapHints"] = hints_for(k, n)
                assert len(q["gapHints"]) == 5 and all(hint.strip() for hint in q["gapHints"]), (k, n)
                assert len(q["demos"]) >= 2
                ast.parse(complete(q), feature_version=9)
                q["traces"] = [trace(q, data) for data in q["demos"]]
            else:
                assert q["filename"].endswith(".py") and len(q["cases"]) >= 2
                ast.parse(q["solution"], feature_version=9)
        exams[k] = dict(name=name, detail=detail, doc=doc, qs=qs)
    return {"papers": exams, "guide": GUIDE}


def resources():
    items = {"book": ROOT / "archive/v2.0/PAP-Handouts-v2.0.pdf"}
    bundled = ("345.pdf", "A.pdf", "B.pdf", "C.pdf", "Y.html",
               "pap.pdf", "answers.pdf", "early.html", "extra.html")
    items.update({Path(name).stem: HERE / "materials" / name for name in bundled})
    return {k: [path.suffix[1:], base64.b64encode(path.read_bytes()).decode()] for k, path in sorted(items.items())}


def as_json(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")


def lecture():
    from course import practice_index
    from reader import postscript_v2, reading_index
    from warmups import warmups
    ch1 = (ROOT / "chapters/ch01/PAP-Ch1.md").read_text(encoding="utf-8")
    section = ch1.split("## 1.3　厨师长练习\n", 1)[1]
    code = re.search(r"```python\n(.*?)\n```", section, re.S)[1]
    context, rows = {"__builtins__": {}}, []
    for line in code.splitlines():
        exec(compile(line, "<chef>", "exec"), context)
        rows.append([line, *(context.get(x) for x in "abc")])
        # 逐句记录列表副本，下一句的原地操作不能改变上一行。
        rows[-1] = json.loads(json.dumps(rows[-1]))
    assert len(rows) == 7 and rows[-1][1:] == [[1, 4, 5], 5, 2]
    exercises = practice_index()
    assert len(exercises) == 18
    for item in exercises.values():
        ast.parse(item["solution"], feature_version=9)
    chapters, quizzes = reading_index(), warmups()
    sections = [s for chapter in chapters for s in chapter["sections"]]
    assert [a for s in sections for a in s["activities"]] == ["chef", *exercises]
    # 选做题只放在相应内容已经讲过的小节，允许正文单独成节。
    assert set(quizzes) <= {s["id"] for chapter in chapters[1:] for s in chapter["sections"] if not s["activities"]}
    anchors = {s["id"] for s in sections}
    assert all(key in anchors or key.rpartition(".")[0] in anchors for key in GUIDE)
    for s in sections:
        assert len(s["activities"]) <= 1
        if s["activities"]:
            assert 'data-activity="' + s["activities"][0] + '"' in s["html"]
    for key, item in quizzes.items():
        assert 0 <= item["correct"] < len(item["options"]) <= 5, key
        assert item["why"] and item["prompt"] and item["title"], key
        ast.parse(item["code"], feature_version=9)
    return {"chef": rows, "exercises": exercises, "reading": chapters, "warmups": quizzes,
            "postscript": postscript_v2()}


def build():
    from runtime import bundle, notices
    data, docs = bank(), resources()
    markup = (HERE / "page.html").read_text(encoding="utf-8")
    def read(name):
        return (HERE / name).read_text(encoding="utf-8").strip()
    for name, content in [
        ("STYLE", "\n".join(read(path) for path in ("style.css", "tk/style.css", "hub.css", "reading.css"))),
        ("ART", read("banner.svg").replace("@@PIG@@", base64.b64encode((HERE / "pig.png").read_bytes()).decode())),
        ("STICKERS", as_json({name: base64.b64encode((HERE / ("pig-" + name + ".png")).read_bytes()).decode()
                              for name in ("chef", "ac")})),
        ("NOTICE", as_json({**notices(), "noto": (HERE / "NOTICE.txt").read_text(encoding="utf-8")})),
        ("LESSONS", as_json(lecture())),
        ("GAPCHECK", as_json(read("gap_grade.py"))),
        ("ENGINE", bundle() + "\n;" + read("tk/renderer.js")),
        ("APP", "\n".join(read(path) for path in (
            "base.js", "gui_grade.js", "file_grade.js", "assess.js",
            "learn.js", "runner.js", "lectures.js", "console.js", "share.js", "hub.js",
            "reading.js", "app.js"))),
    ]:
        token = "@@" + name + "@@"
        assert markup.count(token) == 1, token
        if name in ("ENGINE", "APP"):
            assert "</script" not in content.lower(), name
        markup = markup.replace(token, content)
    assert markup.count("@@DATA@@") == markup.count("@@DOCUMENTS@@") == 1
    html = markup.replace("@@DATA@@", as_json(data)).replace("@@DOCUMENTS@@", as_json(docs))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    size = OUTPUT.write_bytes(html.encode("utf-8"))
    print(f"{OUTPUT.name} · {size / 1048576:.2f} MiB")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="构建 PAP 期末小灶单文件网页")
    parser.parse_args()
    build()
