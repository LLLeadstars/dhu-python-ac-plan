# Ch.5 文件读写

<!-- dense -->

## 5.1　文件打开与关闭

### 5.1.1　打开文件

假设成绩单保存在 `students.txt` 中，文件的编码为 UTF-8。
可以使用 `open(path, mode, encoding='utf-8')` 函数打开文件。

```python
file = open('students.txt', 'r', encoding='utf-8')
```

**文件路径**：按题目要求填写。若只写文件名，则从程序当前的工作目录中查找。

需要注意的是，Windows 路径中的 `\` 可能和后面的字符组成转义序列，导致文件路径报错。

此时我们有三种方式来避免这个问题：

> [!aside]
> ~~你知道茴字的三种写法吗？~~

```python
path = 'D:\\new\\test.txt'  # 将反斜杠写成两个
path = 'D:/new/test.txt'    # 改用正斜杠
path = r'D:\new\test.txt'   # 在字符串前加 r，使用原始字符串，不进行转义
```

显然，第三种方法是最简单的。

> **△　文件打开模式 · 必考选择题**
>
> `'r'`：只读（默认）。文件必须存在。
>
> `'x'`：创建并写入。若文件已存在，打开时就会报错。
>
> `'w'`：覆盖写。文件不存在则创建，存在则在打开时清空内容。
>
> `'a'`：追加写。文件不存在则创建，存在则在末尾追加。
>
> `'r+'`：读写。文件必须存在，打开时保留原有内容。
>
> `'t'` 表示文本模式（默认），`'b'` 表示二进制模式。如 `'rt'` 读取文本，`'rb'` 读取字节。

**编码**：按题目提示填写，如 `encoding='utf-8'`。`open()` 的第三个位置参数是缓冲设置 `buffering`，所以这里要写上 `encoding=`。二进制模式下省去此项。

### 5.1.2　关闭文件

使用 `file.close()` 关闭文件。
文件操作过程中，写入的数据可能还在缓冲区中，**忘记关闭文件可能导致数据丢失**。

```python
file.close()    # 关闭本节开头打开的文件
```

<!-- page -->

<!-- compact -->

## 5.2　文件读取

### 5.2.1　读取全部内容与逐行读取

假设 `students.txt` 内容如下，前两行末尾有换行符，最后一行末尾没有换行符。

```text
张三,85
李四,92
王五,78
```

将上一节的打开与关闭改写成 `with` 的形式。退出缩进的语句块时，文件会自动关闭。

#### read()　读取剩余的全部内容

```pycon
>>> with open('students.txt', 'r', encoding='utf-8') as file:
...     s = file.read()
>>> s
    '张三,85\n李四,92\n王五,78'
```

#### readline()　每次读取一行

```pycon
>>> with open('students.txt', 'r', encoding='utf-8') as file:
...     first = file.readline()
...     rest = file.read()
...     last = file.readline()
>>> first
    '张三,85\n'
>>> rest
    '李四,92\n王五,78'
>>> last
    ''
```

读完第一行，接着调用 `read()`，读到的就是余下两行。读到文件末尾后再调用 `readline()`，返回空字符串 `''`。若读到的是一个只有换行符的空行，返回的则是 `'\n'`。

#### readlines()　将剩余各行读入列表

```pycon
>>> with open('students.txt', 'r', encoding='utf-8') as file:
...     lines = file.readlines()
>>> lines
    ['张三,85\n', '李四,92\n', '王五,78']
>>> lines[0]
    '张三,85\n'
```

`read()` 与 `readlines()` 都可以一次读完整份成绩单。前者返回一个字符串，后者返回一个列表，列表的每个元素都是一行字符串。

<!-- page -->

<!-- compact -->

### 5.2.2　处理读取的数据

还记得吗？**一个优秀的厨师长应该清楚地知道厨房每个桶中的食材状况，正如编写程序的你应该知道每个变量此刻的值。**

完成文件数据的处理，需要的正是理解“这一步做了什么”。具体到每次 `for` 循环中，一行字符串是如何一步一步被拆解成我们需要的数据的？这里需要重点把握各个函数与方法的**返回值及其类型**。

```python
with open('students.txt', 'r', encoding='utf-8') as file:
    for line in file:               # line: '张三,85\n'
        line = line.strip()         # line: '张三,85'
        parts = line.split(',')     # parts: ['张三', '85']
        name = parts[0]             # name: '张三'
        score = int(parts[1])       # score: 85
        print(f"{name} 的成绩是 {score}")
```

> **必考的字符串处理方式**
>
> `line.strip()` 去掉字符串首尾的空白字符，包括行末的 `\n`。
>
> `line.split(',')` 按逗号拆分字符串，返回一个列表。注意引号，`parts[1]` 的值是字符串 `'85'`，`score` 的值才是整数 `85`。

#### 练习

1. 依次写出以下程序输出的三行内容。
2. 将 `line[:-1]` 改为 `line.strip()`，哪一行的输出会发生变化？为什么？

```python
# Practice 5.1
with open('students.txt', 'r', encoding='utf-8') as file:
    for line in file:
        parts = line[:-1].split(',')
        print(parts[0], int(parts[1]))
```

#### 一行中有多种分隔符

若每名同学有两门课的成绩，姓名与成绩之间用逗号分隔，两门成绩之间用分号分隔：

```pycon
>>> line = '张三,85;92\n'
>>> name, scores = line.strip().split(',')
>>> scores
    '85;92'
>>> scores.split(';')
    ['85', '92']
```

<!-- page -->

<!-- compact -->

## 5.3　文件写入

使用 `file.write(字符串)` 向文件中写入内容。`print()` 默认在末尾换行，而 `write()` 需要我们自己在字符串中加上 `'\n'`。

```python
with open('result.txt', 'w', encoding='utf-8') as file:
    file.write('张三,85')
    file.write('李四,92')
```

此时打开 `result.txt`，文件中只有一行：

```text
张三,85李四,92
```

若要将原成绩单中的成绩保留一位小数，按“姓名:成绩”的格式逐行写入 `result.txt`，可以这样写：

```python
with open('students.txt', 'r', encoding='utf-8') as src:
    with open('result.txt', 'w', encoding='utf-8') as dst:
        for line in src:
            name, score = line.strip().split(',')
            score = int(score)
            dst.write(f"{name}:{score:.1f}\n")
```

```text
张三:85.0
李四:92.0
王五:78.0
```

注意 `open()` 的位置。若把以 `'w'` 模式打开文件的语句放在循环内部，每次打开时都会清空上一次写入的内容，最后只剩下王五的成绩。

#### 练习

已有文件 `result.txt`，内容如上。现需在末尾追加一行 `赵六:90.0`，并在行末换行。

1. 补全以下程序，要求使用变量 `score`，成绩保留一位小数。
2. 若将打开模式改为 `'w'`，程序运行结束后文件中还剩下哪些内容？

```python
# Practice 5.2
score = 90
with open('result.txt', '______', encoding='utf-8') as file:
    file.write(f"赵六:{score:______}______")
```
