# Ch.8 综合编程

<!-- compact -->

编程题共两题，第一题 GUI，20 分；第二题文件读写，15 分。

## 8.1　食堂点餐系统

用 tkinter 编写一个点餐程序，每次只能选一种炒饭，所选配料适用于每一份炒饭。

1. 窗口标题为“食堂点餐”。用单选按钮选择蛋炒饭、牛肉炒饭或虾仁炒饭，单价分别为 8 元、12 元、15 元。默认选中蛋炒饭。
2. 用复选框选择加蛋、加肉和外送。加蛋每份加 2 元，加肉每份加 3 元，外送每单加 3 元。默认均不勾选。
3. 在输入框中输入份数，假设输入为正整数。点击“结算”，用标签显示应付金额。修改选项或份数后可以再次结算。

![① 两份蛋炒饭，加蛋并外送](../assets/meal1.png) ![② 取消外送，再次结算](../assets/meal2.png)

#### Step 1　创建窗口并定义回调函数框架

默写 Ch.6 的框架。事件处理函数先写一个 `pass`，这样即使还没想好怎么算钱，也可以先运行程序，检查窗口和控件。

```python
from tkinter import *

def pay():
    pass

root = Tk()
root.title("食堂点餐")
root.geometry("460x440")
# 在这里创建和布局控件
root.mainloop()
```

<!-- page -->

<!-- compact -->

#### Step 2　将单选按钮的 value 设为单价

Ch.6 用 1、2 表示中文和英文。这里若用 1、2、3 表示三种炒饭，结算时还得再写一遍分支，查出每种炒饭的单价。直接把单价赋给 `value` 即可。

```python
meal = IntVar(value=8)
Radiobutton(root, text="蛋炒饭", variable=meal, value=8).pack()
Radiobutton(root, text="牛肉炒饭", variable=meal, value=12).pack()
Radiobutton(root, text="虾仁炒饭", variable=meal, value=15).pack()
```

`IntVar(value=8)` 相当于创建变量后再调用 `meal.set(8)`。默认选中蛋炒饭，此时 `meal.get()` 就是 8。

#### Step 3　将复选框的 onvalue 设为附加费

```python
egg = IntVar()
meat = IntVar()
delivery = IntVar()
Checkbutton(root, text="加蛋", variable=egg, onvalue=2).pack()
Checkbutton(root, text="加肉", variable=meat, onvalue=3).pack()
Checkbutton(root, text="外送", variable=delivery, onvalue=3).pack()
```

勾选“加蛋”，`egg.get()` 为 2；取消勾选，恢复为默认的 `offvalue`，即 0。

#### Step 4　计算总价并更新标签

图①中，两份蛋炒饭都要加蛋，外送费只收一次。应付 (8 + 2) × 2 + 3 = 23 元。

```python
def pay():
    n = int(entry.get())
    price = meal.get() + egg.get() + meat.get()
    total = price * n + delivery.get()
    result.config(text=f"应付 {total} 元")
```

用上面的函数替换原来的 `pay`。份数和各选项的值都在点击按钮时读取。

| 操作                       | 每份单价 | 份数 | 外送费 | 应付 |
| -------------------------- | -------- | ---- | ------ | ---- |
| 图①                        | 10       | 2    | 3      | 23   |
| 图②                        | 10       | 2    | 0      | 20   |
| 再改为牛肉炒饭，份数改为 3 | 14       | 3    | 0      | 42   |

<!-- page -->

<!-- compact -->

#### Step 5　整合控件与回调函数

```python
from tkinter import *

def pay():
    n = int(entry.get())
    price = meal.get() + egg.get() + meat.get()
    total = price * n + delivery.get()
    result.config(text=f"应付 {total} 元")

root = Tk()
root.title("食堂点餐")
root.geometry("460x440")

meal = IntVar(value=8)
Radiobutton(root, text="蛋炒饭", variable=meal, value=8).pack()
Radiobutton(root, text="牛肉炒饭", variable=meal, value=12).pack()
Radiobutton(root, text="虾仁炒饭", variable=meal, value=15).pack()

egg = IntVar()
meat = IntVar()
delivery = IntVar()
Checkbutton(root, text="加蛋", variable=egg, onvalue=2).pack()
Checkbutton(root, text="加肉", variable=meat, onvalue=3).pack()
Checkbutton(root, text="外送", variable=delivery, onvalue=3).pack()

Label(root, text="份数").pack()
entry = Entry(root)
entry.pack()
Button(root, text="结算", command=pay).pack(pady=5)
result = Label(root, text="请选择餐品")
result.pack()
root.mainloop()
```

#### 变式　按份收取打包费

若题目改为“每份收取 3 元打包费”，把“外送”改为“打包”，变量 `delivery` 改名为 `packing`，相应的费用就要移到括号内：

```python
total = (price + packing.get()) * n
```

同样是两份蛋炒饭加蛋，勾选打包后应付 26 元。只买一份时，两种算法算出来都是 13 元，所以调试这类题时，份数最好填 2。

<!-- page -->

<!-- compact -->

## 8.2　营业额统计

文件 `orders.txt` 中存放了食堂一天的销售记录。每行依次为菜名、单价和份数，以英文逗号分隔，无表头。

```text
蛋炒饭,8,12
牛肉炒饭,12,8
虾仁炒饭,15,6
蛋炒饭,8,20
```

1. 逐行计算销售额，在屏幕上输出单笔销售额超过 100 元的菜名和销售额，中间用一个空格分隔。
2. 将当天的总营业额写入 `report.txt`，格式为“总营业额：442.00元”。金额均保留两位小数，两个文件均使用 UTF-8 编码。

#### Step 1　读取并拆分单行记录

将上面四行数据保存为 `orders.txt`，和程序放在同一目录下，在 IDLE 中按 F5 运行。

```python
with open("orders.txt", "r", encoding="utf-8") as src:
    for line in src:
        name, price, num = line.strip().split(",")
        print(name, price, num)
        break
```

输出 `蛋炒饭 8 12`。这里的 `8` 和 `12` 都是字符串，计算时分别用 `float` 和 `int` 转换。检查完记得删去用于调试的 `print` 和 `break`。

#### Step 2　确定累加与筛选语句的缩进层级

| 菜名     | 单笔销售额   | 是否输出 | 累计营业额 |
| -------- | ------------ | -------- | ---------- |
| 蛋炒饭   | 8 × 12 = 96  | 否       | 96         |
| 牛肉炒饭 | 12 × 8 = 96  | 否       | 192        |
| 虾仁炒饭 | 15 × 6 = 90  | 否       | 282        |
| 蛋炒饭   | 8 × 20 = 160 | 是       | 442        |

第一行和第四行都是蛋炒饭。题目要求按**单笔**筛选，两笔分开算。只有第四行需要打印，四行都要累加。

<!-- page -->

<!-- compact -->

#### Step 3　逐行统计并写入总营业额

```python
def main():
    total = 0
    with open("orders.txt", "r", encoding="utf-8") as src:
        for line in src:
            name, price, num = line.strip().split(",")
            money = float(price) * int(num)
            total += money
            if money > 100:
                print(f"{name} {money:.2f}")

    with open("report.txt", "w", encoding="utf-8") as dst:
        dst.write(f"总营业额：{total:.2f}元\n")

if __name__ == "__main__":
    main()
```

#### 屏幕输出

```text
蛋炒饭 160.00
```

#### report.txt

```text
总营业额：442.00元
```

若文件里写的是 `160.00`，先看看 `total += money` 是否缩进到了 `if` 里面。若把 `total = 0` 放进循环，每读一行就会清零，最后也只剩 160 元。

#### Step 4　用恰好 100 元的记录验证筛选条件

在 `orders.txt` 末尾另起一行，添加 `扬州炒饭,10,10`。这笔销售额恰好为 100 元，屏幕输出保持不变，文件中的总营业额变为 542.00 元。

#### 变式　将筛选结果逐行写入文件

如果题目要求“只统计超过 100 元的记录，按原顺序把这些记录写入文件”，就要把写文件的语句放到 `if` 里面。输出文件在循环前打开一次：

```python
with open("orders.txt", "r", encoding="utf-8") as src:
    with open("report.txt", "w", encoding="utf-8") as dst:
        for line in src:
            name, price, num = line.strip().split(",")
            money = float(price) * int(num)
            if money > 100:
                dst.write(f"{name} {money:.2f}\n")
```

<!-- page -->

<!-- compact -->

## 8.3　综合自测

请分别新建两个 Python 文件，独立完成以下两题。与 Ch.7 的三道自测题合计 80 分。

### 8.3.1　校园文印店收费系统（20 分）

```python
# Practice 8.1
```

某文印店提供黑白和彩色两种打印服务。请使用 tkinter 编写一个计费程序，要求如下。

1. 窗口标题为“校园文印店”。用单选按钮选择打印方式，默认选中黑白打印。
2. 设置一个输入框，用于输入打印页数。每次只打印一份材料，页数为正整数。
3. 设置三个复选框，分别表示加厚纸、装订、封面，初始均未选中。三项可任意组合。
4. 设置“计算”按钮和结果标签。点击按钮后，按下表计算费用，在标签上显示“应付 xx.xx 元”，保留两位小数。
5. 用户修改页数或选项后，点击“计算”，原标签应显示新的金额。

#### 价目表

| 项目     | 收费标准         |
| -------- | ---------------- |
| 黑白打印 | 每页 0.10 元     |
| 彩色打印 | 每页 0.80 元     |
| 加厚纸   | 每页另收 0.05 元 |
| 装订     | 每份另收 2.00 元 |
| 封面     | 每份另收 1.50 元 |

#### 运行示例

在同一个窗口中依次完成以下操作，每次操作后均点击“计算”。

| 操作                           | 标签内容      |
| ------------------------------ | ------------- |
| 输入 20 页，其余保持默认       | 应付 2.00 元  |
| 勾选加厚纸和装订               | 应付 5.00 元  |
| 改为彩色，勾选封面，保留前两项 | 应付 20.50 元 |
| 页数改为 10，取消装订          | 应付 10.00 元 |

<!-- page -->

<!-- compact -->

### 8.3.2　学生运动成绩统计（15 分）

```python
# Practice 8.2
```

文件 `sports.txt` 中存放了若干名学生的运动成绩，至少有一条记录。每行的格式为“学号,姓名,平时成绩:测试成绩”。逗号和冒号均为英文符号，两项成绩均为 0～100 的整数。

```text
001,王明,90:80
002,李华,100:75
003,王芳,60:85
004,陈晨,80:70
005,王宁,95:95
```

请编写程序，完成以下操作：

1. 读取文件，按平时成绩占 40%、测试成绩占 60% 计算每位学生的总评成绩。
2. 在屏幕上按原顺序输出姓王且总评成绩不低于 80 分的学生的学号、姓名和总评成绩，各项之间用一个空格分隔。保留学号开头的 0。
3. 计算全体学生的总评平均分，写入 `average.txt`，格式见下方示例。每次运行覆盖原文件。

两个文件均使用 UTF-8 编码。输出总评成绩时保留一位小数，输出平均分时保留两位小数。

#### 屏幕输出

```text
001 王明 84.0
005 王宁 95.0
```

#### average.txt

```text
平均分：82.60
```

