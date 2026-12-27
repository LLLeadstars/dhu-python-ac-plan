"""旧 A/B/C、2024 A 场和模拟卷 3–5。互动版保留设空位置，勘误在对应题目中指出。"""

import json
from pathlib import Path

from questions import choice, fill


def choices():
    source = json.loads((Path(__file__).parent / "materials/choices.json").read_text(encoding="utf-8"))
    theory = [
        ("计算思维的应用", "0.4", "先抽象、分解，设计算法，再实现与验证。计算思维也可用于交通规划。"),
        ("浮点数的写法", "1.2.1", "5e-2 的值为 0.05。指数部分要写成整数。用英文引号括起来的 '5' 是字符串。"),
        ("条件语句", "3.1", "条件可以组合，也可以嵌套。else 并非必需，条件还可以直接用非空列表等对象。"),
        ("列表的性质", "1.2.3", "append 可以让列表多一项，pop 会让列表少一项，长度可以变化。"),
        ("文件读写模式", "5.1", "r+ 可以读写已经存在的文件，打开时不会清空原内容。"),
        ("函数与标识符", "1.0 4.2.4", "例如 _run 也能作为函数名。正常执行到末尾而没有显式 return 的函数会返回 None。"),
        ("数据可视化", "2.3.3", "Matplotlib 常用于绘制折线图、散点图等。"),
        ("字符串拆分", "1.2.2", "split 按分隔符拆成列表。join 则把若干字符串连接起来。"),
        ("智能体的操作", "0.5", "调用打车工具创建订单，改变外部状态，属于行动。"),
        ("提示词与大模型", "0.5", "提示写清任务和约束更有用。无关信息再多也不能保证结果更好。"),
    ]
    middle = [
        ("问题分解", "0.4", "分解是把一个大问题拆成可分别处理的小问题。"),
        ("元组与可变对象", "1.2.3 1.1.2", "元组能引用列表，如 ([1], 2)。不能给元组的某一项重新赋值，但其中的列表本身可以改变。"),
        ("表达式比较", "3.1", "元组和列表类型不同，即使对应元素相等，这两个序列也不相等。"),
        ("小数位数", "2.2.3", "格式说明 .2f 保留两位小数，3.14159 显示成 3.14。"),
        ("安装第三方库", "2.3.3", "pip install 在命令行安装包。import 用在代码里导入模块。"),
        ("追加文件", "5.1", "a 保留原内容并从文件末尾写入。w 打开就会截断旧文件。"),
        ("默认参数", "4.2", "对普通位置参数，带默认值的参数排在不带默认值的参数之后。仅限关键字传递的参数有不同规则。"),
        ("处理表格", "2.3.3", "pandas 提供 DataFrame，常用于表格数据的读取和分析。"),
        ("标签与学习方式", "0.5", "每个样本配了目标标签，这是监督学习。"),
        ("生成内容的核验", "0.5", "大模型可能生成看似可靠的错误内容。运行程序、查证事实仍由使用者完成。"),
    ]
    last = [
        ("计算思维的特征", "0.4", "制造是一种生产活动。计算思维涉及抽象、分解等。"),
        ("合法标识符", "1.0", "My_Name 以字母开头，中间可以有下划线。if 是关键字。"),
        ("重复列表", "1.2.3", "列表乘以 3 会把整个列表的元素按原顺序重复三遍。"),
        ("字符串方法", "1.2.2", "upper() 返回大写字符串 'ABC'，原字符串不变。"),
        ("创建空集合", "1.2.5", "空花括号创建字典，set() 才是空集合。"),
        ("覆盖写入", "5.1", "w 在文件存在时截断文件，否则创建。x 要求目标文件尚不存在。"),
        ("调用时的默认值", "4.2", "a 接收实参 5，b 没有传入，使用默认值 10，因此相加得到 15。"),
        ("词云", "2.3.3", "wordcloud 用于生成词云。jieba 可用来准备中文分词结果。"),
        ("判断过拟合", "0.5", "训练集表现好，新数据表现差，是典型的过拟合信号。"),
        ("理解 Token", "0.5", "语言模型处理文本的基本单位是 Token。一个词可能被拆成几个 Token。"),
    ]
    year = [
        ("抽象", "0.4", "挑出关键属性，并用符号和模型表达问题。"),
        ("变量命名", "1.0", "myV 满足命名规则。变量名不能以数字开头、含有空格或使用关键字。"),
        ("内置数值类型", "1.2.1", "样卷选项写的是复数的英文名称。Python 的实际内置类型名是小写的 complex。"),
        ("循环结构", "3.2.1", "可按次数是否预先确定来分类。while 也能通过计数器实现固定次数的循环。"),
        ("字典的顺序", "1.2.4", "样卷参考答案为 B。Python 3.9 的字典保留插入顺序。键可以是整数，可以删除键，值也不限于数字。因此样卷的四个选项均不成立，互动版加了纠错项。"),
        ("文件操作", "5.1", "a 用于追加。readlines 返回一个列表，read 默认读取剩余全部内容。"),
        ("多个返回值", "4.2.4", "return x, y 实际上返回一个元组，可以用两个变量解包。参数是否必需取决于定义方式。不能随意调换定义中的形参顺序。"),
        ("交互式开发", "2.3.3", "Jupyter Notebook 支持在单元格里输入并执行代码，直接查看输出。"),
        ("文本分词", "0.5", "按语言习惯或分词规则将文本拆成较小单元，中文也可以分词。"),
        ("大语言模型", "0.5", "大模型通过训练学习规律，结合上下文生成后续文本。提示可以包含完整的句子。"),
    ]
    first = theory.copy()
    first[5] = ("函数命名与返回", "1.0 4.2.4", "样卷参考答案为 D。原文“函数必须有返回值”易与“必须写 return”混淆。互动版按正常调用的结果来问。即使没写 return，函数正常结束也会返回 None。函数名还能以下划线开头，因此选 B。")
    first[7] = ("查找子串", "1.2.2", "find 返回首次出现的位置，查不到时返回 -1。")
    first[8] = ("模型训练", "0.5", "样卷参考答案为 C。微调是在已有模型上继续训练，本身也很常见。互动版把题目的范围限定为从头训练。")
    old_b = middle.copy()
    old_b[1], old_b[2] = middle[2], middle[1]
    versions = {
        "A": (first, "CDCCDBBACB"), "B": (old_b, "ADCBBCCBAD"),
        "C": (last, "DCBBCBCCBB"), "Y": (year, "DDCCECABBA"),
        "3": (theory, "CDCCDBBCCB"), "4": (middle, "ACDBBCCBAD"), "5": (last, "DCBBCBCCBB"),
    }
    # 试卷库可查看样卷图文。此处只收窄会影响单选唯一性的表述。
    source["A"][1][2] = "'5'"
    source["A"][5][4] = "函数正常执行结束时，调用者总会得到一个返回值。"
    source["A"][8][0] = "使用 Python 中的机器学习库从头训练模型，不复用已有模型的参数。以下哪项不属于这一流程？"
    source["B"][6][0] = "只考虑普通位置参数时，下列关于 Python 函数的描述，正确的是哪一项？"
    source["Y"][2][0] += "（按类型含义判断，选项首字母均大写。）"
    source["Y"][4].append("以上四项均不成立")
    return {k: [choice(title, row[0], row[1:], "ABCDE".index(a), why, ref)
                for row, (title, ref, why), a in zip(source[k], info, answers)]
            for k, (info, answers) in versions.items()}


def stats(new):
    if new:
        return fill("均值与总体标准差", "生成 10 个 1～100 的随机整数，计算均值和总体标准差。标准差保留三位小数。", """
            from math import sqrt
            from ___ import randint
            data = []
            for i in range(10):
                data.___(randint(1, 100))
            avg = sum(data) / ___
            var = sum([(x - avg) ** 2 for x in data]) / len(data)
            std_dev = ___
            print("数据列表:", data)
            print("均值:", avg)
            print("标准差: {___}".format(std_dev))""", [
                ("random", "randint 来自随机库。"), ("append", "左边已经给出列表名和点号。"),
                ("len(data)|10", "总体均值用所有数据的个数作分母。"), ("sqrt(var)|var ** 0.5|pow(var, 0.5)|var ** (1 / 2)", "这里直接导入了 sqrt。若像旧 A 卷一样导入整个 math 模块，才写 math.sqrt(var)。"),
                (":.3f|0:.3f", "空位在花括号里面，冒号也需要补上。"),
            ], "留意两处导入方式和最后一行花括号的位置。", "2.3.1 2.2.3",
            "若十次都是 6，标准差显示为 0.000。", [[3, 4, 2, 52, 95, 13, 47, 13, 87, 82], [6]*10])
    return fill("均值和标准差", "生成随机整数，计算并输出列表、均值与总体标准差。样卷题干写 20 个，骨架写 10 个，此处按给定循环的 10 个计算。", """
        ___
        import math
        data = []
        for i in range(10):
            ___(random.randint(1, 100))
        avg = ___
        var = sum([(x - avg) ** 2 for x in data]) / len(data)
        std_dev = ___
        print("数据列表：", data)
        print("均值：", avg)
        print("标准差：", ___)""", [
            ("import random", "调用写了模块名前缀 random。"), ("data.append", "空后只有括号，列表名和方法名都要补上。"),
            ("sum(data) / len(data)|sum(data) / 10", "按循环实际生成的数量求均值。"), ("math.sqrt(var)|var ** 0.5|pow(var, 0.5)|math.pow(var, 0.5)|var ** (1 / 2)", "方差开平方才是标准差。"),
            ("std_dev|math.sqrt(var)|var ** 0.5", "样卷答案误写 var。用 2 和 6 各五个试试，方差为 4，标准差为 2。"),
        ], "对比变量 var 和 std_dev 的含义。", "2.3.1 7.2", "十次全相同时，标准差为 0。", [[2, 6]*5, [4]*10])


def frequency(new):
    if new:
        return fill("统计英文单词", "输入一句英文，忽略大小写，将英文逗号、句号和感叹号当作分隔符，按第一次出现的顺序输出各单词及其次数。", """
            s = ___("请输入一句英文句子: ").lower()
            for p in [',', '.', '!']:
                s = s.___(p, ' ')
            words = s.split()
            count = ___
            for word in words:
                count[word] = count.___ + 1
            print("各个单词的个数:")
            for word in count:
                print("{}:{}".format(word, ___))""", [
                ("input", "先读取一行字符串。"), ("replace", "把标点换成空格，两个相邻的词不会黏在一起。"),
                ("{}|dict()", "以词为键、次数为值。"), ("get(word, 0)", "先取已有次数，新词按 0 次处理。"),
                ("count[word]|count.get(word)|count.get(word, 0)", "遍历时 word 是键，按键读取值。"),
            ], "第一回遇到这个词时，直接用下标查次数会怎样？", "7.3 1.2.4", "输入 Tea,tea! 时应有 tea:2。", ["I love China. I love Shanghai. I love DHU.", "Tea,tea!"])
    return fill("删除标点并统计词频", "输入英文句子，删去英文逗号、句号和感叹号，统一小写后统计词频。按原骨架，假设相邻单词间本来就有空格。", """
        sentence = input("请输入一句英文句子: ")
        for punctuation in [',', '.', '!']:
            sentence = ___(punctuation, '')
        words = ___
        word_count = {}
        for word in ___:
            word_count[word] = ___ + 1
        print("各个单词的个数:")
        for word in ___:
            print("{}:{}".format(word, word_count[word]))""", [
            ("sentence.replace", "这里要把对象名和方法名一起写上。样卷直接删标点，若输入 tea,tea 会变成 teatea。卷 3 改用空格替换，能保留两个单词。"),
            ("sentence.lower().split()|sentence.lower().rsplit()", "转小写后按空白分割。样卷另给 split(' ')，遇到连续空格会多出空字符串。"),
            ("words", "依次处理拆分出的单词。"), ("word_count.get(word, 0)", "缺失的键从 0 开始计数。"), ("word_count|word_count.keys()", "字典默认遍历键。"),
        ], "两个 for 的遍历对象不同，第一次要允许重复，第二次只打印每个键一次。", "7.3 1.2.4",
        "输入 Cup, cup! 时应输出 cup:2。", ["Cup, cup! Tea.", "I  am I."])


def squares(new):
    func = "calc" if new else "calculate_square_sum"
    question = fill("列表平方和", "读入以空格隔开的整数。调用函数计算所有整数的平方和，由主程序输出。", f"""
        def {func}(___):
            square{'_sum' if not new else ''} = sum(x ** 2 for x in numbers)
            {'___ square' if new else 'return ___'}

        if __name__ == "__main__":
            user_input = input("请输入一组整数（用空格分隔，按{' Enter ' if new else 'enter'}结束）: ")
            number_list = [___ for num in user_input.split()]
            result = ___
            print("列表的平方和是:", ___)""", [
            ("numbers|*numbers", "函数体遍历 numbers。可以直接接收一个列表，也可以用 *numbers 接收多个整数。第 ④ 空要和这里配套。"),
            ("return", "把结果交给主程序。") if new else ("square_sum", "把刚算出的平方和返回。"),
            ("int(num)", "split 后是字符串，要逐一转成整数。"),
            (f"{func}(number_list)|{func}(*number_list)", "形参填 numbers 时传入列表，填 *numbers 时用 *number_list 把列表展开。"),
            ("result", "输出保存的返回值。"),
        ], "先看函数体里遍历的对象，再看调用时列表的名字。", "7.4 4.2.4",
        "输入 1 8 5 7 12 4，输出的平方和为 299。", ["1 8 5 7 12 4", "-2 0 3"])
    question["pairs"] = [[0, 3, [
        ["numbers", f"{func}(number_list)"],
        ["*numbers", f"{func}(*number_list)"],
    ]]]
    return question


def odds(new):
    draws = [[28, 35, 13, 24, 18, 28, 33, 31, 17, 46, 40, 20, 10, 17, 22, 45, 19, 33, 49, 35], [10, 50]*10]
    ask = "生成 20 个位于 [10, 50] 的随机整数并存入列表，输出列表、全部奇数的和与整个列表的最大值。"
    if new:
        return fill("奇数之和与排序", ask, """
            import random
            nums = ___
            odd_sum = ___
            for i in range(20):
                nums.___(random.randint(10, 50))
            print("生成的列表:", nums)
            for n in nums:
                if ___ == 1:
                    odd_sum += n
            print("所有奇数之和:", odd_sum)
            sorted_nums = sorted(nums, reverse=True)
            print("列表中的最大值:", ___)""", [
                ("[]|list()", "保存每次结果，包括重复值。"), ("0", "全部为偶数时，奇数和也应为 0。"),
                ("append", "每轮添加一个数。"), ("n % 2|n & 1", "题面给了 == 1，只需填求余表达式。"),
                ("sorted_nums[0]|max(nums)|max(sorted_nums)", "降序后，最大值在开头。"),
            ], "题目给出了 == 1。看看排序时 reverse 的值。", "1.2.3 7.2", "全是偶数时，奇数和为 0。", draws)
    return fill("奇数之和与最大值", ask, """
        import random
        nums = []
        for i in range(20):
            nums.append(random.randint(___))
        print("生成的列表:", nums)
        odd_sum = ___
        max_val = nums[0]
        for n in nums:
            if ___:
                odd_sum += n
            if n > max_val:
                ___
        print("所有奇数之和:", odd_sum)
        print("列表中的最大值:", ___)""", [
            ("10, 50", "randint 包括两端。"), ("0", "没有奇数时和为 0。"), ("n % 2 == 1|n % 2 != 0|n % 2|n & 1", "奇数除以 2 的余数为 1。"),
            ("max_val = n", "有更大的数就把它记下来。"), ("max_val|max(nums)", "最大值对所有数计算。"),
        ], "判断最大值和判断奇偶是同级的两个 if。", "7.2 3.1", "最大值可以是偶数。", draws)


def lookup(new):
    name = "d" if new else "dictionary"
    last = "___(d)" if new else "___"
    return fill("英汉字典查询", "循环输入英文单词，输出对应释义。查不到就询问是否添加，输入 y 后录入中文释义。输入 q 退出查询，输出当前词条总数。", f"""
        {name} = {{
            'python': '蟒蛇',
            'coding': '编程',
            'university': '大学',
            'student': '学生'
        }}
        while True:
            word = ___("请输入要查询的英文单词(输入q退出):").strip()
            if word == 'q':
                ___
            if word in ___:
                print(f"{{word}} 的意思是:{{{name}[word]}}")
            else:
                print("字典中未找到该单词。")
                add_new = input("是否添加该单词?(y/n): ")
                if add_new == 'y':
                    meaning = input("请输入中文释义:")
                    ___ = meaning
                    print("添加成功!")
        print("当前词库数量:", {last})""", [
            ("input", "先读入一行，再去掉首尾空白。"),
            ("break", "输入 q 后结束循环，继续执行最后的统计。"),
            (f"{name}|{name}.keys()", "用 in 检查字典中是否有这个英文单词作键。"),
            (f"{name}[word]", "用输入的英文单词作键，保存刚读入的中文释义。"),
            ("len", "括号和字典名已给出，只需补函数名。") if new else
            ("len(dictionary)|len(dictionary.keys())|len(dictionary.values())|len(dictionary.items())", "每个键对应一条释义，直接求字典的长度。"),
        ], "先把“查到、没查到、退出”三条路分别走一遍。再看最后一空后面有没有括号。", "7.3 1.2.4 3.2.3",
        "依次输入 coding、apple、y、苹果、q，最后显示当前词库数量为 5。",
        ["coding\napple\ny\n苹果\nq", "pear\nn\n student \nq"])


def factorials(new):
    ask = "输入一组以空格隔开的非负整数，计算并输出各数的阶乘之和。规定 0! = 1。"
    if new:
        return fill("阶乘之和", ask, """
            def f1(n):
                res = 1
                for i in range(1, ___):
                    res = ___
                return res

            def f2(lst):
                total = 0
                for num in lst:
                    total += ___(num)
                return total

            user_input = input("请输入一组整数(空格分隔):")
            user_list = user_input.___()
            num_list = [int(x) for x in user_list]
            result = f2(___)
            print(f"阶乘之和为:{result}")""", [
                ("n + 1|1 + n", "最后一个因数是 n，而 range 取不到结束值。"),
                ("res * i|i * res", "等号左边已有 res。每次把之前的乘积再乘上 i。"),
                ("f1", "f1 对单个整数求阶乘，f2 负责累加。"),
                ("split|rsplit", "先按空白拆成字符串列表，下一行会逐项转换为整数。"),
                ("num_list", "user_list 中的元素还是字符串，要传转换后的整数列表。"),
            ], "先看 f2 的每轮循环拿到什么，再决定调用 f1 还是 f2。", "7.4 3.2.1 4.2.4",
            "输入 2 3 4，输出 阶乘之和为:32。", ["2 3 4", "0 1"])
    return fill("各元素的阶乘之和", ask + "样卷按列表举例，实际输入不带方括号和逗号。", """
        def factorial(n):
            res = 1
            for i in range(1, ___):
                ___
            return res

        def sum_factorials(lst):
            total = 0
            for num in lst:
                total += ___(num)
            return total

        if __name__ == "__main__":
            user_input = input("请输入一组整数(空格分隔):")
            num_list = [int(x) for x in user_input.___()]
            result = sum_factorials(___)
            print(f"阶乘之和为:{result}")""", [
            ("n + 1|1 + n", "range(1, n + 1) 才能乘到 n。"),
            ("res *= i|res = res * i|res = i * res", "这里要写一整行，别只计算乘积，忘了存回 res。"),
            ("factorial", "传给函数的是列表中的单个整数。"),
            ("split|rsplit", "括号已给出，只填方法名。默认按空白分隔。"),
            ("num_list", "把刚生成的整数列表传给求和函数。"),
        ], "用 0 验证阶乘的初值，用 3 验证 range 的终点。", "7.4 3.2.1 4.2.4",
        "输入 2 3，输出 阶乘之和为:8。", ["2 3", "0 1 4"])


def unique(new):
    ask = "从 [1, 20] 反复抽取整数，集齐 10 个不同的数后停止。输出集合，再将它转成列表，按降序排列，输出列表和长度。"
    draws = [[1, 1, 2, 3, 5, 6, 7, 7, 8, 14, 17, 18], [20, 1, 19, 2, 18, 3, 17, 4, 16, 5]]
    if new:
        return fill("集合去重与降序排列", ask, """
            import random
            nums_set = set()
            ___ len(nums_set) < 10:
                n = random.___(1, 20)
                nums_set.add(n)
            print("集合内容:", nums_set)
            nums_list = ___(nums_set)
            nums_list.sort(reverse=___)
            print("排序后的列表:{},列表长度:{}".format(
                nums_list, ___(nums_list)
            ))""", [
                ("while", "只要集合中还不到 10 个数，就再抽一次。"),
                ("randint", "两个端点 1 和 20 都要能抽到。"),
                ("list|sorted", "后面要对列表原地排序，先将集合变成列表。"),
                ("True|1", "reverse=True 表示从大到小排。"),
                ("len", "括号中已给出 nums_list，只需要函数名。"),
            ], "如果头两次都抽到了 1，还差几个不同的数？", "3.2.2 1.2.5 1.2.3",
            "集合的显示顺序可变，最终列表一定按降序排列，长度为 10。", draws)
    return fill("集齐不同的数", ask + "样卷题干写“生成 10 个”，这里按给定循环和注释的“集齐 10 个”作答。", """
        import random
        nums_set = set()
        ___ len(nums_set) < 10:
            n = random.___(1, 20)
            nums_set.___
        print("集合内容:", nums_set)
        nums_list = list(nums_set)
        nums_list.sort(key=None, reverse=___)
        print("排序后的列表:", nums_list)
        print("列表长度:", ___)""", [
            ("while", "每轮开始都要检查当前集合的大小。"),
            ("randint", "randint(1, 20) 能取到 20，randrange(1, 20) 取不到。"),
            ("add(n)|update([n])|update({n})", "点号之后还没有括号。add 加入一个元素，抽到重复值时长度不变。"),
            ("True|1", "按降序排列，重复值已在集合阶段处理。"),
            ("len(nums_list)|len(nums_set)", "列表由集合转来，元素个数相同。"),
        ], "第三空和第五空都要补上括号及参数，仔细看空的两侧。", "3.2.2 1.2.5 1.2.3",
        "若前 10 次只抽到 8 个不同的数，就要继续抽。", draws)


def characters(new):
    ask = "输入一行文字，分别统计数字字符和大写英文字母 A～Z 的个数。数字字符包括 0～9 和上标数字 ² 等。"
    demos = ["Hello World! 123. This is a Test #2024.", "ÉaA-Z ²0"]
    if new:
        return fill("数字与大写英文字母", ask, """
            text = ___("请输入句子内容: ")
            digit_count = 0
            upper_count = 0
            for char in ___:
                if char.isdigit():
                    digit_count += 1
                ___ char >= 'A' ___ char <= 'Z':
                    upper_count = ___
            print(f"数字个数: {digit_count}")
            print(f"大写字母个数: {upper_count}")""", [
                ("input", "读取整行，空格也保留。"),
                ("text", "直接遍历字符串，每次取一个字符。"),
                ("elif|if", "数字和大写英文字母不重叠，所以同级的两个 if 也可以。"),
                ("and", "取值必须同时不小于 A 且不大于 Z。试试用小写 a 检查条件。"),
                ("upper_count + 1|1 + upper_count", "前面是赋值号，每次把原来的计数加 1。"),
            ], "把小写字母 a 代进上下界条件，试试哪种连接方式能排除它。", "1.2.2 3.1 3.2.1",
            "输入 DHU 2024，数字有 4 个，大写英文字母有 3 个。", demos)
    return fill("字符分类计数", ask, """
        text = ___('请输入句子内容：')
        digit_count = 0
        upper_count = 0
        for char in ___:
            if ___:
                digit_count += 1
            ___ char >= 'A' and char <= 'Z':
                upper_count += ___
        print(f"数字个数: {digit_count}")
        print(f"大写字母个数: {upper_count}")""", [
            ("input", "输入一行，保留其中的空格。"),
            ("text", "依次取输入中的每一个字符。"),
            ("char.isdigit()|str.isdigit(char)", "样卷答案写 isdigit(char)，这里没有定义这个全局函数。isdigit 是字符串的方法，用 char.isdigit() 调用。试试 '²'.isdigit()，结果也是 True。"),
            ("elif|if", "两类互斥，也可用同级的 if。"),
            ("1", "这一行已有 +=，只补增量。"),
        ], "第三空要调用字符串的方法，别漏掉对象名和圆括号。", "1.2.2 3.1 3.2.1",
        "输入 DHU 2024，数字有 4 个，大写英文字母有 3 个。", demos)


def fibonacci(new):
    ask = "输入正整数 n，求斐波那契数列第 n 项。第一、二项均为 1，之后每项等于前两项之和。若 n 不大于 0，输出提示。"
    body = """
        a, b = 1, 1
        for i in range(3, n + 1):
            a, b = ___
        return b""" if new else """
        else:
            return ___ + fib(n - 2)"""
    step = (
        "b, a + b|b, b + a|(b, a + b)|(b, b + a)|[b, a + b]|[b, b + a]",
        "右边先用旧的 a 和 b 求值，再一起赋给左边。旧 b 成为新的 a，旧的两数之和成为新的 b。",
    ) if new else (
        "fib(n - 1)|fib(-1 + n)",
        "题面已经给了第 n - 2 项，另一项要递归求第 n - 1 项。",
    )
    return fill("斐波那契数列" + (" · 迭代" if new else " · 递归"), ask, f"""
    def fib(n):
        if n == 1 or n == 2:
            ___{body}

    def main():
        num = ___(input("请输入项数 n: "))
        if num <= 0:
            print("请输入正整数")
        else:
            result = ___
            print(f"第 {{num}} 项斐波那契数是: {{result}}")

    if __name__ == "__main__":
        ___""", [
            ("return 1", "第一、二项直接返回。只写 1 不会把值传回调用处。"), step,
            ("int", "输入读到的是字符串，比较和计算项数需要整数。"),
            ("fib(num)|fib(n=num)", "用 main 里读到的 num 作为实参。"),
            ("main()", "直接运行脚本时调用 main。只有函数名不会执行函数体。"),
        ], "先手算第 3 项。把当前函数的形参 n 和主程序里的变量 num 分开看。",
        "4.2.4 3.0.2" if new else "4.3 3.0.2", "输入 10，第 10 项是 55。",
        ["10", "1"] if new else ["6", "0"])


def year_password():
    question = fill("随机字母密码", "生成一个长度为 8 的随机字符串，每位从小写英文字母中等概率选取，可以重复。只模拟抽样，别拿它当真实密码。", """
        ___
        source = []
        for i in range(26):
            ___(chr(i + ord('a')))
        password = []
        for i in ___:
            index = ___
            password.append(___)
        passwordStr = "".join(password)
        print("生成的密码是：", passwordStr)""", [
            ("from random import randint|from random import *|import random", "从模块导入函数后可以直接调用。只导入模块时，第 ④ 空要写模块名前缀。"),
            ("source.append", "chr(i + ord('a')) 已经算出了一个小写字母，把它追加到字母表。"),
            ("range(8)|range(0, 8)|range(1, 9)", "循环变量不参与计算，只需保证循环 8 次。"),
            ("randint(0, 25)|randint(0, len(source) - 1)|random.randint(0, 25)|random.randint(0, len(source) - 1)", "26 个字母的下标从 0 到 25，randint 包含右端。调用方式要和第 ① 空一致。"),
            ("source[index]", "index 是位置，取出对应字母之后才能拼接。"),
        ], "试着让这次抽到的字母恰好是 z，它在列表里的下标是多少？", "2.3.2 1.2.3 3.2.1",
        "若抽到的下标依次为 0、25、0、25、1、2、3、4，结果为 azazbcde。", [[0, 25, 0, 25, 1, 2, 3, 4], [3, 7, 20, 3, 7, 20, 0, 2]])
    imports = question["blanks"][0][0]
    calls = question["blanks"][3][0]
    question["pairs"] = [[0, 3, [
        [statement, call] for statement in imports for call in calls
        if (statement == "import random") == call.startswith("random.")
    ]]]
    return question


def year_courses():
    return fill("选课信息录入", "每行输入学号和选课门数，以空格隔开。重复学号不覆盖，输入空行后显示全部记录。样卷用 eval 处理门数，互动版只用 int 读取整数。", """
        stuInfo = {}
        while ___:
            stuStr = input("请输入学生学号和选课门数（3401 12）：")
            if stuStr == '':
                ___
            item = ___
            if item[0] in stuInfo:
                print("此学生已输入")
            else:
                ___ = int(item[1])
        print("已录入的学生选修课程信息如下：")
        print(" 学号       门数")
        print("****************")
        for ID in ___:
            print("  {:<6} {:>4d}".format(ID, stuInfo[ID]))""", [
            ("True|1", "不知道要录入多少人，用循环内部的条件控制停止。"),
            ("break", "跳出录入循环，继续打印表格。"),
            ("stuStr.split()|stuStr.rsplit()", "按空白拆成两项。学号保留字符串类型，前导零就不会丢。"),
            ("stuInfo[item[0]]", "学号作为字典的键，门数作为对应的值。"),
            ("stuInfo|stuInfo.keys()", "最后一行用 ID 作下标，所以需要逐个取键。"),
        ], "同一个学号连输两次。第二次应该提示重复，不应该改掉原先的门数。", "7.3 1.2.4 3.2.3",
        "依次输入 3401 12、3401 13、007 2，最后再输一行空行。3401 仍为 12 门。", ["3401 12\n3401 13\n007 2\n\n", "\n\n"])


def year_convert():
    return fill("汇率计算器", "按程序给出的固定汇率，将整数人民币金额换算成指定外币，结果保留一位小数。第二行输入 usd、euro、yen 或 pound。", """
        def ___:
            rate = {'usd': 6.38, 'euro': 8.27, 'yen': 0.08, 'pound': 10.05}
            exchange = round(money / rate[fx], ___)
            ___
        def ___():
            rmb = int(input("请输入人民币金额："))
            money_type = input("请输入要换算的外币种类(usd, euro, yen, pound)：")
            name = {'usd': "美元", 'euro': "欧元", 'yen': "日元", 'pound': "英镑"}
            ___ = convert(rmb, money_type)
            print("{}人民币换算成{}是{}".format(rmb, name[money_type], coverted_money))
        main()""", [
            ("convert(money, fx)", "看调用处的 convert(rmb, money_type)，再看函数体中用到的两个形参名。"),
            ("1", "round 的第二个参数指定保留的小数位数。"),
            ("return exchange", "计算完成后把结果交给调用处。"),
            ("main", "最后一行执行 main()，本空之后已经给出括号。"),
            ("coverted_money", "沿用样卷下一行的拼写 coverted_money。即便这个英文单词拼错了，两处变量名仍须一致。"),
        ], "先从最后一行往前看。两个 def 后面的空，一个已有括号，另一个没有。", "7.4 4.2 4.2.4",
        "先输入 638，再输入 usd，换算结果是 100.0 美元。", ["638\nusd", "100\neuro"])


def originals():
    """各卷保留自己的设空与变量名，不凭主题相同合并题目。"""
    papers = choices()
    for old, new, topics in [
        ("A", "3", (stats, frequency, squares)),
        ("B", "4", (odds, lookup, factorials)),
        ("C", "5", (unique, characters, fibonacci)),
    ]:
        papers[old].extend(topic(False) for topic in topics)
        papers[new].extend(topic(True) for topic in topics)
    papers["Y"].extend([year_password(), year_courses(), year_convert()])
    return papers
