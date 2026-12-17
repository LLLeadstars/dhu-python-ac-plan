# Ch.6 可视化 GUI

<!-- dense -->

## 6.1　基本框架（需要熟记）

拿到 GUI 题，先写好以下框架，再按题目要求修改窗口标题和大小。

```python
from tkinter import *

# 在此下方定义事件处理函数




root = Tk()                    # 创建根窗口
root.title("问候")             # 设置窗口标题
root.geometry("300x200")       # 窗口大小：宽 x 高

# 在这里创建和布局控件




root.mainloop()                # 进入消息循环
```

## 6.2　常用控件

### 6.2.1　标签 Label

标签用于显示文本。`text` 指定文本，`label.config(text="新文本")` 修改文本。

若以后无需修改，可以不给标签取变量名（不贴标签），直接布局。两种写法如下：

```python
label = Label(root, text="请输入姓名")    # 写法一
label.pack(pady=5)    # 上下各留 5 像素，可省略此参数

Label(root, text="请输入姓名").pack(pady=5)  # 写法二，直接布局
```

![① 创建根窗口](../assets/gui1.png) ![② 添加标签并布局](../assets/gui2.png)

这里的样例问候程序用**写法一**，因为之后我们还要用 `label.config()` 修改文本。

<!-- page -->

<!-- compact -->

### 6.2.2　输入框 Entry

用于输入单行文本。在标签下方加一个输入框：

```python
entry = Entry(root)
entry.pack(pady=5)
```

在输入框中输入“小明”（图③），此时调用 `entry.get()` 就能得到字符串 `"小明"`。
若想要输入的是一个数字，计算前记得用 `float()` 转换类型。

`entry.delete(0, END)` 清空输入框，`entry.insert(0, "默认文字")` 在开头插入文字。

### 6.2.3　按钮 Button

用于创建按钮。下面的 `func_name` 代表已定义的函数名。

```python
button = Button(root, text="", command=func_name)
button.pack(pady=5)
```

在输入框下方加一个按钮，使点击“提交”时，从输入框中取出姓名，并修改标签的文本。

点击按钮是一个**事件**。在框架中预留的位置定义事件处理函数 `show`，依次完成上述两步操作。
用 `command` 绑定函数 `show`。按钮上的“提交”二字始终不变，可以直接布局。

```python
def show():
    name = entry.get()
    label.config(text=f"你好，{name}")

Button(root, text="提交", command=show).pack(pady=5)
```

![③ 输入姓名](../assets/gui3.png) ![④ 点击提交](../assets/gui4.png)

> **易错点提示**
>
> 用 `command` 绑定函数时，直接写**函数名**（不加括号）。
> 写成 `command=show`，点击按钮时才会调用 `show`。
> 若写成 `command=show()`，创建按钮时就会调用 `show`。

<!-- page -->

<!-- dense -->

### 6.2.4　变量类 IntVar 与 StringVar

控件之间可以通过变量共享数据。`IntVar` 存储整数，`StringVar` 存储字符串。
可以用 `.set()` 方法设置值，用 `.get()` 方法获取值。

例如，上一页创建输入框的两行代码也可以改写成：

```python
name_var = StringVar()
entry = Entry(root, textvariable=name_var)
entry.pack(pady=5)
name_var.set("张三")          # 输入框中显示张三
print(name_var.get())         # 张三
```

### 6.2.5　单选按钮 Radiobutton

同一组单选按钮**需要**绑定**同一个变量**，各自的 `value` 不同。
选中哪个按钮，变量就取哪个按钮的 `value`。
我们一般不需要修改按钮的内容，可以不给予其变量名直接将其布局。

```python
lang = IntVar()
lang.set(1)                   # 默认选中中文
Radiobutton(root, text="中文", variable=lang, value=1).pack()
Radiobutton(root, text="英文", variable=lang, value=2).pack()
```

### 6.2.6　复选框 Checkbutton

每个复选框通常绑定自己的变量。
`onvalue` 和 `offvalue` 分别指定选中与未选中时的值，默认为 1 和 0。

```python
wish = IntVar()
Checkbutton(root, text="附上祝福", variable=wish).pack()
```

在提交按钮之前加上这两组控件，再按下一页的写法修改 `show`。

![⑤ 中文，未勾选祝福](../assets/gui5.png) ![⑥ 英文，勾选祝福](../assets/gui6.png)

图⑤中 `lang.get()` 返回 1，`wish.get()` 返回 0。图⑥中两者分别返回 2 和 1。

<!-- page -->

<!-- dense -->

## 6.3　布局管理

`pack()` 默认将控件从上到下依次排列。
在考试中，一般只需要使用 `pack(pady=5)` 进行简单的垂直堆叠，并控制控件之间的距离。

`padx`、`pady` 分别指定水平、垂直方向的外间距，默认单位为像素。

#### 问候程序

```python
from tkinter import *

def show():
    name = entry.get()
    if lang.get() == 1:
        msg = f"你好，{name}"
    else:
        msg = f"Hello, {name}"
    if wish.get():
        msg += "  期末顺利！"
    label.config(text=msg)

root = Tk()
root.title("问候")
root.geometry("300x200")

label = Label(root, text="请输入姓名")
label.pack(pady=5)
entry = Entry(root)
entry.pack(pady=5)

lang = IntVar()
lang.set(1)
Radiobutton(root, text="中文", variable=lang, value=1).pack()
Radiobutton(root, text="英文", variable=lang, value=2).pack()
wish = IntVar()
Checkbutton(root, text="附上祝福", variable=wish).pack()
Button(root, text="提交", command=show).pack(pady=5)

root.mainloop()
```

#### 练习

1. 在 `show` 函数开头补全以下代码，满足以下要求：
   - 被调用时，若输入框为空，显示“请先输入姓名”，并立即结束本次调用。
2. 若删去所补充代码的最后一行，保持默认选项，直接点击“提交”，标签最终显示什么？

```python
# Practice 6.1
if ______ == "":
    label.config(text="请先输入姓名")
    ______
```
