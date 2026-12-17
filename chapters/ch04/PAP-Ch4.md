# Ch.4 函数结构与自定义函数

<!-- compact -->

考试中，选择题第七题左右会考查函数相关问题，需要熟悉以下内容。

> **△　函数 · 必考选择题**
>
> 函数参数、函数返回值。

## 4.1　全局变量与局部变量

### 4.1.1　局部变量

在函数内部赋值的变量，默认是该函数的局部变量。函数的形参也是局部变量。
局部变量只在该函数中有效。

### 4.1.2　全局变量

在模块最外层定义的变量是全局变量。

在函数内部，允许直接**读取**全局变量。
但若要在函数内给全局变量**重新赋值**，需要使用 `global` 关键字。
如果不使用 `global` 关键字，则会创建一个新的**局部变量**。

```python
x = 10          # 全局变量

def func1():
    y = 5       # 局部变量
    print(x)    # 可以读取全局变量

def func2():
    x = 20      # 这里创建了一个新的局部变量 x
    print(x)    # 输出 20

def func3():
    global x    # 声明使用全局变量 x
    x = 30

func1()         # 输出 10
func2()         # 输出 20
print(x)        # 输出 10（全局未变）
func3()
print(x)        # 输出 30
```

<!-- page -->

<!-- compact -->

## 4.2　函数定义、调用、形参与实参

### 4.2.1　函数定义

函数名与变量名的命名规则相同。

```python
def 函数名(形参列表):
    函数体
    return 返回值  # 若省略 return，返回 None
```

Ch.0 中我们调用 `炒(鸡蛋, 饭)`，得到了蛋炒饭。至于食材下锅以后怎么炒，就写在函数体里。

### 4.2.2　形参（形式参数）与实参（实际参数）

**形参**：定义函数时括号内的变量名，用来接收传入的值。

**实参**：调用函数时实际传入的值。

```python
def add(a, b):       # a、b 是形参
    return a + b

result = add(3, 5)   # 3、5 是实参，result 的值为 8
```

### 4.2.3　参数类型

#### 位置参数与关键字参数

位置参数按顺序匹配形参，关键字参数按名称匹配形参。

```pycon
>>> def info(name, age):
...     print(f"{name} is {age:.2f} years old")
>>> info('Alice', 20)
    Alice is 20.00 years old
>>> info(age=20, name='Alice')
    Alice is 20.00 years old
```

若调用 `info(20, 'Alice')`，则 `age` 的值为 `'Alice'`。执行到 `{age:.2f}` 时，按浮点数格式处理字符串，会引发 `ValueError` 报错。

#### 默认参数

在定义时为形参指定默认值，调用时可省略相应的实参。

```pycon
>>> def greet(name, greeting="你好"):
...     print(f"{greeting}, {name}")
>>> greet("小明")
    你好, 小明
>>> greet("小红", "Hello")
    Hello, 小红
```

<!-- page -->

<!-- dense -->

### 4.2.4　函数的返回值

使用 `return` 结束当前函数的执行，并将返回值交给调用它的地方。若执行到函数末尾，或只写了 `return`，函数返回 `None`。

```python
def square(x):
    return x * x

def nothing():
    pass

result = square(5)   # 25
value = nothing()    # None
```

用逗号隔开多个返回值时，Python 会自动把它们打包成一个元组。

```pycon
>>> def calc(a, b):
...     return a + b, a - b
>>> calc(5, 3)
    (8, 2)
>>> total, diff = calc(5, 3)
>>> diff
    2
```

#### 练习

1. 写出程序的输出及 `a`、`b` 的值。
2. 若将最后一行改为 `print(a + 1)`，运行时会发生什么？

```python
# Practice 4.1
def show_square(x):
    print(x * x)

def square(x):
    return x * x

a = show_square(5)
b = square(5)
print(b + 1)
```

#### 选读　可变参数

`*args` 接收多余的位置参数，打包成**元组**。`**kwargs` 接收多余的关键字参数，打包成**字典**。

```pycon
>>> def print_args(*args, **kwargs):
...     print("位置参数:", args)
...     print("关键字参数:", kwargs)
>>> print_args(1, 2, 3, name="Alice", age=20)
    位置参数: (1, 2, 3)
    关键字参数: {'name': 'Alice', 'age': 20}
```

`print()` 可以接收多个位置参数，关键字参数有 `sep`、`end`、`file` 和 `flush`。

<!-- page -->

<!-- compact -->

## 4.3　递归

> [!aside]
> 理解了递归，你就真正理解了函数。

在函数体中调用函数自身，称为直接递归。

以求非负整数 `n` 的阶乘为例。已知 0! = 1，1! = 1。当 `n > 1` 时，`n! = n × (n - 1)!`。

```python
def fact(n):
    if n <= 1:
        return 1                # 递归终止条件
    return n * fact(n - 1)

ans = fact(4)
```

调用 `fact(4)`，执行到 `return n * fact(n - 1)` 时，要算出 `4 * fact(3)`，先得调用 `fact(3)`。同理，`fact(3)` 要等 `fact(2)` 的返回值，`fact(2)` 又要等 `fact(1)` 的返回值。

| 调用顺序    | 等待计算的式子 | 返回顺序 | 返回值 |
| ----------- | -------------- | -------- | ------ |
| ① `fact(4)` | `4 * fact(3)`  | ④        | 24     |
| ② `fact(3)` | `3 * fact(2)`  | ③        | 6      |
| ③ `fact(2)` | `2 * fact(1)`  | ②        | 2      |
| ④ `fact(1)` | `1`            | ①        | 1      |

`fact(1)` 返回 1 后，回到 `fact(2)`，此时 `n` 的值是多少？

还记得 4.1 中提到的“函数的形参也是局部变量”吗？**每次调用都有自己的局部变量 `n`**。回到 `fact(2)` 时，这一层的 `n` 仍然是 2。于是返回 `2 * 1`，上一层返回 `3 * 2`，最外层返回 `4 * 6`，最后 `ans` 的值为 24。

#### 练习

已知斐波那契数列的第 1、2 项均为 1，从第 3 项开始，每一项为前两项之和。
试补全函数，返回斐波那契数列的第 `n` 项（`n` 为正整数）。

```python
# Practice 4.2
def fib(n):
    if ______:
        return 1
    return ______ + ______

print(fib(6))
```
