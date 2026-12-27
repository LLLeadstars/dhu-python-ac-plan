"""在独立的浏览器 Worker 中评测程序填空。每次执行只处理一道题。"""

import ast
import builtins
import io
import json
import math
import sys
import types


# 在两组演示以外单独取数。只有输入契约相同的题才共用数据。
_FAMILY = {
    "311": "A11", "313": "A13", "411": "B11", "412": "B12", "413": "B13",
    "511": "C11", "512": "C12", "513": "C13", "P13": "B13",
}
_EXTRA = {
    "A11": [[1, 100] * 5, [1, 2, 9, 13, 44, 66, 79, 80, 90, 99], [100] * 9 + [99]],
    "A12": ["ZOO! egg, Zoo. egg EGG", "  ONE   one!  ", "A, b! c. B!", "!,."],
    "A13": ["0", "-7", " 2  2 -3 0 8  ", "1001 0 -1001", "0003 -04"],
    "B11": [[11] * 20, [50] + [13] * 19, list(range(10, 30)), list(range(30, 50))],
    "B12": ["q", "university\npython\nq", "abc\ny\n甲\nabc\nxyz\ny\n乙\nxyz\nq",
            "nothing\nn\nnothing\ny\n无\nnothing\n  q  "],
    "B13": ["0", "1", "7", " 0   3  3  5 ", "10 2 1 0 6", "003 04"],
    "C11": [[20] * 7 + list(range(19, 10, -1)), list(range(1, 11)),
            [1, 1, 2, 2, 4, 20, 5, 7, 8, 10, 13, 15]],
    "C12": ["\n", "AZaz09", "²³½四９ÉΩＡa @[]", "abCd_3!2AZ", "١〇１"],
    "C13": ["-3", "0", "1", "2", "3", "7", "10"],
    "Y11": [list(range(i, i + 8)) for i in (0, 8, 16, 18)] + [[25] * 8],
    "Y12": ["91 8\n02 0\n91 5\n7 12\n\n", "A02   9\nA01  0001\n\n", "3 4\n3 4\n3 8\n\n"],
    "Y13": ["0\nyen", "10\npound", "500\neuro", "1234\nusd", "321\nyen"],
    "312": ["One,TWO.one!two,three", " a!a.a,a  B  a! ", "z, a, z!", "!,."],
    "P11": [[8] * 6 + [1, 1, 1, 2], [5, 4, 3], [2, 6, 6, 7]],
    "P12": [" JuIce , tea ,Juice, JUICE \n juice ", "Tea\nCOFFEE",
            "Black Tea, Milk Tea,black tea\nBLACK TEA", "water\n WATER "],
    "Q11": [[6] * 6, [1] * 6, [4, 2, 4, 2, 2, 4], [2, 2, 3, 5, 4, 1]],
    "Q12": ["03  李四\n3 张三\n#\n03", "09 王\n01 李\n09 周\n#\n09", "002 杜\n#\n00"],
    "Q13": ["1", "3", "4", "8", "16"],
    "R11": [[2, 9, 3, 7], [2, 9, 9, 9], [3, 5, 5, 3], [2, 2, 2, 2]],
    "R12": ["AZ-09z", "000", "a--Z---A", "aBCdE-Fg7-9990", "-"],
    "R13": ["1 5", "1 1", "9 9", "100 1", "1111 23"],
}
_BOUNDS = {
    "P11": (1, 8), "Q11": (1, 6), "R11": (2, 9), "A11": (1, 100),
    "B11": (10, 50), "C11": (1, 20), "Y11": (0, 25),
}

# 检查骨架要求保留的中间结果，以免末行重新计算时掩盖前面填错的空。
_STATE = {
    "A11": "avg var std_dev", "A12": "word_count", "A13": "result",
    "B11": "odd_sum max_val", "411": "odd_sum", "B12": "dictionary", "412": "d",
    "B13": "result", "P13": "total", "C11": "nums_set nums_list", "Y11": "source",
    "Y12": "stuInfo", "312": "count", "P11": "seen times", "P12": "counts",
    "Q11": "hits", "Q12": "guests", "R11": "mean var sd",
}
_PROBES = {
    "P13": ("ways", [(0,), (1,), (6,)]),
    "Q13": ("portions", [(1,), (2,), (7,)]),
    "R13": ("pack", [(3, 7), (42, 7), (25, 3)]),
    "B13": ("factorial", [(0,), (1,), (6,)]),
    "413": ("f1", [(0,), (1,), (6,)]),
    "C13": ("fib", [(1,), (2,), (8,)]),
    "513": ("fib", [(1,), (2,), (8,)]),
}
_OPTIONAL = {
    "statistics": ("mean", "fmean", "pvariance", "pstdev", "variance", "stdev"),
    "collections": ("Counter", "defaultdict", "OrderedDict"),
    "string": ("ascii_lowercase", "ascii_uppercase", "digits"),
    "functools": ("reduce", "partial"),
    "operator": ("add", "mul", "getitem", "itemgetter", "floordiv", "mod", "pow"),
}
_FILE = "<pap-gap>"


class _Review(Exception):
    """程序超出本地判题器可验证的范围。"""


class _Output(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > 4096:
            raise _Review("输出过长，请检查循环。")
        return super().write(text)


def _run(code, ref, family, data, probe):
    draws = isinstance(data, list)
    feed = io.StringIO("" if draws else data)
    output = _Output()
    pos = steps = 0
    functions = set()

    def read(prompt="", /):
        line = feed.readline()
        if not line:
            raise EOFError("读取次数超出本组输入")
        return line.rstrip("\r\n")

    def choose(seq):
        nonlocal pos
        if not draws or pos >= len(data):
            raise ValueError("随机抽取次数过多")
        low, high = _BOUNDS[family]
        if len(seq) != high - low + 1:
            raise ValueError("随机抽取的范围有误，请检查端点")
        pos += 1
        return seq[data[pos - 1] - low]

    def randrange(start, stop=None, step=1):
        return choose(range(start) if stop is None else range(start, stop, step))

    # 不替换系统 random 模块。每次执行，包括 from random import *，都有独立序列。
    rng = types.ModuleType("random")
    rng.randint = lambda a, b: choose(range(a, b + 1))
    rng.choice = choose
    rng.randrange = randrange
    maths = types.ModuleType("math")
    vars(maths).update(vars(math))

    def load(name, globals=None, locals=None, fromlist=(), level=0):
        if not level and name in _OPTIONAL:
            proxy = types.ModuleType(name)
            try:
                module = __import__(name)
            except ImportError:
                raise _Review("离线解释器缺少 {}，请人工复核。".format(name))
            for attr in _OPTIONAL[name]:
                setattr(proxy, attr, getattr(module, attr))
            return proxy
        if level or name not in ("random", "math"):
            raise _Review("自动评测未提供此模块，请人工复核。")
        if name == "random" and set(fromlist or ()) - {"randint", "randrange", "choice", "*"}:
            raise _Review("这种随机抽取方式需要人工复核。")
        return rng if name == "random" else maths

    def trace(frame, event, arg):
        nonlocal steps
        if frame.f_code.co_filename != _FILE:
            return
        steps += 1
        if steps > 4500:
            raise _Review("运行步数过多，请检查循环和递归的终止条件。")
        if event == "call":
            functions.add(frame.f_code.co_name)
        return trace

    # Worker 负责运行隔离和总超时。这里只向每份程序提供课程需要的内置操作。
    scope = dict(vars(builtins), input=read, __import__=load)
    for key in ("exec", "eval", "compile", "open", "help", "breakpoint"):
        scope.pop(key, None)
    env = {"__name__": "__main__", "__builtins__": scope}
    old = sys.stdin, sys.stdout, sys.gettrace()
    try:
        sys.stdin, sys.stdout = feed, output
        sys.settrace(trace)
        exec(code, env)
        # 有些题把最终计算也留给考生。额外验证函数，防止另一空跳过错误的函数。
        checks = {}
        if probe and ref in _PROBES:
            name, args = _PROBES[ref]
            checks[name] = [env[name](*a) for a in args]
    finally:
        sys.stdin, sys.stdout = old[:2]
        sys.settrace(old[2])
    if family == "A13":
        name = "calc" if ref == "313" else "calculate_square_sum"
        if name not in functions:
            raise _Review("题目要求调用给定函数，请核对函数调用。")
    for name in _STATE.get(ref, _STATE.get(family, "")).split():
        value = env[name]
        if name == "counts":
            value = {k.lower(): v for k, v in value.items()}
        elif name == "source":
            value = sorted(value)
        checks[name] = value
    lines = output.getvalue().splitlines()
    # 这两题没有规定显示顺序。模拟卷 3 的第 12 题则明确要求首次出现顺序。
    if ref in ("A12", "Y12"):
        lines.sort()
    return lines, (pos if draws else feed.tell()), checks


def _compile(parts, values):
    text = parts[0] + "".join(s + p for s, p in zip(values, parts[1:]))
    if any("\n" in v or "\r" in v or len(v) > 160 for v in values):
        raise _Review("每个空应填写一行以内的代码。")
    code = compile(text, _FILE, "exec")
    # 允许字符串中的 #，但不能把空后面的题给代码注释掉。
    if any("#" in v for v in values):
        import tokenize
        tokens = tokenize.generate_tokens(io.StringIO(text).readline)
        original = "___".join(parts).splitlines()
        if any(t.type == tokenize.COMMENT and original[t.start[0] - 1].partition("___")[2].strip()
               for t in tokens):
            raise _Review("请保留空后的题给代码，去掉注释后再测。")
    return code


def _short(value, limit=86):
    s = str(value).replace("\n", " ↵ ")
    return s if len(s) <= limit else s[:limit - 1] + "…"


def _same(a, b):
    if isinstance(a, float) and isinstance(b, (int, float)):
        return math.isclose(a, b, rel_tol=1e-12, abs_tol=1e-12)
    return a == b


def _difference(ref, expected, actual, alphabet):
    lines, pos, checks = expected
    other, end, state = actual
    if pos != end:
        return "读取输入或抽取随机数的次数不对。"
    if len(lines) != len(other):
        return "应输出 {} 行，实际输出 {} 行。".format(len(lines), len(other))
    for a, b in zip(lines, other):
        if ref == "Y11" and len(b) == len(a) and b[:-8] == a[:-8]:
            # 抽样覆盖 26 个下标。换序也能等概率生成，只需每个下标稳定对应不同字母。
            for x, y in zip(a[-8:], b[-8:]):
                if not "a" <= y <= "z" or alphabet.setdefault(x, y) != y:
                    return "应当有放回地抽取 8 个小写英文字母。"
            if len(set(alphabet.values())) != len(alphabet):
                return "不同下标映射到了同一个字母，请检查等概率抽取。"
            continue
        if a == b:
            continue
        if ref == "A11" and "：" in a and "：" in b:
            # sqrt 与 ** 0.5 偶尔只差浮点末位。本卷没有规定小数位数。
            x, u = a.rsplit("：", 1)
            y, v = b.rsplit("：", 1)
            try:
                if x == y and _same(float(u), float(v)):
                    continue
            except ValueError:
                pass
        return "应输出「{}」，实际为「{}」。".format(_short(a), _short(b))
    for key, value in checks.items():
        if not _same(value, state[key]):
            return "{} 的计算结果与题意不符。".format(key)
    return ""


def _random_partners(index, value):
    """另一空缺失时，从导入语句或调用表达式推断可以配套执行的代码。"""
    try:
        tree = ast.parse(value)
    except (SyntaxError, ValueError):
        return
    calls = {"randint": "(0, 25)", "randrange": "(26)", "choice": "(range(26))"}
    for node in ast.walk(tree):
        if index == 0:
            if isinstance(node, ast.Import):
                for mod in node.names:
                    if mod.name == "random":
                        yield (mod.asname or "random") + ".randint(0, 25)"
            if isinstance(node, ast.ImportFrom) and node.module == "random":
                for name in node.names:
                    if name.name in calls:
                        yield (name.asname or name.name) + calls[name.name]
        elif isinstance(node, ast.Call):
            f = node.func
            if isinstance(f, ast.Attribute) and isinstance(f.value, ast.Name) and f.attr in calls:
                yield "import random as " + f.value.id
            if isinstance(f, ast.Name) and f.id in calls:
                yield "from random import " + f.id


def _grade(q, answers):
    ref = q["ref"]
    family = _FAMILY.get(ref, ref)
    cases = list(q["demos"]) + _EXTRA[family]
    parts = q["code"].split("___")
    key = tuple(options[0] for options, _ in q["blanks"])
    reference = _compile(parts, key)
    expected = [_run(reference, ref, family, data, i == 0) for i, data in enumerate(cases)]
    passed = (True, "通过 {} 组数据。".format(len(cases)), False)
    cache = {key: passed}

    def test(values):
        context = ""
        alphabet = {}
        try:
            code = _compile(parts, values)
            for i, data in enumerate(cases):
                label = "抽取" if isinstance(data, list) else "输入"
                context = "{}「{}」时，".format(label, _short(data))
                result = _run(code, ref, family, data, i == 0)
                diff = _difference(ref, expected[i], result, alphabet)
                if diff:
                    return False, context + diff, False
            if any(a != b for a, b in alphabet.items()):
                return True, "已覆盖全部 26 个字母，映射顺序有变化，请复核抽取逻辑。", True
            return passed
        except SyntaxError as exc:
            return False, "填回第 {} 行后有语法错误。".format(exc.lineno), False
        except _Review as exc:
            return False, str(exc), True
        except BaseException as exc:
            detail = _short(exc, 85)
            if isinstance(exc, AttributeError) and "module 'random'" in detail:
                return False, "这种随机抽取方式需要人工复核。", True
            if isinstance(exc, NameError) and any(s in detail for s in ("'eval'", "'exec'", "'open'")):
                return False, "这种写法不在本题自动评测范围内。", True
            return False, context + type(exc).__name__ + " · " + detail, False

    def check(indices, other=None):
        # 每次从完整的参考骨架出发，一个空写错或留白，不牵连无关的空。
        values = list(key)
        for i in indices:
            values[i] = answers[i]
        if other is not None:
            values[other[0]] = other[1]
        values = tuple(values)
        if values not in cache:
            cache[values] = test(values)
        return cache[values]

    filled = [i for i, v in enumerate(answers) if v]
    scores = [check([i]) if v else (False, "未作答", False) for i, v in enumerate(answers)]

    for a, b, choices in q.get("pairs", []):
        # 形参与实参、导入方式与调用方式必须一起执行。也接受题库没列出的别名。
        both = answers[a] and answers[b]
        if both and check([a, b])[0]:
            _, note, review = check([a, b])
            scores[a] = scores[b] = True, "与关联空共同验证。" + note, review
            continue
        # 配套的另一空未填或有独立错误，试用其他合法搭配保留本空的分数。
        for i, j, side in ((a, b, 1), (b, a, 0)):
            if answers[i] and not scores[i][0]:
                partners = [row[side] for row in choices]
                if ref == "Y11":
                    partners.extend(_random_partners(i, answers[i]))
                for partner in dict.fromkeys(partners):
                    ok, note, review = check([i], (j, partner))
                    if ok:
                        scores[i] = True, "已补齐配套写法。" + note, review
                        break
        if both and scores[a][0] and scores[b][0]:
            msg = "第 {}、{} 空各自可用，但两者不配套。".format(a + 1, b + 1)
            scores[a] = scores[b] = False, msg, False
        elif both and scores[a][0] != scores[b][0]:
            scores[b if scores[a][0] else a] = check([a, b])

    # 验证其余联动写法。例如换一种循环边界并同步调整乘数，或用 choice 直接抽字母。
    # 涉及多空补偿时保留可运行解的分数，并在成绩单标明需要复核。
    groups = {
        "Y11": (0, 3, 4), "B13": (0, 1), "Q13": (1, 2, 3),
        "P12": (2, 4), "A12": (1, 2), "R13": (0, 1, 3),
    }
    if family in groups:
        group = [i for i in groups[family] if i in filled]
        if len(group) > 1 and not all(scores[i][0] for i in group) and check(group)[0]:
            for i in group:
                if not scores[i][0]:
                    scores[i] = True, "联动填写后" + passed[1] + "请复核各空的作用。", True
    # 有些空会用到考生自己在前面引入的名称。即使其他位置还有错误，
    # 也用已经通过的部分再试一遍，避免把合法的模块别名等当作未定义。
    anchors = [i for i in filled if scores[i][0] and answers[i] != key[i]]
    if anchors and not q.get("pairs"):
        for i in filled:
            if not scores[i][0] and check(anchors + [i])[0]:
                scores[i] = True, "结合其他已通过的空，" + passed[1] + "请复核各空的作用。", True
    if len(filled) > 1:
        whole = check(filled)
        if whole[0]:
            for i in filled:
                if not scores[i][0]:
                    scores[i] = True, "合并作答后" + passed[1] + "请复核各空的作用。", True
        elif all(s[0] for s in scores):
            # 若几个单独正确的变体拼在一起出错，指出有冲突的空。
            conflicts = [i for i in filled if check([j for j in filled if j != i])[0]]
            for i in conflicts or filled:
                scores[i] = False, "单独可用，合并作答后未通过。" + whole[1], True

    items = [dict(name="第 {} 空".format(i + 1), points=3, earned=3 if ok else 0, note=note)
             for i, (ok, note, _) in enumerate(scores)]
    return dict(marks=[s[0] for s in scores], items=items, review=any(s[2] for s in scores))


def pap_grade(payload):
    q = payload["q"]
    raw = payload.get("answers") or []
    answers = [str(raw[i] or "").strip() if i < len(raw) else "" for i in range(len(q["blanks"]))]
    old = sys.stderr
    try:
        # 个别写法会触发 SyntaxWarning，不能混入交给页面的 JSON。
        sys.stderr = io.StringIO()
        return _grade(q, answers)
    finally:
        sys.stderr = old
