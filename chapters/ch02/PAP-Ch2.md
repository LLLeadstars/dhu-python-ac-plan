# Ch.2 输入输出与常用库

<!-- dense -->

## 2.1　输入输出

### 2.1.1　输入

`input([提示字符串])`，读取一行输入，返回值为 `str` 类型。

如果想输入数字，记得转换类型——使用 `int()`、`float()` 等函数。

```pycon
>>> x = input() # 假设你输入了 12 并回车
>>> x
    '12'
```

### 2.1.2　输出

`print(值1, 值2, ..., sep=' ', end='\n')`，其中 `sep` 指定分隔符，`end` 指定末尾输出的内容。

```pycon
>>> print(2026, 6, 1), print(2026, 12, 25)
    2026 6 1
    2026 12 25
    (None, None) # 此处是两个 print 的返回值，不是 print 输出的内容
>>> print(2026, 6, 1, sep='/', end='。'), print(2026, 12, 25, sep='/')
    2026/6/1。2026/12/25
    (None, None)
```

## 2.2　字符串格式化

### 2.2.1　使用字符串方法 .format()

将待格式化的内容用 `{}` 替代，并在调用方法时**依次**传入参与格式化的对象。也可以在 `{}` 中加入数字来指定格式化顺序，序号从 0 开始。

```pycon
>>> name, age = "Alice", 20
>>> "{} is {} years old".format(name, age)
    'Alice is 20 years old'
>>> "{1} is {0} years old".format(age, name)
    'Alice is 20 years old'
```

### 2.2.2　使用 f-string

在字符串前添加一个字符 `f`，并直接在 `{}` 内填上要格式化的变量。

```pycon
>>> f"{name} is {age} years old"
    'Alice is 20 years old'
```

<!-- page -->

<!-- dense -->

### 2.2.3　格式控制

格式控制标记：`{序号或变量:填充 对齐 宽度.精度 类型}`

```pycon
>>> s = "Python"
>>> x = '1'
>>> "{0:*^20}, {1}".format(s, x)   # 宽度 20，居中，* 填充
    '*******Python*******, 1'
>>> f"{3.141459:.2f}"              # 小数点后保留两位
    '3.14'
```

#### 练习

输入单价，购买 3 份，输出总价，保留一位小数。例如输入 `2.5`，输出 `7.5`；输入 `2`，输出 `6.0`。

```python
# Practice 2.1
price = ______(input())
print(f"{price * 3:______}")
```

## 2.3　Python 库

厨房里，洗菜、切菜、炒菜等每个环节都有固定的操作步骤（类似函数、方法）。如果把这些常用步骤整理成一本**标准作业手册**，其他厨师就能直接参考使用。在 Python 中，这种“手册”就是**库**（Library）。

我们可以通过以下三种方式导入库，但是需要**注意导入方式和调用方式相对应**。

> **●　库函数导入与调用的对应 · 程序填空题**
>
> 方式一：导入整个库，调用时使用 `<库名>.<函数名>()`。
>
> ```pycon
> >>> import math
> >>> print(math.sqrt(9))
>     3.0
> ```
>
> 方式二：从库中导入指定函数，调用时使用 `<函数名>()`。
>
> ```pycon
> >>> from random import randint, choice
> >>> print(randint(1, 10))  # 直接写函数名，以下为某次结果
>     1
> ```
>
> 也可以使用 `from random import *` 导入该模块公开的全部名称。
>
> 方式三：导入库并起别名（常用），调用时使用 `<库别名>.<函数名>()`。
>
> ```pycon
> >>> import random as rd
> >>> print(rd.randint(1, 3))  # 以下为某次结果
>     3
> ```

<!-- page -->

<!-- dense -->

### 2.3.1　数学库 math

使用前需要先导入：`import math` 或 `from math import *`

| 常量或函数                     | 描述                                             |
| ------------------------------ | ------------------------------------------------ |
| `pi`                           | 圆周率 π                                         |
| `e`                            | 自然对数的底数 e                                 |
| `sqrt(x)`                      | 返回 x 的平方根                                  |
| `pow(x, y)`                    | 返回 x 的 y 次方，如 `math.pow(2, 3)` 返回 `8.0` |
| `fabs(x)`                      | 返回 x 的绝对值（浮点数）                        |
| `ceil(x)`                      | 向上取整                                         |
| `floor(x)`                     | 向下取整                                         |
| `sin(x)` / `cos(x)` / `tan(x)` | 三角函数，x 为弧度                               |
| `log(x[, base])`               | 对数函数，省略 base 时为自然对数                 |

```pycon
>>> import math
>>> math.pi, math.sqrt(25), math.ceil(4.2)
    (3.141592653589793, 5.0, 5)
```

> **考试常见用法：计算标准差时需用 `math.sqrt`**
>
> ```python
> import math
> data = [2, 4, 6]
> avg = sum(data) / len(data)  # 平均值
> # 各数据与平均值之差的平方，再求平均，即为方差
> var = sum((x - avg)**2 for x in data) / len(data)
> std_dev = math.sqrt(var)     # 方差开平方，得到标准差
> ```

### 2.3.2　随机库 random

| 函数             | 描述                                              |
| ---------------- | ------------------------------------------------- |
| `random()`       | 返回 [0.0, 1.0) 内的随机浮点数                    |
| `randint(a, b)`  | 返回 [a, b] 内的随机整数，**两端都可以取到**      |
| `choice(seq)`    | 从非空序列中随机选一个元素                        |
| `shuffle(lst)`   | 就地打乱列表，返回 `None`                         |
| `sample(seq, k)` | 不放回地抽取 k 个位置，返回由对应元素组成的新列表 |

<!-- page -->

<!-- compact -->

```pycon
    # 本地运行结果可能和演示不同，毕竟这是随机数
>>> import random as rd
>>> rd.random(), rd.randint(1, 10)
    (0.6394267984578837, 1)
>>> lst = [1, 2, 3, 4]
>>> rd.choice(lst)
    3
>>> rd.shuffle(lst)
>>> lst
    [4, 3, 1, 2]
>>> rd.sample(lst, 2)
    [4, 1]
```

#### 练习

从非空列表 `lst` 中随机取出一个元素，要求每个位置都有机会被取到。

```python
# Practice 2.2
import ______ as ______
i = rd.randint(______, ______)
print(lst[i])
```

### 2.3.3　第三方库

考试中，选择题第八题左右会考查常见第三方库的用途。

> **△　第三方库的安装与常见用途 · 必考选择题**
>
> 在命令行中使用 `pip install <包名>` 安装第三方库。
>
> | 库名           | 用途                               |
> | -------------- | ---------------------------------- |
> | `pandas`       | 数据分析与处理（Excel、CSV 表格）  |
> | `matplotlib`   | 数据可视化（绘图）                 |
> | `wordcloud`    | 生成词云图                         |
> | `jieba`        | 中文分词                           |
> | `numpy`        | 科学计算（多维数组）               |
> | `scikit-learn` | 机器学习算法库，导入名为 `sklearn` |
> | `requests`     | 发送 HTTP 请求                     |
>
> Jupyter Notebook 是交互式开发环境。
