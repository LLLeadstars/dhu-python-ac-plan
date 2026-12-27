"""独立编程题。每个参考程序只依赖 Python 标准库和题面给出的文本文件。"""

from questions import code, program
from original_programs import ORIGINAL_PROGRAMS, case


# 旧 A 卷与 2024 A 场
LIBRARY = program(
    "图书借阅收费", "用 tkinter 按会员类型和借阅本数计算费用。",
    [
        "用单选按钮选择会员类型。非会员免会员费，每本 5 元。白银会员费 20 元，每本 2 元。黄金会员费 30 元，每本 1 元。铂金会员费 50 元，每本 0.5 元。",
        "输入借阅本数。借阅费用等于会员费加上借阅本数与每本单价的乘积。",
        "点击“计算”，标签显示会员类型、借阅本数及借阅费用。",
    ],
    "白银会员借 50 本时，20 元会员费应该收几次？",
    "8.1 1.2.4",
    [
        case("样卷示例", "选择白银会员，输入 50，点击计算。", "会员类型：白银会员，借阅本数：50 本，借阅费用：120.00 元"),
        case("含小数的单价", "切换成铂金会员，输入 3，再计算。", "会员类型：铂金会员，借阅本数：3 本，借阅费用：51.50 元"),
        case("无会员费", "选择非会员，输入 2，点击计算。", "会员类型：非会员，借阅本数：2 本，借阅费用：10.00 元"),
    ],
    '''
    import tkinter as tk

    fees = {"非会员": (0, 5), "白银会员": (20, 2),
            "黄金会员": (30, 1), "铂金会员": (50, 0.5)}

    def calculate():
        name = member.get()
        base, price = fees[name]
        n = int(entry.get())
        cost = base + n * price
        msg = f"会员类型：{name}，借阅本数：{n} 本，借阅费用：{cost:.2f} 元"
        result.config(text=msg)

    root = tk.Tk()
    root.title("图书借阅收费")
    member = tk.StringVar(value="非会员")
    for name in fees:
        tk.Radiobutton(root, text=name, variable=member, value=name).pack()
    tk.Label(root, text="请输入借阅本数").pack()
    entry = tk.Entry(root)
    entry.pack()
    tk.Button(root, text="计算", command=calculate).pack()
    result = tk.Label(root, text="")
    result.pack()
    root.mainloop()
    ''',
    "把会员类型和两项费用放在同一个字典里。单选按钮只负责传递名称，再用名称查到固定费用与每本单价。铂金会员的单价带小数。",
    filename="exam2_1.py",
)

RIDE = program(
    "网约车计费", "用 tkinter 按车型和行驶里程计算费用。",
    [
        "用单选按钮选择车型。Young 起步价 11 元，每公里 2.0 元。Comfortable 起步价 14 元，每公里 2.2 元。Luxurious 起步价 20 元，每公里 3.0 元。",
        "输入行驶公里数。打车费用等于起步价加上行驶公里数与每公里单价的乘积。",
        "点击“计算”，标签显示车型、行驶距离及打车费用。",
    ],
    "试试 2.5 公里。取整会把实际里程截掉。",
    "6.2.5 8.1 2.2.3",
    [
        case("小数里程", "选 Comfortable，输入 2.5，点击计算。", "Comfortable 2.5 公里，费用 19.50 元"),
        case("同里程换车型", "改选 Luxurious，仍用 2.5 公里，再次计算。", "Luxurious 2.5 公里，费用 27.50 元"),
        case("普通车型", "选 Young，输入 4，点击计算。", "Young 4 公里，费用 19.00 元"),
    ],
    '''
    from tkinter import *

    fees = {"Young": (11, 2.0), "Comfortable": (14, 2.2),
            "Luxurious": (20, 3.0)}

    def calculate():
        name = mode.get()
        base, rate = fees[name]
        km = float(entry.get())
        cost = base + km * rate
        result.config(text=f"{name} {km:g} 公里，费用 {cost:.2f} 元")

    root = Tk()
    root.title("网约车计费")
    mode = StringVar(value="Young")
    for name in fees:
        Radiobutton(root, text=name, variable=mode, value=name).pack()
    Label(root, text="行驶公里数").pack()
    entry = Entry(root)
    entry.pack()
    Button(root, text="计算", command=calculate).pack()
    result = Label(root, text="")
    result.pack()
    root.mainloop()
    ''',
    "按题目给出的公式，每一公里都计入里程费。两次输入相同里程，切换车型后应同时更新起步价和每公里单价。",
    filename="exam2_1.py",
)

PEOPLE = program(
    "筛选姓名与成绩", "逐行读取姓名、年龄和成绩，完成筛选并求全体平均成绩。",
    [
        "样卷未附具体素材。这里补拟无表头的测试文件，用英文逗号分隔三列。",
        "依次输出得分低于 60 且姓名以大写 L 开头者的姓名、年龄和成绩。",
        "输出所有人的平均成绩。练习中按示例保留两位小数。",
    ],
    "先拿一位姓氏符合条件且成绩恰好 60 分的同学检验筛选，再看平均分是否包含他。",
    "8.3.2 3.1 5.2",
    [
        case("补拟数据", "Lee,18,59\nLin,19,60\nAnna,20,45\nLiu,18,84",
             "Lee,18,59\n平均成绩 62.00"),
        case("大小写与末行", "li,20,50\nLei,19,45\nLou,18,53",
             "Lei,19,45\nLou,18,53\n平均成绩 49.33"),
        case("无需筛选输出", "Lin,18,60\nMay,18,55\n", "平均成绩 57.50"),
    ],
    '''
    total = 0
    count = 0
    with open("record.txt", encoding="utf-8") as src:
        for line in src:
            name, age, score = line.strip().split(",")
            mark = float(score)
            total += mark
            count += 1
            if mark < 60 and name.startswith("L"):
                print(name, age, score, sep=",")
    print(f"平均成绩 {total / count:.2f}")
    ''',
    "成绩先转为数值再比较。用 startswith 匹配大写 L，年龄在这里仅用于显示。算平均值时，分子和分母都要包含全部记录。",
    filename="exam2_2.py", source="record.txt",
)


# 旧 B 卷和模拟卷 4
def tickets(old):
    file = "exam_final_1.py" if old else "tickets.py"
    action = "计算" if old else "计算费用"
    extras = "复选快速通道和保险，每张票分别加收 40 元、5 元。两项可以同时选择。" if old else "快速通道为可选的复选项，选中后每张票加收 40 元。"
    script = code(r'''
        import tkinter as tk

        prices = {"成人票": 100, "学生票": 50, "儿童票": 30}

        def calculate():
            try:
                count = int(entry.get())
                if count <= 0:
                    raise ValueError
            except ValueError:
                result.config(text="请输入正整数张数")
                return
            name = ticket.get()
            extra = 40 * vip.get()
            total = (prices[name] + extra) * count
            msg = f"类型：{name}\n数量：{count}张\n总费用：{total}元"
            result.config(text=msg)

        root = tk.Tk()
        root.title("游乐园门票计费")
        ticket = tk.StringVar(value="成人票")
        for name in prices:
            tk.Radiobutton(root, text=name, variable=ticket, value=name).pack()
        vip = tk.BooleanVar()
        tk.Checkbutton(root, text="快速通道", variable=vip).pack()
        tk.Label(root, text="购票数量").pack()
        entry = tk.Entry(root)
        entry.pack()
        tk.Button(root, text="计算费用", command=calculate).pack()
        result = tk.Label(root, text="")
        result.pack()
        root.mainloop()
    ''')
    if old:
        script = script.replace("vip.get()", "vip.get() + 5 * insurance.get()").replace(
            'tk.Label(root, text="购票数量")',
            'insurance = tk.BooleanVar()\n'
            'tk.Checkbutton(root, text="保险", variable=insurance).pack()\n'
            'tk.Label(root, text="购票数量")'
        ).replace('text="计算费用"', 'text="计算"')
    cases = [
        case("快速通道", "选成人票，输入 3，只勾选快速通道后计算。", "类型：成人票\n数量：3张\n总费用：420元"),
        case("取消服务", "保留成人票和 3 张，取消所有服务后重算。", "类型：成人票\n数量：3张\n总费用：300元"),
    ]
    if old:
        cases.append(case("两项服务", "选学生票，输入 2，同时勾选快速通道和保险后计算。", "类型：学生票\n数量：2张\n总费用：190元"))
    else:
        cases.append(case("儿童票", "选儿童票，输入 2，勾选快速通道后计算。", "类型：儿童票\n数量：2张\n总费用：140元"))
    return program(
        "游乐园门票计费", "用 tkinter 编写购票窗口，按票型、附加服务和购票张数计费。",
        [
            "单选一种门票，成人票 100 元、学生票 50 元、儿童票 30 元。",
            extras,
            f"输入购票数量，点击“{action}”，在标签中显示票型、张数和总费用。",
        ],
        "比较一张和三张票。快速通道要收几次费用？",
        "6.2.5 8.1 6.2.3", cases, script,
        "先把选中的服务费加到单价里，再乘购票张数。把计算放在回调中，取消服务后再次点击仍能正确更新。"
        + ("这一卷多了保险选项，需要另设一个变量。" if old else "这份卷只要求快速通道。"),
        filename=file,
    )


FRUIT_DATA = "水果名称,销售数量,单价\n苹果,500,8.5\n芒果,300,10\n香蕉,1000,4\n火龙果,200,7\n草莓,800,20"
FRUIT_OLD_OUT = """--- 销售额超过300元的水果 ---
水果: 苹果, 销售额: 4250.00元
水果: 芒果, 销售额: 3000.00元
水果: 香蕉, 销售额: 4000.00元
水果: 火龙果, 销售额: 1400.00元
水果: 草莓, 销售额: 16000.00元
------------------------------
所有水果总销售额: 28650.00元"""

FRUIT_OLD = program(
    "水果销售额", "读取 fruit_sales.txt 的销售记录。",
    [
        "按样卷文件截图，首行是表头，后面每行依次为水果名称、销售数量和单价，以英文逗号分隔。",
        "计算每种水果的销售额，按原顺序打印销售额超过 300 元的水果名称和金额。",
        "打印所有水果的总销售额。按样例格式显示金额，保留两位小数。",
    ],
    "样卷示例中每种水果的销售额都超过 300 元。如果只拿这组数验证，累计语句放错位置也能过。换一组数据看看。",
    "8.2 5.2",
    [
        case("样卷示例", FRUIT_DATA, FRUIT_OLD_OUT),
        case("恰好 300 元", "水果名称,销售数量,单价\n苹果,30,10\n香蕉,20,8\n葡萄,40,8.5",
             "--- 销售额超过300元的水果 ---\n水果: 葡萄, 销售额: 340.00元\n------------------------------\n所有水果总销售额: 800.00元"),
    ],
    '''
    total = 0
    print("--- 销售额超过300元的水果 ---")
    with open("fruit_sales.txt", encoding="utf-8") as src:
        src.readline()
        for line in src:
            name, qty, price = line.strip().split(",")
            amount = int(qty) * float(price)
            total += amount
            if amount > 300:
                print(f"水果: {name}, 销售额: {amount:.2f}元")
    print("-" * 30)
    print(f"所有水果总销售额: {total:.2f}元")
    ''',
    "先读掉表头，再逐行拆分。测试数据中的 300 元正好碰到门槛，不打印，但要算进总额。",
    filename="exam_final_2.py", source="fruit_sales.txt",
)

FRUIT_NEW = program(
    "水果销售额", "读取 fruit.txt，计算每种水果的销售额和全店总销售额。",
    [
        "第一行是表头。每行数据为水果名称、销售数量和单价，用英文逗号分隔。",
        "打印销售额超过 4000 元的水果名称和金额，再打印所有水果的总销售额。",
        "所有金额都保留两位小数，输出格式见样例。",
    ],
    "算一下香蕉的销售额，看看它和门槛是什么关系。",
    "8.2 5.2 2.2.3",
    [
        case("样卷示例", FRUIT_DATA, "苹果，销售额：4250.00元\n草莓，销售额：16000.00元\n所有水果总销售额：28650.00元"),
        case("销售额全在门槛内", "水果名称,销售数量,单价\n西瓜,800,5\n樱桃,35,12.5\n", "所有水果总销售额：4437.50元"),
        case("超过一角", "水果名称,销售数量,单价\n梨,1,4000.1", "梨，销售额：4000.10元\n所有水果总销售额：4000.10元"),
    ],
    '''
    total = 0
    with open("fruit.txt", encoding="utf-8") as src:
        src.readline()
        for line in src:
            name, count, price = line.strip().split(",")
            amount = int(count) * float(price)
            total += amount
            if amount > 4000:
                print(f"{name}，销售额：{amount:.2f}元")
    print(f"所有水果总销售额：{total:.2f}元")
    ''',
    "香蕉的销售额恰好 4000 元，不应单独打印。若总额只剩下 20250 元，检查 total += amount 是否也缩进了 if 内。",
    filename="sales.py", source="fruit.txt",
)


# 旧 C 卷和模拟卷 5
def hotel(old):
    file = "exam_c_1.py" if old else "hotel.py"
    return program(
        "酒店客房预订", "用 tkinter 设计客房预订费用计算窗口。",
        [
            "用单选按钮选择房型。标准间每晚 280 元，豪华大床房每晚 450 元，行政套房每晚 880 元。",
            "用复选框选择服务。含双早每晚加收 60 元，加床每晚加收 150 元。两项可同时选择。",
            "输入入住天数，点击“计算报价”，标签显示房型、入住天数和应付总金额。每晚的房费和所选服务费之和乘以入住天数，就是总金额。",
        ],
        "先算一晚，再乘晚数。试试同时勾选两个服务，然后只取消其中一个。",
        "6.2.5 6.2.3 8.1",
        [
            case("双早", "选择标准间和含双早，住 2 晚，点击计算报价。", "房型：标准间\n入住天数：2晚\n应付总金额：680元"),
            case("两项服务", "豪华大床房住 3 晚，同时勾选含双早和加床后报价。", "房型：豪华大床房\n入住天数：3晚\n应付总金额：1980元"),
            case("只留加床", "改选行政套房，取消双早，保留加床，改成 1 晚后再点报价。", "房型：行政套房\n入住天数：1晚\n应付总金额：1030元"),
        ],
        r'''
        import tkinter as tk

        prices = {"标准间": 280, "豪华大床房": 450, "行政套房": 880}

        def calculate():
            try:
                days = int(entry.get())
                if days <= 0:
                    raise ValueError
            except ValueError:
                result.config(text="请输入正整数入住天数")
                return
            name = room.get()
            extra = breakfast.get() + bed.get()
            total = (prices[name] + extra) * days
            msg = f"房型：{name}\n入住天数：{days}晚\n应付总金额：{total}元"
            result.config(text=msg)

        root = tk.Tk()
        root.title("酒店客房预订")
        room = tk.StringVar(value="标准间")
        for name in prices:
            tk.Radiobutton(root, text=name, variable=room, value=name).pack()
        breakfast = tk.IntVar()
        bed = tk.IntVar()
        tk.Checkbutton(root, text="含双早", variable=breakfast, onvalue=60).pack()
        tk.Checkbutton(root, text="加床", variable=bed, onvalue=150).pack()
        tk.Label(root, text="入住天数").pack()
        entry = tk.Entry(root)
        entry.pack()
        tk.Button(root, text="计算报价", command=calculate).pack()
        result = tk.Label(root, text="")
        result.pack()
        root.mainloop()
        ''',
        "三个单选按钮共用 room。两项服务分别用 IntVar，勾选后直接取到对应金额。全部收费都按晚计算。",
        filename=file,
    )


SCORES = """姓名,平时成绩,期末成绩
张晓华,80,90
肖萍,95,99
王娜拉,60,79
张佳,90,86
刘晓虎,85,90
刘智,94,99
张灵灵,95,99
杨柳,95,99
赵嘉,95,99"""

REPORT = """张晓华: 86.0
肖萍: 97.4
王娜拉: 71.4
张佳: 87.6
刘晓虎: 88.0
刘智: 97.0
张灵灵: 97.4
杨柳: 97.4
赵嘉: 97.4
"""


def grades(old):
    file = "exam_c_2.py" if old else "grades.py"
    prompt = "处理完成，共处理了 X 名学生数据。"
    suffix = "\n结果已保存至: final_report.txt" if old else ""
    if old:
        prompt += "样卷截图另起一行显示保存文件名，这行提示可以省略。"
    script = code(r'''
        count = 0
        with open("scores_raw.txt", encoding="utf-8") as src:
            src.readline()
            with open("final_report.txt", "w", encoding="utf-8") as dst:
                for line in src:
                    name, regular, final = line.strip().split(",")
                    grade = float(regular) * 0.4 + float(final) * 0.6
                    dst.write(f"{name}: {grade:.1f}\n")
                    count += 1
        print(f"处理完成，共处理了 {count} 名学生数据。")
    ''')
    if old:
        script += '\nprint("结果已保存至: final_report.txt")'
    return program(
        "计算学生总评成绩", "根据 scores_raw.txt 中的平时成绩和期末成绩计算总评。",
        [
            "第一行为表头，数据行依次为姓名、平时成绩和期末成绩，用英文逗号分隔。",
            "总评按平时成绩占 40%、期末成绩占 60% 计算。按原顺序写入 final_report.txt，每行格式为“姓名: 总评成绩”，保留一位小数。",
            "在终端输出实际处理的人数。" + prompt,
        ],
        "先确认第一行能不能当作成绩。用只有一名学生的文件测试，人数应该是 1。",
        "5.2 5.3 8.3.2",
        [
            case("样卷示例", SCORES, "处理完成，共处理了 9 名学生数据。" + suffix, REPORT),
            case("只有一人", "姓名,平时成绩,期末成绩\n王佳,100,60", "处理完成，共处理了 1 名学生数据。" + suffix, "王佳: 76.0\n"),
            case("两项交换", "姓名,平时成绩,期末成绩\n李方,60,100\n陈乐,100,60\n", "处理完成，共处理了 2 名学生数据。" + suffix, "李方: 84.0\n陈乐: 76.0\n"),
        ],
        script,
        "表头先单独读掉。两项成绩都从字符串转成数字，权重分别对应 0.4 和 0.6。在循环外用 w 模式打开输出文件，每写完一条才给人数加 1。",
        filename=file, source="scores_raw.txt", target="final_report.txt",
        optionalSaveNotice=old,
    )


# 模拟卷 3 与旧 A 卷的两种“以上”口径
MENU = code('''
    menu = [
        ("红烧肉盖饭", 15), ("番茄炒蛋盖饭", 12),
        ("宫保鸡丁盖饭", 14), ("鱼香肉丝盖饭", 14),
        ("麻婆豆腐盖饭", 11), ("青椒土豆丝盖饭", 10),
        ("糖醋排骨盖饭", 16), ("回锅肉盖饭", 15),
        ("可乐鸡翅盖饭", 13), ("清蒸鲈鱼盖饭", 18),
    ]
''')

ORDER = program(
    "点餐系统", "使用 tkinter 和给定的菜单列表设计点餐窗口。菜单的每一项都是一对菜名和单价。",
    [
        "点击“显示菜单”后显示序号、菜名和价格。菜单从 1 开始编号。",
        "输入 1～10 的菜单序号，每点击一次“点菜”，就在界面上记录一份菜品。允许重复点同一道菜。",
        "点击“下单”，显示已点菜品的总金额。",
    ],
    "第一次点的菜，第二次点击时还在吗？把存放已点菜品的列表放到回调函数外面。",
    "1.2.3 6.2.3 8.1",
    [
        case("样卷示例", "新开窗口，显示菜单，输入 3 点菜，再输入 5 点菜，最后下单。", "下单成功！金额为：25元"),
        case("重复点菜", "新开窗口，先点两次 1 号菜，再点一次 10 号菜，最后下单。", "下单成功！金额为：48元"),
        case("边界编号", "新开窗口，输入 10 并点菜，然后下单。", "下单成功！金额为：18元"),
    ],
    "import tkinter as tk\n\n" + MENU + "\n" + code(r'''
    ordered = []

    def show_menu():
        lines = []
        for i, (name, price) in enumerate(menu, start=1):
            lines.append(f"{i}. {name}  {price}元")
        menu_label.config(text="\n".join(lines))

    def add_order():
        try:
            i = int(entry.get()) - 1
            if not 0 <= i < len(menu):
                raise ValueError
        except ValueError:
            status.config(text="请输入 1 到 10 之间的整数")
            return
        name, price = menu[i]
        ordered.append((name, price))
        order_list.insert(tk.END, name)
        order_list.see(tk.END)
        entry.delete(0, tk.END)
        status.config(text="")

    def submit():
        if not ordered:
            status.config(text="请先点菜")
            return
        total = sum(price for name, price in ordered)
        status.config(text=f"下单成功！金额为：{total}元")

    root = tk.Tk()
    root.title("点餐")
    tk.Button(root, text="显示菜单", command=show_menu).pack()
    menu_label = tk.Label(root, text="今日菜单", justify="left")
    menu_label.pack()
    tk.Label(root, text="请输入菜单序号（1～10）").pack()
    entry = tk.Entry(root)
    entry.pack()
    tk.Button(root, text="点菜", command=add_order).pack()
    tk.Label(root, text="已点菜").pack()
    order_list = tk.Listbox(root, height=4)
    order_list.pack()
    tk.Button(root, text="下单", command=submit).pack()
    status = tk.Label(root, text="")
    status.pack()
    root.mainloop()
    '''),
    "列表下标从 0 开始，点菜用序号减 1。Listbox 每次追加一行，ordered 保存每一份菜品和价格。下单时只对已点菜品求和，多次点击下单也不会重复加钱。",
    filename="order.py", given=MENU,
)


SKILLS = """乔峰:降龙十八掌,打狗棒法,龙爪手,擒龙功
段誉:凌波微步,北冥神功,一阳指,六脉神剑
虚竹:小无相功,天山折梅手,天山六阳掌,生死符,降龙十八掌
段正淳:段家剑法,一阳指,五罗轻烟掌
鸠摩智:火焰刀,小无相功,易筋经
游坦之:冰蚕毒掌"""


def skills(old):
    file = "exam2_2.py" if old else "skills.py"
    threshold = ("样卷写“三种以上”，参考答案按严格超过 3 种筛选。本练习沿用这一条件，恰好 3 种的人不打印。"
                 if old else "打印会三种以上（含三种）武功的人物姓名和武功数量。")
    script = code('''
        all_skills = set()
        with open("record.txt", encoding="utf-8") as src:
            for line in src:
                name, text = line.strip().split(":", 1)
                skills = set(text.split(","))
                if len(skills) >= 3:
                    print(f"{name}，武功数量：{len(skills)}")
                all_skills.update(skills)
        print(f"武功总数：{len(all_skills)}")
    ''')
    if old:
        script = code(r'''
            all_skills = set()
            print("会三种以上武功的武侠人物:")
            with open("record.txt", encoding="utf-8") as src:
                for line in src:
                    name, text = line.strip().split(":", 1)
                    skills = set(text.split(","))
                    if len(skills) > 3:
                        print(f"姓名: {name}, 武功数量: {len(skills)}")
                    all_skills.update(skills)
            print(f"\n武功总数: {len(all_skills)}")
        ''')
        heading = "会三种以上武功的武侠人物:\n"
        expected = [
            heading + "姓名: 乔峰, 武功数量: 4\n姓名: 段誉, 武功数量: 4\n姓名: 虚竹, 武功数量: 5\n\n武功总数: 17",
            heading + "\n武功总数: 4",
            heading + "\n武功总数: 2",
        ]
    else:
        expected = [
            "乔峰，武功数量：4\n段誉，武功数量：4\n虚竹，武功数量：5\n段正淳，武功数量：3\n鸠摩智，武功数量：3\n武功总数：17",
            "小甲，武功数量：3\n武功总数：4",
            "武功总数：2",
        ]
    return program(
        "人物与武功统计", "逐行读取 record.txt，统计每个人会的武功种数以及所有人会的不同武功总数。",
        [
            "每行格式为“姓名:武功,武功,武功”。姓名和武功清单用英文冒号分隔，各项武功用英文逗号分隔。没有表头。",
            threshold,
            "按文件顺序逐行输出符合条件的人物及其武功数量。最后另起一行输出全体人物会的不同武功总数。",
        ],
        "用两个集合。一个只管当前这个人，另一个从读第一行开始就一直留着。",
        "1.2.5 5.2 8.2",
        [
            case("样卷素材", SKILLS, expected[0]),
            case("刚好三种", "小甲:轻功,剑法,掌法\n小乙:刀法,轻功\n", expected[1]),
            case("无人达到条件", "小甲:剑法\n小乙:剑法,刀法", expected[2]),
        ],
        script,
        "先按冒号拆一层，再用逗号拆第二层。update 合并所有人的武功，包括没有单独打印的人。"
        + ("在模拟卷 3 中题意写明含三种，条件要改成 >= 3。" if old else "段正淳、鸠摩智都会三种，正好能检验 >= 3 的等号。"),
        filename=file, source="record.txt",
    )


PROGRAMS = {
    **ORIGINAL_PROGRAMS,
    "A": [LIBRARY, skills(True)],
    "B": [tickets(True), FRUIT_OLD],
    "C": [hotel(True), grades(True)],
    "Y": [RIDE, PEOPLE],
    "3": [ORDER, skills(False)],
    "4": [tickets(False), FRUIT_NEW],
    "5": [hotel(False), grades(False)],
}

# 网页用文件名访问虚拟目录。只在样卷明确指定位置时列为考试要求。
for key in "ABCY345":
    window, file_task = PROGRAMS[key]
    if key in "ABCY":
        for task in (window, file_task):
            task["examScript"] = "C:\\KS\\" + task["filename"]
    file_task["examSource"] = "C:\\素材\\" + file_task["source"]
    if key == "C":
        file_task["examTarget"] = "C:\\KS\\" + file_task["target"]
    elif key == "5":
        # 题面只给文件名。解析给出素材目录，不能把它写成硬性要求。
        file_task["exampleTarget"] = "C:\\素材\\" + file_task["target"]
