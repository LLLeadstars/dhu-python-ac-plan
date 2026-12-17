# Ch.3 程序结构

<!-- compact -->

## 3.0　顺序结构与 main 函数

### 3.0.1　顺序结构

代码从上到下逐行执行，这是最简单的控制流。

```python
a = 10
b = a + 5
print(b)   # 15
```

### 3.0.2　程序入口与 main 函数

当你直接运行一个 `.py` 文件时，Python 解释器会将 `__name__` 变量设为 `"__main__"`；如果该文件被作为模块导入，则 `__name__` 为模块名。

执行到 `def` 时，Python 定义函数。调用函数时，才会执行其中的语句。`main` 是我们习惯给主函数起的名字。

在程序填空题中，通常会有一题函数相关题目，需要我们理解多函数程序结构。

> **●　多函数程序结构 · 程序填空题**
>
> 以下三段程序分别保存为三个文件。直接运行时，三者的输出完全相同。
>
> **方式一**　按顺序执行到最后一行，调用 `main()`。
>
> ```python
> def PAP():
>     print('Programming Ace Pig')
>
> def main():
>     PAP()
>     print('Pig always pass.')
>
> main()
> ```
>
> **方式二**　先判断程序入口，再调用 `main()`。
>
> ```python
> def PAP():
>     print('Programming Ace Pig')
>
> def main():
>     PAP()
>     print('Pig always pass.')
>
> if __name__ == "__main__":
>     main()
> ```

<!-- page -->

<!-- compact -->

> **●　多函数程序结构 · 续**
>
> **方式三**　将方式二中 `main` 的函数体直接写在入口判断内。
>
> ```python
> def PAP():
>     print('Programming Ace Pig')
>
> if __name__ == "__main__":
>     PAP()
>     print('Pig always pass.')
> ```

## 3.1　分支结构

> **△　分支结构（条件语句）· 低频选择题**
>
> 分支结构的执行顺序、条件表达式、表达式值（真假）的判断。

### 3.1.1　if-elif-else 多分支

`if-elif-else` 结构中，`elif` 和 `else` 均可省略。条件语句可以嵌套使用。

```python
score = 85
if score < 60:
    print("不及格")
elif score < 70:
    print("及格")
elif score < 85:
    print("良好")
else:
    print("优秀")
```

值得注意的是，以上四个语句块中**有且仅有一个**会被执行。若省去 `else`，则可能一个都不执行。

### 3.1.2　条件表达式（三元运算符）

条件表达式提供了一种用一行代码实现 `if-else` 逻辑的方式：`值1 if 条件 else 值2`。

```pycon
>>> age = 18
>>> status = "成年" if age >= 18 else "未成年"
>>> status
    '成年'
```

<!-- page -->

<!-- compact -->

### 3.1.3　逻辑运算符 and、or、not

`and`：两边都为真才真。`or`：一边为真即为真。`not`：取反。

数值 0、空字符串、空列表、空字典以及 `None` 等在条件判断中均为假。

```pycon
>>> bool(''), bool('0')     # 字符串 '0' 中有一个字符
    (False, True)
>>> '' or '匿名'
    '匿名'
>>> 'Alice' or '匿名'
    'Alice'
```

`a or b` 在 `a` 为真时返回 `a`，否则返回 `b`。`a and b` 恰好相反，`a` 为假时返回 `a`，否则返回 `b`。已经能确定返回 `a` 时，便跳过 `b` 的计算。

### 3.1.4　比较运算符

| 运算符 | 含义                   |
| ------ | ---------------------- |
| `>`    | 大于                   |
| `<`    | 小于                   |
| `>=`   | 大于等于               |
| `<=`   | 小于等于               |
| `==`   | 等于（注意是两个等号） |
| `!=`   | 不等于                 |

#### 练习

1. 将 `score` 分别设为 59、60、69、70、84、85，写出每次运行的结果。
2. 若把两个 `elif` 都改成 `if`，当 `score` 为 60 时会输出几行？

```python
# Practice 3.1
score = 60
if score >= 60 and score < 70:
    print("及格")
elif score >= 70 and score < 85:
    print("良好")
elif score >= 85:
    print("优秀")
else:
    print("不及格")
```

<!-- page -->

<!-- compact -->

## 3.2　循环结构

> **△　循环结构（循环语句）· 低频选择题**
>
> `for` 逐个取出可迭代对象中的元素，`while` 则在每轮循环前判断条件是否成立。

### 3.2.1　for 循环——遍历可迭代对象

语法：`for 变量 in 可迭代对象:`

什么是**可迭代**？厨房里有很多可以“一个一个取出来”的东西。洗好的青菜可以一根一根从篮子里拿出来，调料架上的瓶子可以从左到右一瓶一瓶拿下来。

你不需要知道里面具体有多少个，也不需要一次性全部端出来，只需要每次问“下一个是什么”，就能依次拿到全部内容。

常见的可迭代对象有字符串、列表、元组、字典、`range` 对象和文件对象等。用 `for` 循环逐个取出其中的元素，这个过程就叫**迭代**。

```pycon
# 遍历字符串
>>> for ch in "hello":
...     print(ch, end=' ')
    h e l l o

# 遍历列表
>>> for item in [1, 2, 3]:
...     print(item, end=' ')
    1 2 3

# 遍历字典
>>> d = {"a": 1, "b": 2}
>>> for k in d:                  # 默认遍历键
...     print(k, end=' ')
    a b
>>> for v in d.values():
...     print(v, end=' ')
    1 2
>>> for k, v in d.items():
...     print(k, v, end=' ')
    a 1 b 2
```

`range(start, stop, step)` 中，起点默认为 0，步长默认为 1，取不到终点 `stop`。

```pycon
>>> for i in range(5):
...     print(i, end=',')
    0,1,2,3,4,
>>> for i in range(1, 10, 2):
...     print(i, end=',')
    1,3,5,7,9,
```

<!-- page -->

<!-- compact -->

### 3.2.2　while 循环——条件循环

语法：`while 条件:`

当条件成立时，运行后续语句块。常用于事先难以确定循环次数的场景。

```python
n = 10
while n > 0:
    print(n)
    n -= 1
```

从 1～10 中随机抽取 3 次，和随机抽取直到集齐 3 个不同的数，需要抽取的次数相同吗？

```python
import random as rd
nums = set()
while len(nums) < 3:
    x = rd.randint(1, 10)
    nums.add(x)
```

假设依次抽到 2、2、5、8。每次判断条件时，先看**上一轮结束后**集合中有几个元素。

| 判断时的 nums | len(nums) < 3 | 抽到的 x | 更新后    |
| ------------- | ------------- | -------- | --------- |
| `set()`       | True          | 2        | {2}       |
| {2}           | True          | 2        | {2}       |
| {2}           | True          | 5        | {2, 5}    |
| {2, 5}        | True          | 8        | {2, 5, 8} |
| {2, 5, 8}     | False         | —        | —         |

#### 练习

将下列程序分别补成两种形式：

1. 抽取 10 次。
2. 集齐 10 个不同的数。

```python
# Practice 3.2
import random as rd
nums = set()
____________:
    nums.add(rd.randint(1, 10))
```

<!-- page -->

<!-- dense -->

### 3.2.3　循环控制：break 和 continue

`break` 立即退出所在的最内层循环；`continue` 跳过本轮剩余语句，进入下一轮。

```python
for i in [3, 5, 8, 10]:
    if i % 2 == 1:
        continue             # 跳过 3、5
    print(f"找到偶数 {i}")   # 找到偶数 8
    break                    # 退出循环，10 也就没有机会了
```

### 3.2.4　循环嵌套

一个循环内包含另一个循环。以下乘法表中，第 `i` 行有 `i` 个式子。

```python
for i in range(1, 10):
    for j in range(1, i + 1):
        print(f"{j}*{i}={i*j}", end=" ")
    print()                 # 内层循环结束，换行
```

## 3.3　列表推导式

从列表 `lst` 中选出所有偶数，将它们的平方存入一个新列表，用循环可以这样实现：

```python
lst = [1, 2, 3, 4]
ans = []
for x in lst:
    if x % 2 == 0:
        ans.append(x ** 2)
```

而使用列表推导式，可以有如下实现：

```pycon
    # [新值 for x in 可迭代对象 if 条件]，其中 if 条件可省略
>>> [x ** 2 for x in lst if x % 2 == 0]
    [4, 16]
>>> [x ** 2 for x in lst]           # 省去筛选条件
    [1, 4, 9, 16]
>>> sum(x ** 2 for x in lst)        # 逐项求平方后累加
    30
```

传给 `sum` 的生成器表达式逐项产生平方值供其累加。Ch.2 计算方差时也用到了这种写法。

#### 练习

试写出 `a`、`b` 的值。

```python
# Practice 3.3
lst = [1, 2, 3, 4]
a = [x ** 2 for x in lst if x % 2 == 0]
b = [x ** 2 if x % 2 == 0 else x for x in lst]
```
