"""从 PAP 正文和附录 A 组装实验室练习，构建时读取，不执行学生代码。"""
import re
from pathlib import Path
from textwrap import indent

_CHAPTERS = Path(__file__).resolve().parents[1] / "chapters"

# v2.0 的讲义印刷页码。PDF 另有封面，跳转时与全书共用同一偏移。
# 这里只提供实验提示。题号、标题、原始代码、参考填法和素材均取自讲义源码。
_GUIDE = {
    "2.1": (26, 61, "输入单价，输出 3 份的总价，保留一位小数。再把输入改为整数 2 试试。"),
    "2.2": (28, 61, "从非空列表 lst 中随机取一个元素，每个位置都要有机会被取到。也试试只有一个元素的列表。"),
    "3.1": (31, 62, "依次试 59、60、69、70、84、85。再把两个 elif 都改成 if，预测 60 分会输出几行。"),
    "3.2": (33, 62, "分别补成“抽取 10 次”和“集齐 10 个不同的数”。原程序没有输出，可在循环外加 print(nums) 检查。"),
    "3.3": (34, 62, "先写出 a、b 的值，想一想两处 if 分别起什么作用。再在末尾加 print(a, b) 核对。"),
    "4.1": (37, 62, "预测屏幕输出和 a、b 的值。把最后一行换成 print(a + 1)，再观察运行结果。"),
    "4.2": (38, 62, "补全 fib(n)。前两项都是 1，从第 3 项起每项等于前两项之和。n 为正整数。"),
    "5.1": (41, 63, "students.txt 的末行没有换行符。预测三行输出，再把 line[:-1] 换成 line.strip()，比较哪一行有变化。"),
    "5.2": (42, 63, "用变量 score 在 result.txt 末尾追加赵六的成绩，保留一位小数并换行。检查文件后再试用 w 模式。"),
    "6.1": (46, 63, "补全 show 开头的两处空白。姓名为空时提示“请先输入姓名”并立即结束回调。再删掉第二空所在行，保持默认选项提交空姓名。"),
    "7.1": (48, 64, "从 1～6 随机抽号。首次抽到重复号码时停止，输出这个号码和总抽取次数。"),
    "7.2": (49, 64, "统计含单词 tea 的行数，忽略大小写和单词首尾标点，每行最多计一次。空行结束。再删去第二空所在行比较结果。"),
    "7.3": (50, 64, "已补齐前例的两个函数。只在直接运行时读取长和宽，求沿对角线剪开后增加的周长，保留两位小数。"),
    "7.4": (51, 64, "连续 20 天，每天随机抽查 1～5 号窗口之一。输出各窗口抽中次数和未抽中窗口的编号列表，编号升序排列。"),
    "7.5": (52, 64, "累计各书借出册数，忽略编号大小写。END 后按逗号分隔的查询顺序，逐行输出大写编号与累计册数，查不到按 0 计。"),
    "7.6": (53, 64, "输入直道长、弯道半径、圈数和秒数。两段直道加两个半圆为一圈，π 取 3.14。总路程和平均速度各占一行，最终保留两位小数。"),
    "8.1": (59, 65, "独立写出“校园文印店”窗口。默认黑白，三项服务均不选。区分按页与按份计费，修改选择后重新计算，在同一标签显示两位小数。价目表与操作示例见讲义。"),
    "8.2": (60, 66, "读取 sports.txt，平时占 40%，测试占 60%。按原顺序输出姓王且总评至少 80 分的学号、姓名和总评，保留前导零和一位小数。全体平均分保留两位小数，覆盖写入 average.txt。"),
}


def _blocks(text, language="python"):
    return re.findall(r"^```" + language + r"[ \t]*\n(.*?)\n```[ \t]*$", text, re.M | re.S)


def _match(pattern, text):
    found = re.search(pattern, text, re.M)
    if not found:
        raise ValueError(f"PAP 讲义结构变化，未找到 {pattern}")
    return found.group(1)


def _fill(code, values):
    if len(re.findall(r"_{6,}", code)) != len(values):
        raise ValueError(f"练习与附录填空数量不符\n{code}")
    answers = iter(values)
    return re.sub(r"_{6,}", lambda _: next(answers), code)


def _material(key, chapter, answer, code):
    """给依赖上文的习题补齐运行环境。原题保留空位，参考解才填入附录答案。"""
    marker, _, body = code.partition("\n")
    before, _, after = chapter.partition(marker)
    inline = re.findall(r"`([^`\n]+)`", answer)
    stdin, files = "", {}
    if key == "2.1":
        stdin = _match(r"例如输入 `([^`]+)`", before.rsplit("#### 练习", 1)[-1])
        solved = _blocks(answer)[0]
    elif key == "2.2":
        data = _match(r"^>>> (lst = \[.*\])$", before)
        body = data + "\n" + body
        solved = data + "\n" + _blocks(answer)[0]
    elif key == "3.1":
        scores = re.findall(r"\d+", _match(r"^\| score \|(.*)$", answer))
        branch = body.split("\n", 1)[1]
        solved = ("for score in (" + ", ".join(scores) + "):\n"
                  '    print(score, end=" ")\n' + indent(branch, "    ") +
                  '\n\nprint("两个 elif 都改成 if 后")\n' + body.replace("elif ", "if "))
    elif key == "3.2":
        solved = "\n\n".join(
            f"# 第 {i} 问\n" + _fill(body, [loop]) + "\nprint(nums)"
            for i, loop in enumerate(inline, 1)
        )
    elif key == "3.3":
        solved = body + '\nprint("a =", a)\nprint("b =", b)'
    elif key == "4.1":
        changed = _match(r"改为 `([^`]+)` 后", answer)
        solved = (body + '\nprint("a =", a, "b =", b)\n\n'
                  '# 单独观察第二问的异常\ntry:\n    ' + changed +
                  '\nexcept TypeError as error:\n    print(type(error).__name__, error, sep=": ")')
    elif key == "4.2":
        solved = _blocks(answer)[0] + "\n\n" + body.splitlines()[-1]
    elif key == "5.1":
        files["students.txt"] = _blocks(before, "text")[0]  # 末尾刻意不加换行
        solved = ('print("原程序")\n' + body + '\n\nprint("改用 strip 后")\n' +
                  body.replace(_match(r"`(line\[[^`]+)`", answer), _match(r"换用 `([^`]+)`", answer)))
    elif key == "5.2":
        files["result.txt"] = _blocks(before, "text")[-1] + "\n"
        solved = _blocks(answer)[0]
    elif key == "6.1":
        greeting = _blocks(before)[-1]
        head, tail = greeting.split("def show():\n")
        prefix = head + "def show():\n"
        solved = prefix + indent(_blocks(answer)[0], "    ") + "\n" + tail
        body = prefix + indent(body, "    ") + "\n" + tail
    elif key == "7.1":
        solved = _fill(body, inline[:2])
    elif key == "7.2":
        rows = _match(r"依次输入 (.*) 三行", after)
        stdin = "\n".join(re.findall(r"`([^`]+)`", rows)) + "\n\n"
        solved = _fill(body, [inline[0], _match(r"和 `([^`]+)`。找到", answer)])
    elif key == "7.3":
        # 原例的函数也是填空题，从该例紧随的分析中取出三个前置填法。
        intro = before.rsplit("#### 分析", 1)[-1]
        helpers = _blocks(before)[-1].split("def ______", 1)[0]
        filled = _fill(helpers, [_match(r"填 `([^`]+)` 开方", intro),
                                 _match(r"将 `([^`]+)` 传给", intro),
                                 _match(r"再返回 `([^`]+)`", intro)])
        stdin = _match(r"输入 `([^`]+)`", intro.rsplit("#### 练习", 1)[-1])
        body = filled + body
        solved = _fill(body, inline[:2])
    elif key in ("7.4", "7.5", "7.6"):
        if key != "7.4":
            stdin = _blocks(after, "text")[0]
        solved = _fill(body, re.findall(r"^\d+\. `([^`]+)`", answer, re.M))
    elif key in ("8.1", "8.2"):
        if key == "8.2":
            files["sports.txt"] = _blocks(after, "text")[0] + "\n"
        solved = _blocks(answer)[0].split("\n", 1)[1]
    else:
        raise ValueError(f"未配置 Practice {key}")

    return dict(code=marker + "\n" + body, stdin=stdin, files=files,
                solution=marker + "\n" + solved)


def practice_index():
    """按讲义顺序生成练习。仅在学生主动查看参考解时加载 solution。"""
    from reader import answer_note
    appendix = (_CHAPTERS / "appendixA" / "PAP-ChA.md").read_text(encoding="utf-8")
    parts = re.split(r"^#### Practice (\d+\.\d+)[ \t　]+([^\n]+)\n", appendix, flags=re.M)
    answers = {key: (title, section) for key, title, section in zip(parts[1::3], parts[2::3], parts[3::3])}
    result = {}
    for n in range(2, 9):
        chapter = (_CHAPTERS / f"ch{n:02}" / f"PAP-Ch{n}.md").read_text(encoding="utf-8")
        for code in _blocks(chapter):
            if not code.startswith("# Practice "):
                continue
            key = _match(r"^# Practice (\d+\.\d+)$", code)
            page, answer_page, summary = _GUIDE[key]
            title, answer = answers[key]
            item = _material(key, chapter, answer, code)
            compile(item["solution"], f"Practice {key}.py", "exec")
            programs = [s.strip() for s in _blocks(answer)]
            solution = item["solution"].strip()
            listed = solution in programs or solution.partition("\n")[2] in programs
            item.update(title=title, page=page, answerPage=answer_page, summary=summary,
                        notes=answer_note(answer), solutionListed=listed,
                        prompt=summary + f" 完整题面见讲义第 {page} 页。")
            result[key] = item
    if list(result) != list(_GUIDE) or set(result) != set(answers):
        raise ValueError("PAP 章节、练习导航与附录 A 的题号不一致")
    return result
