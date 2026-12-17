# 附录 A　答案与解析

<!-- dense -->

## A.1　厨师长练习

#### 变量的值

| 执行完毕的语句 | a | b | c |
| --- | --- | --- | --- |
| `a = [3, 1, 4]` | [3, 1, 4] | — | — |
| `b = a[0]` | [3, 1, 4] | 3 | — |
| `a.append(2)` | [3, 1, 4, 2] | 3 | — |
| `a[0] = 5` | [5, 1, 4, 2] | 3 | — |
| `c = a.pop()` | [5, 1, 4] | 3 | 2 |
| `a.sort()` | [1, 4, 5] | 3 | 2 |
| `b = b + c` | [1, 4, 5] | 5 | 2 |

执行 `b = a[0]` 时，`b` 指向整数 3。随后替换列表的第一个元素，`b` 仍指向 3。`pop()` 删除并返回末尾的 2，最后 `b` 的值为 3 + 2 = 5。

## A.2　输入输出与随机数

#### Practice 2.1　单价与总价

依次填 `float`、`.1f`。单价可以带小数，`float(input())` 能处理 `2.5` 和 `2` 两种输入。格式说明符 `.1f` 保留一位小数。

```python
price = float(input())
print(f"{price * 3:.1f}")
```

输入 `2.5` 输出 `7.5`，输入 `2` 输出 `6.0`。

#### Practice 2.2　随机下标

依次填 `random`、`rd`、`0`、`len(lst) - 1`。

```python
import random as rd
i = rd.randint(0, len(lst) - 1)
print(lst[i])
```

`rd` 是下文用到的模块别名。`randint` 两端都能取到，若列表只有一个元素，两个端点恰好都是 0。

<!-- page -->

<!-- dense -->
## A.3　控制流

#### Practice 3.1　分支结构

| score | 59 | 60 | 69 | 70 | 84 | 85 |
| --- | --- | --- | --- | --- | --- | --- |
| 输出 | 不及格 | 及格 | 及格 | 良好 | 良好 | 优秀 |

两个 `elif` 都改成 `if` 后，输入 60 会依次输出“及格”和“不及格”。第一个 `if` 成立，最后一个 `if` 的条件 `score >= 85` 为假，执行与它配对的 `else`。

#### Practice 3.2　抽取与去重

1. 填 `for _ in range(10)`。抽取 10 次后结束。重复的数只保留一份，集合中可能只有一个元素。
2. 填 `while len(nums) < 10`。集合中已有 10 个不同的数时结束。若前 10 次出现重复值，就要继续抽取。

#### Practice 3.3　列表推导式

`a` 为 `[4, 16]`，末尾的 `if` 筛选偶数。`b` 为 `[1, 4, 3, 16]`，每个元素都保留一个位置，偶数取平方，奇数保留原值。

## A.4　函数

#### Practice 4.1　打印与返回

依次输出 `25`、`26`。`show_square(5)` 打印 25，调用结束后返回 `None`，所以 `a` 为 `None`。`square(5)` 返回 25，所以 `b` 为 25。

改为 `print(a + 1)` 后，先输出 `25`，随后计算 `None + 1` 时引发 `TypeError`。

#### Practice 4.2　斐波那契数列

```python
def fib(n):
    if n <= 2:
        return 1
    return fib(n - 1) + fib(n - 2)
```

前两项直接返回 1，其余各项取前两项的和。前六项依次为 1、1、2、3、5、8，故 `print(fib(6))` 输出 `8`。

<!-- page -->

<!-- dense -->
## A.5　文件读写

#### Practice 5.1　文件末行

原程序输出：

```text
张三 85
李四 92
王五 7
```

前两行以换行符结尾，末行的最后一个字符却是 `'8'`。`line[:-1]` 每次都截去最后一个字符，因此末行只剩 `王五,7`。

换用 `line.strip()` 后，前两行结果不变，最后一行输出 `王五 78`。

#### Practice 5.2　追加成绩

依次填 `a`、`.1f`、`\n`。`a` 表示追加，`.1f` 使 90 显示为 90.0，`\n` 使下一条记录另起一行。

```python
score = 90
with open('result.txt', 'a', encoding='utf-8') as file:
    file.write(f"赵六:{score:.1f}\n")
```

改用 `'w'` 时，打开文件即清空原内容，最终只剩 `赵六:90.0` 和末尾的换行符。

## A.6　可视化 GUI

#### Practice 6.1　提前结束回调

在 `show` 函数开头补入以下代码：

```python
if entry.get() == "":
    label.config(text="请先输入姓名")
    return
```

`entry.get()` 读取当前输入，空字符串表示未填写姓名。执行 `return`，本次函数调用结束，标签保留“请先输入姓名”。

删去 `return` 后，程序继续执行。默认选中中文，姓名为空，未勾选祝福。最后一次 `label.config` 将提示覆盖为“你好，”。

<!-- page -->

<!-- dense -->
## A.7　程序填空

#### Practice 7.1　首次重复

依次填 `num in seen`、`len(seen) + 1`。抽到 4、1、4 时，列表仍为 `[4, 1]`，加上刚抽到的 4，一共抽了 3 次。

#### Practice 7.2　按行计数

填 `line == ""`（或 `not line`）和 `break`。找到第一个 `tea` 后跳出内层循环，继续读下一行。删去第二空所在行后，第一行计两次，第三行计一次，输出 `3`。

#### Practice 7.3　程序入口

依次填 `__name__ == "__main__"` 和 `perimeter(a, b)`。直接运行文件时执行入口判断内的代码。剪开后多出两条长为 5 的斜边，输出 `10.00`。

#### Practice 7.4　随机抽查

1. `randint`。下文直接使用函数名。
2. `20`。每天抽查一次，连续 20 天。
3. `number - 1`。窗口编号从 1 开始，列表下标从 0 开始。
4. `counts[i] == 0` 或 `not counts[i]`。找出抽查次数为零的窗口。
5. `i + 1`。将下标还原为窗口编号。

#### Practice 7.5　借阅记录

1. `break`。结束录入后还要处理查询。
2. `int(n)`。拆分得到的册数是字符串，转换后才能与已有册数相加。
3. `","`。按英文逗号拆分查询串。
4. `strip`。去掉两侧空格，题目已给出括号。
5. `books.get(code, 0)`。查不到编号时返回 0。

#### Practice 7.6　操场跑道

1. `lap(a, r)`。先求一圈的长度。
2. `length * n` 或 `n * length`。一圈的长度乘圈数得到总路程。
3. `return d / t`。返回平均速度。
4. `speed(d, t)`。传入总路程和总时间。
5. `main()`。在入口判断下调用主函数，括号也要填入。

<!-- page -->

<!-- dense -->
## A.8　综合编程

#### Practice 8.1　校园文印店（20 分）


各项统一用分计算。每页费用乘页数，装订和封面只加一次。输入 20 页并选择彩色、加厚、装订、封面，费用为 (80 + 5) × 20 + 200 + 150 = 2050 分。改为 10 页并取消装订，结果为 1000 分。

```python
# Practice 8.1
from tkinter import *

def calculate():
    n = int(entry.get())
    cost = (mode.get() + thick.get()) * n
    cost += bind_fee.get() + cover.get()
    result.config(text=f"应付 {cost / 100:.2f} 元")

root = Tk()
root.title("校园文印店")
mode = IntVar(value=10)
Radiobutton(root, text="黑白", variable=mode, value=10).pack()
Radiobutton(root, text="彩色", variable=mode, value=80).pack()
Label(root, text="打印页数").pack()
entry = Entry(root)
entry.pack()
thick = IntVar()
bind_fee = IntVar()
cover = IntVar()
Checkbutton(root, text="加厚纸", variable=thick, onvalue=5).pack()
Checkbutton(root, text="装订", variable=bind_fee, onvalue=200).pack()
Checkbutton(root, text="封面", variable=cover, onvalue=150).pack()
Button(root, text="计算", command=calculate).pack()
result = Label(root, text="请输入页数")
result.pack()
root.mainloop()
```


<!-- page -->

<!-- dense -->
#### Practice 8.2　学生运动成绩（15 分）

先按逗号拆成学号、姓名与成绩串，再按冒号拆成绩。学号保留字符串。五人总评依次为 84、85、75、74、95，总和 413，平均 82.60。只有 001、005 同时满足两个条件。第二组的 006 恰好 80 分，也应输出。

```python
# Practice 8.2
def main():
    total = 0
    count = 0
    with open("sports.txt", "r", encoding="utf-8") as src:
        for line in src:
            sid, name, scores = line.strip().split(",")
            a, b = map(int, scores.split(":"))
            grade = (4 * a + 6 * b) / 10
            total += grade
            count += 1
            if name.startswith("王") and grade >= 80:
                print(f"{sid} {name} {grade:.1f}")
    with open("average.txt", "w", encoding="utf-8") as dst:
        dst.write(f"平均分：{total / count:.2f}\n")

if __name__ == "__main__":
    main()
```


#### sports.txt

```text
001,王明,90:80
002,李华,100:75
003,王芳,60:85
004,陈晨,80:70
005,王宁,95:95
```

#### 屏幕输出

```text
001 王明 84.0
005 王宁 95.0
```

#### average.txt

```text
平均分：82.60
```
