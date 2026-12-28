<div align="center">

# Python AC Plan（PAP）

**东华大学《计算思维与人工智能（Python语言）》期末复习资料**

![课程 150611](https://img.shields.io/badge/Course-150611-075CBF)
![Python 3.9](https://img.shields.io/badge/Python-3.9-3776AB?logo=python&logoColor=white)
[![PAP v2.1](https://img.shields.io/badge/Release-v2.1-21855B)](https://github.com/LLLeadstars/dhu-python-ac-plan/releases/tag/v2.1)

**[在线使用期末小灶](https://llleadstars.github.io/dhu-python-ac-plan/)**　·　**[下载离线版（HTML）](https://github.com/LLLeadstars/dhu-python-ac-plan/releases/download/v2.1/PAP-Kitchen-v2.1.html)**

**[下载 v2.0 讲义（PDF）](https://github.com/LLLeadstars/dhu-python-ac-plan/releases/download/v2.0/PAP-Handouts-v2.0.pdf)**　·　[在线阅读讲义](archive/v2.0/PAP-Handouts-v2.0.pdf)　·　[历史版本](https://github.com/LLLeadstars/dhu-python-ac-plan/releases)　·　[反馈问题](https://github.com/LLLeadstars/dhu-python-ac-plan/issues)

**免费共享，源码公开，禁止商用。** [版权与使用声明](LICENSE.md)

</div>

## 期末小灶预览

这一次，我把此前的 v2.0 讲义和手头的几份复习资料整理到了一张网页里，取名为「期末小灶」。

讲义的章节和例题仍旧照原来的顺序编排。初次接触 Python 的同学，第 0 章先读一读，有个印象就好。原先留给大家的 19 组练习，我把它们放在了相应的小节旁边，又在几个容易出错的地方补了 10 道选做题。想动手试一试的时候，点开「选做练习」即可。

网页里也放了一个 Python 3.9 的交互式环境。讲义里那些以 `>>>` 开头的例子，大家可以在里面逐行敲一遍，看看结果和自己想的一不一样。

| [讲义与练习 · 数值类型（第 1 章）](previews/PAP-小灶-边读边练.png) | [程序填空 · 逐步推演（小灶一第 11 题）](previews/PAP-小灶-推演.png) |
| :---: | :---: |
| [![数值类型与整除、取余的选做练习](previews/PAP-小灶-边读边练.png)](previews/PAP-小灶-边读边练.png) | [![逐行查看程序执行过程中变量的变化](previews/PAP-小灶-推演.png)](previews/PAP-小灶-推演.png) |

此外，我将老师和同学提供的历年复习资料整理成了 7 套样卷，又参照它们的题型自编了 3 套模拟卷，共计 150 题。另有 3 组题型稍有不同的旧题，附在试卷库末尾，供大家参考。

大家可以挑几道题来做，也可以按样卷的要求，花 90 分钟完整地做一套。单选题 20 分，程序填空题 45 分，综合编程题 35 分。交卷后可以查看答案与解析，做错的题目会收录到错题本里。平时练习，程序填空题可以逐空查看提示，文件读写题也分别给出了网页练习和上机时的写法。解法有很多，网页里的测试用例有限，评分仅供参考。

**使用方法**　手机和电脑都可以[在线使用期末小灶](https://llleadstars.github.io/dhu-python-ac-plan/)。用 iPhone 的同学，直接用 Safari 打开这个链接就好。

想在电脑上离线复习，可以下载上方的 HTML 文件，用 Edge 或 Chrome 打开，无需联网或另行安装 Python。在线版和离线版的学习进度分别保存在本地，不会自动同步。想在纸上做笔记的同学，仍可单独下载讲义。

[模拟机考](previews/PAP-小灶-机考.png)　·　[编程题评测](previews/PAP-小灶-判分.png)　·　[错题本](previews/PAP-小灶-错题本.png)　·　[小灶使用说明](interactive/README.md)

## v2.0 讲义预览

全书共 69 页（含封面）。第 0–6 章按知识点编排，第 7、8 章分别讲程序填空和综合编程。练习答案集中在附录 A，点击题目旁的链接可以往返查看。

机房使用 Python 3.9。考试范围和题型请以本学期老师的通知为准。

|         [正文讲解 · 运算符（第 7 页）](previews/review-07.png)          |                  [练习讲解 · 字符串与字典（第 49 页）](previews/review-49.png)                  |
| :---------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------: |
| [![函数、方法与运算符](previews/review-07.png)](previews/review-07.png) | [![程序填空：统计英文单词出现的次数并查询词频](previews/review-49.png)](previews/review-49.png) |

[下载旧版讲义 v1.1（PDF）](https://github.com/LLLeadstars/dhu-python-ac-plan/releases/download/v1.1/PAP-Handouts-v1.1.pdf)

## 章节导航

点击章节名可阅读 Markdown 原文。页码与讲义页脚一致，封面单独计页。PDF [目录](chapters/contents/PAP-Contents.md)中的 △ 表示选择题考点，● 表示程序填空题考点。

| 章节                                                      | 主要内容                                         |  页码 |
| --------------------------------------------------------- | ------------------------------------------------ | ----: |
| [前言](chapters/foreword/PAP-Foreword.md)                 | 考试形式、分值与阅读说明                         |   4–5 |
| [Ch.0 计算思维（与人工智能？）](chapters/ch00/PAP-Ch0.md) | 函数、方法与运算符，计算思维、人工智能与深度学习 |   6–8 |
| [Ch.1 类型与变量](chapters/ch01/PAP-Ch1.md)               | 变量与对象、可变性、常见类型及其操作、厨师长练习 |  9–24 |
| [Ch.2 输入输出与常用库](chapters/ch02/PAP-Ch2.md)         | 输入输出、字符串格式化、数学库与随机库           | 25–28 |
| [Ch.3 程序结构](chapters/ch03/PAP-Ch3.md)                 | 程序入口、分支、循环与列表推导式                 | 29–34 |
| [Ch.4 函数结构与自定义函数](chapters/ch04/PAP-Ch4.md)     | 变量作用域、函数调用、参数与返回值、递归         | 35–38 |
| [Ch.5 文件读写](chapters/ch05/PAP-Ch5.md)                 | 文件打开与关闭、逐行读取、数据处理与写入         | 39–42 |
| [Ch.6 可视化 GUI](chapters/ch06/PAP-Ch6.md)               | Tkinter 窗口、常用控件与布局管理                 | 43–46 |
| [Ch.7 程序填空](chapters/ch07/PAP-Ch7.md)                 | 随机数与统计、字符串与字典、函数与数学计算       | 47–53 |
| [Ch.8 综合编程](chapters/ch08/PAP-Ch8.md)                 | 食堂点餐系统、营业额统计及两道综合自测题         | 54–60 |
| [附录 A　答案与解析](chapters/appendixA/PAP-ChA.md)       | 按章节查阅练习答案                               | 61–66 |
| [后记](chapters/postscript/PAP-Postscript.md)             | v1.1、v2.0                                       | 67–68 |

## 关于 PAP

2025 年底，为了准备自己的 Python 期末考试，我零零散散地记了些笔记。后来帮同学复习，又把这些知识点理了理。2026 年 6 月，身边的同学苦 Python 复习无头绪久矣，我就更进一步，把之前的材料整理成了一份[讲义](archive/v1.1/PAP%20Handouts%20v1.1.pdf)，并组织了一次线下复习讲座。而如今，校园频道里的新同学们又撞上了和当初的我一样的问题，于是我便想着升级一下此前的讲义，修正一些小错误，弥补一些不足，因此就有了这一次的 PAP-2.0。

在第一章的「厨师长练习」里，我请大家填完表格以后，打开 IDLE，把那几行代码逐行敲一遍，看看自己填得对不对。后来想想，既然代码和表格都在讲义里，何不干脆就在讲义里把这道题做了呢？于是又折腾了一番，便有了这次的「期末小灶」。

## 编辑与预览

每章维护一份 Markdown 正文，讲义和小灶共用这份正文。在仓库根目录运行以下命令。编译讲义前请先准备好 [LaTeX 构建环境](template/README.md#环境)。

```powershell
python -B interactive/build.py    # 生成期末小灶（HTML）
python template/build.py --book   # 编译整本讲义
python template/build.py --cover  # 单独编译封面
```

Windows 下双击章节目录中的 `preview.cmd` 即可实时预览。修改[目录文字和考点标记](chapters/contents/PAP-Contents.md)时，请保留行末注释，页码和跳转由编译程序生成。

[查看编译命令、正文写法和常见问题](template/README.md)

## 版权与使用声明

讲义和「期末小灶」均免费分享，欢迎转给一起复习的同学。转发时请保留作者署名（LLLeadstars）和项目来源。

本项目的原创内容可用于个人学习、非商业教学和公益分享。**未经作者书面许可，禁止商用**，包括单独或打包售卖、提供付费下载、收录到付费题库或用作收费课程的配套资料。

样卷和旧题仅供复习参考，转发前请确认资料的分享范围。第三方组件和素材遵循各自的许可。详见[完整声明](LICENSE.md)。

## 勘误与反馈

发现错误或有读不懂的地方，欢迎[提交 Issue](https://github.com/LLLeadstars/dhu-python-ac-plan/issues/new)，附上讲义版本、页码和相关原文，方便我定位。若是小灶的题目或评分有误，烦请一并附上题号和你的解法。

祝大家期末顺利，考个自己满意的分数！
