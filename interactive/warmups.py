"""讲义中部分小节的选做练习。键是讲义节号，与原书 Practice 的编号分开。"""
from textwrap import dedent


def _pick(title, prompt, options, correct, why, code="", *, stdin="", files=None):
    # 单选题只附可直接运行的实验。答案和操作建议放在提交后才显示的 why 里。
    demo = dedent(code).strip()
    return dict(title=title, prompt=prompt, options=options, correct=correct, why=why,
                code=demo, solution=demo, stdin=stdin, files=files or {})


def warmups():
    """只在讲义已经解释相应写法后提供练习。选项从 0 编号。"""
    return {
        "1.2.1": _pick(
            "最后一盒装不满",
            "17 个小笼包，每盒装 6 个。先算装满的盒数，再算剩下的个数。两行依次输出什么？",
            ["3 和 1", "5 和 2", "2 和 3", "2 和 5"], 3,
            "17 = 6 × 2 + 5。这里用 // 取整商，用 % 取余数。把 17 改成 18，再看第二行。",
            """
            n = 17
            print(n // 6)
            print(n % 6)
            """),
        "1.2.2": _pick(
            "大写去哪了？",
            "已经调用过 upper，最后打印出的片段是什么？",
            ["PA", "pa", "PAP", "pap"], 1,
            "upper() 返回一个新字符串，原来的 s 仍是 pap。切片 [0:2] 取下标 0、1 两个位置。"
            "试把第二行改成 s = s.upper()。",
            """
            s = "pap"
            s.upper()
            print(s[0:2])
            """),
        "1.2.3": _pick(
            "两样配菜一起装",
            "一次 append 加入了一个装有两样配菜的列表。最外层列表现在有几项？",
            ["2", "1", "3", "4"], 0,
            "最外层是 ['饭', ['蛋', '肉']]。append 把整个配菜列表当作一项。把 append 换成 extend，看看长度怎样变化。",
            """
            tray = ["饭"]
            tray.append(["蛋", "肉"])
            print(len(tray))
            """),
        "1.2.4": _pick(
            "查了就会记账吗？",
            "字典里只有红茶的销量。查询绿茶以后，两行依次输出什么？",
            ["0 和 2", "None 和 1", "第一行报错", "0 和 1"], 3,
            "绿茶这个键不存在，get 返回给定的默认值 0。查询不会新增键，所以字典里仍只有一条记录。",
            """
            sales = {"红茶": 2}
            print(sales.get("绿茶", 0))
            print(len(sales))
            """),
        "2.1": _pick(
            "下一张取餐号",
            "标准输入已填好 09。留意两处加号和 print 的分隔符，整行输出是什么？",
            ["091/10", "10/10", "091 10", "091/091"], 0,
            "input() 读到字符串 '09'，拼上 '1' 得到 '091'。int('09') 得到整数 9，再加 1 得到 10。sep 指定用斜杠分隔。",
            """
            ticket = input()
            print(ticket + "1", int(ticket) + 1, sep="/")
            """, stdin="09"),
        "2.3.1": _pick(
            "负数往哪边取整？",
            "把 -1.2 放在数轴上。ceil 和 floor 的结果按顺序是哪两个数？",
            ["-2 -1", "-1 -1", "-1 -2", "-2 -2"], 2,
            "ceil 朝数值更大的方向取整，得到 -1。floor 朝数值更小的方向取整，得到 -2。把负号删掉再对比。",
            """
            import math
            print(math.ceil(-1.2), math.floor(-1.2))
            """),
        "5.1": _pick(
            "一个字也没写",
            "实验室已放入写有两行菜名的 pap_demo.txt。只打开它再关闭，没有调用 write。运行后的文件里还剩什么？",
            ["文件还在，但内容为空", "仍有原来的两行", "文件被删除了", "多了一个空行"], 0,
            "用 w 打开已有文件时，原内容就被清空了。查看运行结果中的 pap_demo.txt 可以核对。这里只用练习文件做实验。",
            """
            file = open("pap_demo.txt", "w", encoding="utf-8")
            file.close()
            """, files={"pap_demo.txt": "阳春面\n小馄饨\n"}),
        "7.1": _pick(
            "空后已经有括号",
            "从输入中拆出第一个数 x。接下来想写 n = ______(x)，把它转换成整数。只看横线，应该填什么？",
            ["int", "int(x)", "int()", "str"], 0,
            "代码可用来确认 x 是字符串。题面已经给出 (x)，只填函数名 int。试着在末尾加上 n = int(x) 和 print(n + 1) 两行。",
            """
            parts = input().split()
            x = parts[0]
            print(type(x))
            """, stdin="4 7"),
        "8.1": _pick(
            "配送费收几次？",
            "豆浆每杯 4 元，加料每杯 1 元，配送每单 2 元。保留 3 杯，勾选加料和配送，点“结算”。再只取消配送并重新结算。两次应付多少元？",
            ["21 和 15", "15 和 13", "17 和 15", "17 和 17"], 2,
            "每杯加料 1 元，3 杯共 (4 + 1) × 3 = 15 元。配送费每单 2 元，只加一次，取消后正好少 2 元。",
            """
            from tkinter import *

            def pay():
                n = int(cups.get())
                total = (4 + extra.get()) * n + delivery.get()
                result.config(text=f"应付 {total} 元")

            root = Tk()
            root.title("豆浆铺")
            Label(root, text="杯数").pack()
            cups = Entry(root)
            cups.insert(0, "3")
            cups.pack()
            extra = IntVar()
            delivery = IntVar()
            Checkbutton(root, text="加料（每杯 1 元）", variable=extra).pack()
            Checkbutton(root, text="配送（每单 2 元）", variable=delivery, onvalue=2).pack()
            Button(root, text="结算", command=pay).pack()
            result = Label(root, text="请选择服务")
            result.pack()
            root.mainloop()
            """),
        "8.2": _pick(
            "恰好 100 元的那一笔",
            "三笔销售额依次为豆浆 100 元、米糕 102 元、粥 8 元。屏幕会列出哪些商品？sum.txt 里的合计是多少？",
            ["豆浆和米糕，202.00", "只有米糕，210.00", "只有米糕，102.00", "豆浆和米糕，210.00"], 1,
            "只有米糕超过 100 元。total 的更新在 if 外面，三笔都要算进合计。把 > 改成 >= 再运行，比较屏幕和文件各有什么变化。",
            r"""
            total = 0
            with open("sales.txt", encoding="utf-8") as src:
                for line in src:
                    name, price, count = line.strip().split(",")
                    amount = float(price) * int(count)
                    total += amount
                    if amount > 100:
                        print(name)
            with open("sum.txt", "w", encoding="utf-8") as dst:
                dst.write(f"{total:.2f}\n")
            """, files={"sales.txt": "豆浆,4,25\n米糕,3,34\n粥,2,4\n"}),
    }
