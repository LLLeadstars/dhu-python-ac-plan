"""小灶一至三的六道原创编程题和共用样例格式。"""

from questions import code, program


def case(label, data, out, report=None):
    result = dict(label=label, input=data, out=out)
    if report is not None:
        result["report"] = report
    return result


# 第一套原创练习
MEAL = program(
    "厨师长的小炒摊", "用 tkinter 做一个小炒摊结算窗口。每次下单只能选一种主食，所有份数都使用相同的配料。",
    [
        "单选炒饭或炒面，分别为每份 9 元、12 元。默认选炒饭。",
        "复选加蛋和打包，默认均不选。加蛋每份加 2 元，打包每单收 3 元。",
        "输入正整数份数，点击“结算”，标签显示“应付 xx 元”。修改选项再点一次，金额也要更新。",
    ],
    "先用一份算，再改成三份。哪笔钱在两次计算里都只收一回？",
    "8.1 6.2.5 6.2.3",
    [
        case("只点主食", "保留默认选项，输入 3，点击结算。", "应付 27 元"),
        case("加蛋并打包", "选炒面，加蛋并打包。输入 3，点击结算。", "应付 45 元"),
        case("再次结算", "仍选炒面和加蛋，取消打包，份数改成 2，再点结算。", "应付 28 元"),
    ],
    """
    from tkinter import *

    def pay():
        n = int(entry.get())
        price = meal.get() + egg.get()
        total = price * n + box.get()
        result.config(text=f"应付 {total} 元")

    root = Tk()
    root.title("厨师长的小炒摊")
    meal = IntVar(value=9)
    Radiobutton(root, text="炒饭", variable=meal, value=9).pack()
    Radiobutton(root, text="炒面", variable=meal, value=12).pack()
    egg = IntVar()
    box = IntVar()
    Checkbutton(root, text="加蛋", variable=egg, onvalue=2).pack()
    Checkbutton(root, text="打包", variable=box, onvalue=3).pack()
    Label(root, text="份数").pack()
    entry = Entry(root)
    entry.pack()
    Button(root, text="结算", command=pay).pack()
    result = Label(root, text="请输入份数")
    result.pack()
    root.mainloop()
    """,
    "三份炒面加蛋再打包，共 (12 + 2) × 3 + 3 = 45 元。若算出了 51 元，打包费也被乘了三次。取值和计算放在 pay 里，每次点击才会读到最新的选项。",
    filename="meal.py",
)

SALES = program(
    "小炒摊收摊了", "读取同目录的 sales.txt。第一行是表头，后面每行用英文逗号分隔菜名、单价和份数。两个文件都用 UTF-8 编码。",
    [
        "计算每条记录的销售额，按原顺序打印销售额超过 100 元的菜名和金额，中间一个空格。",
        "把所有记录的总销售额写入 total.txt，格式为“合计 xx.xx 元”，每次运行覆盖旧内容。",
        "屏幕和文件里的金额都保留两位小数。末行可能没有换行符。",
    ],
    "一笔刚好 100 元的订单，屏幕上要不要显示？总额里要不要加？",
    "8.2 5.2 5.3",
    [
        case("刚好 100 元", "菜名,单价,份数\n炒饭,9,8\n炒面,12,10\n汤面,10,10",
             "炒面 120.00", "合计 292.00 元\n"),
        case("都未超额", "菜名,单价,份数\n拌面,8.5,10\n炒饭,10,10\n", "", "合计 185.00 元\n"),
        case("同名菜品分开记", "菜名,单价,份数\n汤面,10,12\n汤面,10,2\n拌面,8.5,13",
             "汤面 120.00\n拌面 110.50", "合计 250.50 元\n"),
    ],
    r'''
    total = 0
    with open("sales.txt", encoding="utf-8") as src:
        src.readline()
        for line in src:
            name, price, n = line.strip().split(",")
            amount = float(price) * int(n)
            total += amount
            if amount > 100:
                print(f"{name} {amount:.2f}")

    with open("total.txt", "w", encoding="utf-8") as dst:
        dst.write(f"合计 {total:.2f} 元\n")
    ''',
    "所有记录都经过 total += amount。if 只决定是否显示这笔销售额。把第二组数据代进去，屏幕应当没有输出，但 total.txt 里仍有 185.00 元。",
    filename="sales.py", source="sales.txt", target="total.txt",
)


# 第二套原创练习
BIKE = program(
    "校园单车租用", "用 tkinter 设计租车窗口。租车时长按整小时输入，租金和押金合并为本次应收金额。",
    [
        "单选普通车或双人车。普通车押金 10 元，每小时 1.50 元。双人车押金 30 元，每小时 4.00 元。默认选普通车。",
        "可勾选头盔，每小时加收 0.50 元，默认不选。每次只租一辆车，押金只收一次。",
        "输入正整数小时数，点击“计算”。在标签里显示车型、时长和应收金额，保留两位小数。",
    ],
    "每种车对应两个数。试着把车型作为字典的键，把押金和时租作为一个元组保存。",
    "8.1 1.2.4 2.2.3",
    [
        case("一小时", "普通车，不租头盔，输入 1，点击计算。", "普通车 1 小时，应收 11.50 元"),
        case("含头盔", "双人车，勾选头盔，输入 3，点击计算。", "双人车 3 小时，应收 43.50 元"),
        case("更换车型", "保留头盔和 3 小时，改为普通车后再计算。", "普通车 3 小时，应收 16.00 元"),
    ],
    '''
    import tkinter as tk

    prices = {"普通车": (10, 1.5), "双人车": (30, 4)}

    def cost():
        name = bike.get()
        deposit, rate = prices[name]
        hours = int(entry.get())
        total = deposit + (rate + helmet.get()) * hours
        result.config(text=f"{name} {hours} 小时，应收 {total:.2f} 元")

    root = tk.Tk()
    root.title("校园单车租用")
    bike = tk.StringVar(value="普通车")
    for name in prices:
        tk.Radiobutton(root, text=name, variable=bike, value=name).pack()
    helmet = tk.DoubleVar(value=0)
    tk.Checkbutton(root, text="头盔", variable=helmet, onvalue=0.5).pack()
    tk.Label(root, text="小时数").pack()
    entry = tk.Entry(root)
    entry.pack()
    tk.Button(root, text="计算", command=cost).pack()
    result = tk.Label(root, text="")
    result.pack()
    root.mainloop()
    ''',
    "头盔按小时租，用 DoubleVar 保留 0.5 的小数部分。押金在乘法外。改选车型时要重新查价格表。",
    filename="bike.py",
)

CLUB = program(
    "社团体验日", "同目录的 clubs.txt 每行有一名学生的记录。学号和社团名列表用英文冒号分隔，社团之间用英文逗号分隔。文件用 UTF-8 编码，无表头。",
    [
        "同一行可能重复登记同一社团，只算一次。把参加至少两个不同社团的学号和数量按原顺序写入 active.txt，中间一个空格，每人一行。",
        "在屏幕上输出全体学生参加的不同社团总数。学号保留开头的 0。",
        "active.txt 用 UTF-8 编码，重复运行时要覆盖旧文件。若无人达到条件，应得到空文件。",
    ],
    "每个人的集合和全校的集合要分开。看看只参加了一个社团的人对总数有没有影响。",
    "1.2.5 5.3 8.2",
    [
        case("重复登记", "001:合唱,轮滑,合唱\n010:街舞\n099:轮滑,合唱,摄影",
             "社团总数 4", "001 2\n099 3\n"),
        case("无人达到条件", "005:轮滑,轮滑\n017:街舞\n", "社团总数 2", ""),
        case("刚好两个", "008:编程,戏剧\n012:编程,篮球\n", "社团总数 3", "008 2\n012 2\n"),
    ],
    r'''
    all_clubs = set()
    with open("clubs.txt", encoding="utf-8") as src:
        with open("active.txt", "w", encoding="utf-8") as dst:
            for line in src:
                sid, text = line.strip().split(":")
                clubs = set(text.split(","))
                all_clubs.update(clubs)
                if len(clubs) >= 2:
                    dst.write(f"{sid} {len(clubs)}\n")
    print("社团总数", len(all_clubs))
    ''',
    "每行用 set 去重后再看是否达到两个。update 在 if 外面，这样只出现一次的街舞也能算进总数。学号只用来输出，原样保留即可。",
    filename="clubs.py", source="clubs.txt", target="active.txt",
)


# 第三套原创练习
PARCEL = program(
    "快递站寄件", "请用 tkinter 编写寄件计费程序。首重为 1 千克，超出首重的部分每满 1 千克计一次续重，不满 1 千克也按 1 千克计。",
    [
        "单选市内或跨省。市内首重 8 元，续重每千克 2 元。跨省首重 12 元，续重每千克 5 元。默认市内。",
        "可勾选纸箱和加固，分别每单加 3 元和 2 元。两项默认均不选。",
        "输入以千克为单位的正数，最多一位小数。点击“报价”后用标签显示“运费 xx 元”。",
    ],
    "把 0.6、1、1.1 千克分别代入公式，续重的次数应该是 0、0、1。",
    "2.3.1 6.2.5 8.1",
    [
        case("未超首重", "市内，未选附加项，输入 0.6，点击报价。", "运费 8 元"),
        case("多出一点", "市内，未选附加项，输入 1.1，点击报价。", "运费 10 元"),
        case("整千克", "跨省，勾选纸箱和加固，输入 3，点击报价。", "运费 27 元"),
    ],
    '''
    import math
    from tkinter import *

    def quote():
        weight = float(entry.get())
        extra = math.ceil(weight) - 1
        if mode.get() == 1:
            fee = 8 + extra * 2
        else:
            fee = 12 + extra * 5
        fee += box.get() + wrap.get()
        result.config(text=f"运费 {fee} 元")

    root = Tk()
    root.title("快递站寄件")
    mode = IntVar(value=1)
    Radiobutton(root, text="市内", variable=mode, value=1).pack()
    Radiobutton(root, text="跨省", variable=mode, value=2).pack()
    box = IntVar()
    wrap = IntVar()
    Checkbutton(root, text="纸箱", variable=box, onvalue=3).pack()
    Checkbutton(root, text="加固", variable=wrap, onvalue=2).pack()
    Label(root, text="重量（千克）").pack()
    entry = Entry(root)
    entry.pack()
    Button(root, text="报价", command=quote).pack()
    result = Label(root, text="")
    result.pack()
    root.mainloop()
    ''',
    "正数重量向上取整再减 1，就是续重次数。3 千克对应 2 次续重，跨省再加纸箱和加固共 12 + 2 × 5 + 3 + 2 = 27 元。",
    filename="parcel.py",
)

SPEECH = program(
    "演讲赛成绩", "同目录的 speech.txt 第一行为表头，随后每行给出选手编号、内容分和表达分，用英文逗号分隔。至少有一名选手。两项成绩都是 0～100 的整数。",
    [
        "按内容分占 60%、表达分占 40% 计算总评。屏幕上按文件顺序输出总评不低于 85 分且表达分不低于 80 分的选手编号和总评，中间一个空格。总评保留一位小数。",
        "把全部选手的总评平均值写入 mean.txt，保留两位小数。保留编号开头的 0。",
        "输入和输出文件都用 UTF-8，输出文件每次覆盖。",
    ],
    "两个分数条件要一起成立。再问一次，求平均分时分母是谁的人数？",
    "8.3.2 3.1 5.3",
    [
        case("检查两个条件", "编号,内容分,表达分\n001,85,85\n007,100,75\n008,90,82\n010,75,98",
             "001 85.0\n008 86.8", "平均分 86.50\n"),
        case("恰好 80 分", "编号,内容分,表达分\n050,89,80\n015,70,70", "050 85.4", "平均分 77.70\n"),
        case("只有一人", "编号,内容分,表达分\n009,84,84\n", "", "平均分 84.00\n"),
    ],
    r'''
    total = 0
    count = 0
    with open("speech.txt", encoding="utf-8") as src:
        src.readline()
        for line in src:
            sid, a, b = line.strip().split(",")
            content = int(a)
            delivery = int(b)
            grade = (6 * content + 4 * delivery) / 10
            total += grade
            count += 1
            if grade >= 85 and delivery >= 80:
                print(f"{sid} {grade:.1f}")

    with open("mean.txt", "w", encoding="utf-8") as dst:
        dst.write(f"平均分 {total / count:.2f}\n")
    ''',
    "007 的总评有 90 分，表达分只有 75 分，不能显示。四位选手都参加了比赛，所以这个 90 分仍要计入全体平均值。",
    filename="speech.py", source="speech.txt", target="mean.txt",
)


ORIGINAL_PROGRAMS = {
    "P": [MEAL, SALES],
    "Q": [BIKE, CLUB],
    "R": [PARCEL, SPEECH],
}
