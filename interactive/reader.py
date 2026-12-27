"""从 PAP 正文和附录生成离线阅读内容，不执行示例。解析与正文分别存放。"""

import base64
import re
from html import escape
from pathlib import Path
from typing import NamedTuple


_CHAPTERS = Path(__file__).resolve().parents[1] / "chapters"
# 阅读单元的起始印刷页，逐项核对 PAP-Handouts-v2.0.pdf 书签。物理页另加封面。
_PAGES = {
    "0.1": 6, "0.2": 6, "0.3": 7, "0.4": 7, "0.5": 8,
    "1.0": 9, "1.1": 10, "1.2": 12, "1.2.0": 13, "1.2.1": 13, "1.2.2": 15,
    "1.2.3": 17, "1.2.4": 20, "1.2.5": 22, "1.3": 24,
    "2.1": 25, "2.2": 25, "2.3": 26, "2.3.1": 27, "2.3.2": 27, "2.3.3": 28,
    "3.0": 29, "3.1": 30, "3.2": 32, "3.3": 34,
    "4.1": 35, "4.2": 36, "4.3": 38,
    "5.1": 39, "5.2": 40, "5.3": 42,
    "6.1": 43, "6.2": 43, "6.3": 46,
    "7.1": 47, "7.2": 48, "7.3": 49, "7.4": 50, "7.5.1": 51, "7.5.2": 52, "7.5.3": 53,
    "8.1": 54, "8.2": 57, "8.3.1": 59, "8.3.2": 60,
}
_TESTS = ("7.5", "8.3")  # 自测的总说明随第一道题显示
_INLINE = re.compile(r"`([^`]+)`|\*\*(.+?)\*\*|~~(.+?)~~")
_IMAGE = re.compile(r"!\[([^\]]+)\]\(\.\./assets/([\w-]+\.png)\)")
_NUMBERED = re.compile(r"(\d+)\. +(.+)")


class _Block(NamedTuple):
    kind: str
    html: str
    label: str = ""


def _inline(text):
    """仅支持讲义采用的行内标记，正文和代码中的 HTML 均按字面显示。"""
    result, pos = [], 0
    for m in _INLINE.finditer(text):
        result.append(escape(text[pos:m.start()], quote=False))
        if m[1]:
            result.append("<code>" + escape(m[1], quote=False) + "</code>")
        elif m[2]:
            result.append("<strong>" + _inline(m[2]) + "</strong>")
        else:
            result.append("<del>" + _inline(m[3]) + "</del>")
        pos = m.end()
    return "".join(result) + escape(text[pos:], quote=False)


def _table(rows):
    def cells(row):
        # 集合并集的竖线可能写在代码 span 内，也可能转义为 \|。
        fields = re.split(r"(?<!\\)\|(?=(?:[^`]*`[^`]*`)*[^`]*$)", row.strip()[1:-1])
        return [x.strip().replace(r"\|", "|") for x in fields]

    data = [cells(row) for row in rows]
    if (len(data) < 2 or any(len(row) != len(data[0]) for row in data)
            or not all(re.fullmatch(r":?-+:?", c) for c in data[1])):
        raise ValueError("PAP 表格列数或分隔行有误 " + rows[0])
    head = "".join('<th scope="col">' + _inline(c) + "</th>" for c in data[0])
    body = "".join("<tr>" + "".join("<td>" + _inline(c) + "</td>" for c in row)
                   + "</tr>" for row in data[2:])
    return ('<div class="table-scroll" tabindex="0"><table><thead><tr>' + head
            + "</tr></thead><tbody>" + body + "</tbody></table></div>")


def _figures(line):
    if _IMAGE.sub("", line).strip():
        raise ValueError("讲义图片应使用 chapters/assets 中的 PNG 文件。")
    figures = []
    assets = (_CHAPTERS / "assets").resolve()
    for caption, name in _IMAGE.findall(line):
        path = (assets / name).resolve()
        if path.parent != assets:
            raise ValueError("图片超出讲义素材目录 " + name)
        raw = path.read_bytes()
        if not raw.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError("讲义图片不是 PNG " + name)
        data = base64.b64encode(raw).decode("ascii")
        figures.append('<figure><img loading="lazy" src="data:image/png;base64,' + data
                       + '" alt="' + escape(caption) + '"><figcaption>' + _inline(caption)
                       + "</figcaption></figure>")
    return '<div class="reader-figures">' + "".join(figures) + "</div>"


def _list(rows, start):
    out = ["<ol>"]
    i = start
    while i < len(rows):
        item = _NUMBERED.fullmatch(rows[i].strip())
        if not item:
            break
        out.append('<li value="' + item[1] + '">' + _inline(item[2]))
        i += 1
        children = []
        while i < len(rows) and re.match(r"^\s+- ", rows[i]):
            children.append("<li>" + _inline(rows[i].strip()[2:]) + "</li>")
            i += 1
        if children:
            out.extend(["<ul>", *children, "</ul>"])
        out.append("</li>")
        while i < len(rows) and not rows[i].strip():
            i += 1
    return "".join(out) + "</ol>", i


def _quote(rows):
    style = "tip"
    if rows[0].strip().lower() == "[!aside]":
        style = "aside"
        rows = rows[1:]
    elif rows[0].startswith(("**△", "**●", "**考试", "**必考")):
        style = "exam"
    body = "".join(block.html for block in _blocks(rows))
    return '<blockquote class="' + style + '">' + body + "</blockquote>"


def _blocks(rows):
    """解析正文使用的 Markdown 子集。先消耗整段围栏，保留缩进、空行和交互提示符。"""
    i = 0
    while i < len(rows):
        line = rows[i].strip()
        i += 1
        if not line:
            continue
        if line.startswith("<!--"):
            # 印刷分页、排版参数和审阅批注不展示给读者。
            while "-->" not in line and i < len(rows):
                line = rows[i].strip()
                i += 1
            if not line.endswith("-->"):
                raise ValueError("讲义批注未闭合或未独立成行。")
            continue
        if line.startswith("```"):
            lang = line[3:].strip()
            if lang not in ("python", "pycon", "text"):
                raise ValueError("未知代码块语言 " + lang)
            start = i
            while i < len(rows) and rows[i].strip() != "```":
                i += 1
            if i == len(rows):
                raise ValueError("讲义代码块未闭合。")
            code = "\n".join(rows[start:i])
            i += 1
            marker = re.match(r"^# Practice (\d+\.\d+)$", code, re.M)
            html = ('<pre class="source" data-lang="' + lang + '"><code>'
                    + escape(code, quote=False) + "</code></pre>")
            if marker and "\n" not in code:
                # 两道综合自测要求从空文件起步，只有编号，正文才是题目。
                html = "<h4>Practice " + marker[1] + "</h4>"
            yield _Block("code", html, marker[1] if marker else "")
        elif line.startswith(">"):
            quote = [line[1:].removeprefix(" ")]
            while i < len(rows) and rows[i].startswith(">"):
                quote.append(rows[i][1:].removeprefix(" "))
                i += 1
            yield _Block("quote", _quote(quote))
        elif line.startswith("|") and line.endswith("|"):
            start = i - 1
            while i < len(rows) and rows[i].strip().startswith("|"):
                i += 1
            yield _Block("table", _table(rows[start:i]))
        elif line.startswith("!["):
            yield _Block("figures", _figures(line))
        elif _NUMBERED.fullmatch(line):
            html, i = _list(rows, i - 1)
            yield _Block("list", html)
        elif re.match(r"^#{2,4} ", line):
            hashes, title = line.split(" ", 1)
            tag = "h4" if hashes == "####" else "h3"
            yield _Block(tag, f"<{tag}>" + _inline(title) + f"</{tag}>", title)
        else:
            label = re.fullmatch(r"([①-⑳ ]+)　(.+)", line)
            if label:
                line = "**" + label[1] + "**　" + label[2]
            yield _Block("p", "<p>" + _inline(line) + "</p>")


def postscript_v2():
    """摘取讲义的 v2.0 后记。两处小灶增补只用于网页，原书仍以章节源文件为准。"""
    lines = (_CHAPTERS / "postscript/PAP-Postscript.md").read_text(encoding="utf-8").splitlines()
    heading = "# 后记 v2.0"
    if lines.count(heading) != 1:
        raise ValueError("讲义中应当有且只有一篇后记 v2.0。")
    start = lines.index(heading) + 1
    end = next((i for i in range(start, len(lines)) if lines[i].startswith("# ")), len(lines))
    body = lines[start:end]
    def after(anchor):
        matches = [i for i, line in enumerate(body) if line.endswith(anchor)]
        if len(matches) != 1:
            raise ValueError("无法定位后记 v2.0 的网页增补位置 " + anchor)
        return matches[0]

    i = after("并完成了大量的内容修订。") + 1
    body[i:i] = [
        "讲义写完，我又想起了第一章的「厨师长练习」。我在那儿请大家填完表格，再打开 IDLE，"
        "把那几行代码逐行敲一遍，看看自己填得对不对。既然如此，何不干脆把 Python 也塞进讲义里呢？",
        "于是我又拉着 GPT 折腾了一番，把老师和同学提供的历年复习资料整理成了七套样卷，"
        "自己又出了三套模拟卷。这下，大家可以一边看讲义一边写程序，兴致来了，还能掐上 90 分钟，"
        "考自己一回。至于改卷的活儿，就交给「期末小灶」里的这头小猪了。",
    ]
    body[after("交叉引用和实时预览了。")] += "甚至是这样一份功能齐全的「期末小灶」了。"
    blocks = list(_blocks(body))
    if not blocks or blocks[-1].kind != "h4" or not any(b.kind == "p" for b in blocks):
        raise ValueError("后记 v2.0 缺少正文或落款。")
    return {"title": heading[2:], "html": "\n".join(b.html for b in blocks[:-1]),
            "date": blocks[-1].label}


def answer_note(markdown):
    """每题只取本题解析，排除下一组练习的「A.n」总标题。"""
    current = re.split(r"^## A\.\d+", markdown, maxsplit=1, flags=re.M)[0]
    blocks = list(_blocks(current.splitlines()))
    if not blocks:
        raise ValueError("附录 A 缺少小节内容。")
    return "\n".join(block.html for block in blocks)


def _section(key, title, blocks):
    body = [block.html for block in blocks]
    if not body:
        raise ValueError("阅读小节缺少正文 " + key)
    headings = [i for i, b in enumerate(blocks) if b.kind in ("h3", "h4")]
    exercises = [(i, b.label) for i, b in enumerate(blocks) if b.kind == "code" and b.label]
    if key == "1.3":
        exercises.append((0, "chef"))

    # 先保留例题原始空位，读者自行展开讲解。7.1 没有单独的「分析」小标题。
    if key in ("7.1", "7.2", "7.3", "7.4"):
        start = next(i for i, b in enumerate(blocks) if b.kind == "code") + 1
        end = next((i for i in headings if i >= start and blocks[i].label == "练习"), len(body))
        if blocks[start].label == "分析":
            body[start] = ""
        body[start] = '<details class="reader-analysis"><summary>查看例题分析</summary>' + body[start]
        body[end - 1] += "</details>"

    for index, activity in exercises:
        if activity == "chef" or key.rpartition(".")[0] in _TESTS:
            start, end = 0, len(body)
        else:
            start = max(i for i in headings if i < index and blocks[i].label == "练习")
            end = next((i for i in headings if i > index), len(body))
        body[start] = f'<div data-activity="{activity}">' + body[start]
        body[end - 1] += "</div>"
    return dict(id=key, title=title, page=_PAGES[key], html="\n".join(body),
                activities=[a for _, a in exercises])


def _chapter(n):
    path = _CHAPTERS / f"ch{n:02}" / f"PAP-Ch{n}.md"
    rows = path.read_text(encoding="utf-8-sig").splitlines()
    title = re.fullmatch(rf"# Ch\.{n}\s+(.+)", rows[0])
    if not title:
        raise ValueError("未找到章标题 " + path.name)
    sections, pending = [], []
    current = None
    for block in _blocks(rows[1:]):
        head = re.fullmatch(r"(\d+(?:\.\d+){1,2})\s+(.+)", block.label) if block.kind == "h3" else None
        if head and (head[1] in _PAGES or head[1] in _TESTS):
            if current:
                sections.append(_section(*current, pending))
                pending = []
            if head[1] in _TESTS:
                current = None
                pending.append(block)
            else:
                current = head.groups()
        else:
            pending.append(block)
    if not current:
        raise ValueError("未找到阅读小节 " + path.name)
    sections.append(_section(*current, pending))
    return dict(title=title[1], sections=sections)


def reading_index():
    """逐章提取正文，练习编号与 course.practice_index() 共用。"""
    chapters = [_chapter(i) for i in range(9)]
    keys = [s["id"] for c in chapters for s in c["sections"]]
    if keys != list(_PAGES):
        raise ValueError("PAP 正文节号与阅读页码表不一致。")
    return chapters
