# Ch.7 程序填空

<!-- compact -->

## 7.1　基本思路

程序填空共 3 题，每题 5 空，每空 3 分。总分 45 分，是分值最高的题型。

做题时不一定要按顺序填空，一时间没思路可以先往后看，优先填会做的空。

1. **看语法**。空后已有一对括号，通常只需填函数名或方法名。
2. **看类型**。从输入得到的是字符串，参与数值运算前往往要做类型转换。
3. **看上下文**。向上找变量的初值，向下看它参与了什么运算。
4. **模拟执行**。拿一组简单的数据代入，尤其留意第一次和最后一次循环。
5. **在 IDLE 中运行**。如果你能完成一题程序的全部空位，想要验证其正确性，或者不清楚某条代码运行的结果，你完全可以在 IDLE 中运行相应的代码并将其结果和你的预期进行对照。

#### 例题　求负数之和

输入若干个整数，以空格分隔，输出其中所有负数的和。例如输入 `4 -3 0 -2`，输出 `-5`。

```python
nums = input().split()
total = ______
for x in ______:
    n = ______(x)
    if ______:
        total += n
print(______)
```

先填第 ②、③ 空。遍历 `nums`，取出的 `x` 是字符串。例如输入的 `-3`，拆分后是 `'-3'`，用 `int(x)` 转回整数。

第 ④ 空填 `n < 0`。只有负数才参与累加。

再看 `total += n`，累加的是负数的值。第 ① 空将 `total` 初始化为 `0`，第 ⑤ 空输出 `total`。

| x      | n   | n < 0 | total |
| ------ | --- | ----- | ----- |
| `'4'`  | 4   | False | 0     |
| `'-3'` | -3  | True  | -3    |
| `'0'`  | 0   | False | -3    |
| `'-2'` | -2  | True  | -5    |

<!-- page -->

<!-- compact -->

## 7.2　随机数与统计

从 1～6 号中等概率抽取 8 次，每次抽完放回。依次输出号码列表、6 号出现的次数及所有号码的平均值（保留一位小数）。

```python
import ______
cards = []
total = 0
count = 0
for i in range(8):
    num = random.randint(1, ______)
    ______(num)
    total += num
    if ______:
        count += 1
print(cards)
print(count)
print(f"{______:.1f}")
```

#### 分析

① ②　由 `random.randint` 可知导入的是模块 `random`。`randint` 两端都能取到，右端填 `6`。

③　`cards` 是列表，每抽一次就将号码追加到末尾，填 `cards.append`。

④　`count` 只统计 6 号出现的次数，条件为 `num == 6`。

⑤　共抽 8 次，平均值为 `total / 8`，也可写成 `total / len(cards)`。

例如抽到 `[6, 2, 6, 1, 3, 4, 5, 1]`，6 号出现 2 次，平均值为 `3.5`。

#### 练习

若要求集齐 6 种号码，用列表 `seen` 记录已出现的号码，循环条件为 `len(seen) < 6`。重复抽到的号码也计入抽取次数，列表中只记录一次。

现在改为**首次抽到重复号码时停止**，输出该号码和总抽取次数。例如抽到 4、1、4，输出 `4 3`。

```python
# Practice 7.1
import random
seen = []
while True:
    num = random.randint(1, 6)
    if ______:
        print(num, ______)
        break
    seen.append(num)
```

<!-- page -->

<!-- compact -->

## 7.3　字符串与字典

输入一行英文单词，单词间用空格分隔，首尾可能带有英文逗号、句号、问号或感叹号。统计各单词出现的次数，忽略大小写。随后每行输入一个小写单词，输出其出现次数，查不到则输出 0。输入 `#` 结束查询。

```python
words = input().______()
freq = {}
for word in words:
    key = word.strip(".,?!").______()
    freq[key] = freq.get(key, ______) + 1

while True:
    key = input()
    if ______:
        break
    print(______)
```

#### 分析

① ②　以 `Tea, tea! Milk?` 为例，先用 `split` 拆成三个单词，再去掉首尾标点，用 `lower` 转为小写。前两个单词都得到 `'tea'`。这两空的括号题目已给出。

③　第一次遇到 `tea`，字典里还没有这个键，`get` 的默认值填 `0`。加 1 后写入字典，第二次再加 1。统计结果为 `{'tea': 2, 'milk': 1}`。

④ ⑤　退出条件为 `key == "#"`。查询时直接输出 `freq.get(key, 0)`。依次查询 `tea`、`coffee`、`milk`，分别输出 `2`、`0`、`1`。

#### 练习

改为统计含有单词 `tea` 的**行数**，同一行出现多次只计一次。单词的处理方式同上，输入空行结束。

```python
# Practice 7.2
count = 0
while True:
    line = input()
    if ______:
        break
    for word in line.split():
        if word.strip(".,?!").lower() == "tea":
            count += 1
            ______
print(count)
```

1. 补全程序。依次输入 `Tea, tea!`、`team milk`、`Milk? TEA.` 三行，再输入空行，应输出 `2`。
2. 删去第二空所在的那一行，输出是多少？

<!-- page -->

<!-- compact -->

## 7.4　函数与数学计算

一张长方形纸片的长和宽均为正整数。沿对角线剪开，得到两个相同的直角三角形。输入长和宽，以空格分隔，输出**其中一个三角形**的周长，保留两位小数。

```python
import math

def diagonal(a, b):
    s = a ** 2 + b ** 2
    return math.______(s)

def perimeter(x, y):
    d = diagonal(______)
    return ______

def ______():
    a, b = map(int, input().split())
    p = ______
    print(f"{p:.2f}")

if __name__ == "__main__":
    main()
```

#### 分析

先看最后两行。直接运行这个文件时，程序会调用 `main()`。第 ④ 空的括号已经给出，填函数名 `main`。

⑤　`p` 是三角形的周长，填 `perimeter(a, b)`。

② ③　两条直角边长为 `x` 和 `y`，将 `x, y` 传给 `diagonal` 求出斜边长 `d`，再返回 `x + y + d`。

①　`s` 是斜边长的平方，填 `sqrt` 开方。

输入 `3 4`，`diagonal(3, 4)` 返回 `5.0`，`perimeter(3, 4)` 返回 `12.0`，最后由 `main` 输出 `12.00`。

#### 练习

剪开后，两个三角形的周长之和比原长方形的周长多多少？保留 `diagonal` 和 `perimeter`，将主函数和入口判断改写如下。要求仅在直接运行文件时读入数据。输入 `3 4`，输出 `10.00`。

```python
# Practice 7.3
if ______:
    a, b = map(int, input().split())
    before = 2 * (a + b)
    after = 2 * ______
    print(f"{after - before:.2f}")
```

<!-- page -->

<!-- compact -->

## 7.5　综合自测

三题共 15 空，每空 3 分，满分 45 分。每题独立运行。

### 7.5.1　随机抽查

食堂有 5 个窗口，按顺序编号为 1～5。每天中午随机抽查其中一个窗口，连续抽查 20 天。各窗口被抽中的机会相同，同一窗口可以连续多天被抽中。

依次输出各窗口被抽查的次数，以及一次也没有被抽查过的窗口编号列表。列表中的编号按从小到大的顺序排列。

```python
# Practice 7.4
from random import ______

counts = [0] * 5
for day in range(______):
    number = randint(1, 5)
    counts[______] += 1

missing = []
for i in range(len(counts)):
    if ______:
        missing.append(______)

print(counts)
print(missing)
```

#### 一次可能的输出

```text
[4, 0, 7, 3, 6]
[2]
```

#### 另一次可能的输出

```text
[0, 8, 5, 7, 0]
[1, 5]
```

<!-- page -->

<!-- compact -->

### 7.5.2　借阅记录

依次输入若干条借阅记录，每行包含一本书的编号和本次借出的册数，中间用一个空格分隔。编号由英文字母和数字组成，字母大小写不作区分。册数为正整数。

输入 `END` 结束记录。随后输入一行待查询的图书编号，编号之间用英文逗号分隔，逗号两侧可能有空格。

按查询顺序，每行输出一个大写编号及其累计借出册数，两者之间用一个空格分隔。若查不到该编号，册数按 0 计。

```python
# Practice 7.5
books = {}
while True:
    line = input()
    if line == "END":
        ______
    code, n = line.split()
    code = code.upper()
    books[code] = books.get(code, 0) + ______

query = input()
for item in query.split(______):
    code = item.______().upper()
    print(code, ______)
```

#### 示例输入

```text
a01 3
B2 1
A01 5
END
b2, A01 , c3
```

#### 示例输出

```text
B2 1
A01 8
C3 0
```

<!-- page -->

<!-- compact -->

### 7.5.3　操场跑道

某操场的跑道由两段等长的直道和两段半圆形弯道组成。已知每段直道长为 `a` 米，弯道半径为 `r` 米。小明沿跑道跑了 `n` 圈，用时 `t` 秒。

输入一行四个正整数 `a r n t`，以空格分隔。依次输出总路程（米）和平均速度（米/秒），各占一行，均保留两位小数。圆周率取 3.14，中间结果保留原值。

函数 `lap` 返回一圈的长度，`distance` 返回总路程，`speed` 返回平均速度。

```python
# Practice 7.6
def lap(a, r):
    return 2 * a + 2 * 3.14 * r

def distance(a, r, n):
    length = ______
    return ______

def speed(d, t):
    ______

def main():
    a, r, n, t = map(int, input().split())
    d = distance(a, r, n)
    v = ______
    print(f"{d:.2f}")
    print(f"{v:.2f}")

if __name__ == "__main__":
    ______
```

#### 示例输入

```text
100 30 2 150
```

#### 示例输出

```text
776.80
5.18
```
