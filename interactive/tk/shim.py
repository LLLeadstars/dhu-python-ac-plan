"""PAP 课程用 tkinter 子集。在 Worker 中保留 Python 控件和回调，浏览器只画界面。"""
import json as _json
import sys as _sys
from types import ModuleType as _ModuleType

END, INSERT, ANCHOR = "end", "insert", "anchor"
NORMAL, DISABLED, ACTIVE = "normal", "disabled", "active"
LEFT, RIGHT, TOP, BOTTOM, CENTER = "left", "right", "top", "bottom", "center"
X, Y, BOTH, NONE = "x", "y", "both", "none"
N, NE, E, SE, S, SW, W, NW = "n", "ne", "e", "se", "s", "sw", "w", "nw"
SINGLE, BROWSE, EXTENDED, MULTIPLE = "single", "browse", "extended", "multiple"
RAISED, SUNKEN, FLAT, RIDGE, GROOVE, SOLID = "raised", "sunken", "flat", "ridge", "groove", "solid"
TRUE, FALSE, YES, NO = True, False, True, False
_widgets = {}
_root = None
_id = 0
_messages = []


class TclError(Exception):
    pass


def _default():
    if not _root:
        raise RuntimeError("请先用 Tk() 创建窗口，再创建变量或控件。")
    return _root


class Variable:
    _default = ""
    _cast = str

    def __init__(self, master=None, value=None, name=None):
        self._master = master or _default()
        self._value = self._default if value is None else value

    def get(self):
        try:
            return self._cast(self._value)
        except (TypeError, ValueError):
            raise TclError(f"无法将 {self._value!r} 读作 {type(self).__name__}") from None

    def set(self, value):
        self._value = value


class StringVar(Variable):
    pass


class IntVar(Variable):
    _default = 0
    _cast = int


class DoubleVar(Variable):
    _default = 0.0
    _cast = float


class BooleanVar(Variable):
    _default = False

    def _cast(self, value):
        if str(value).lower() in ("1", "true", "yes", "on"):
            return True
        if str(value).lower() in ("0", "false", "no", "off"):
            return False
        raise ValueError


def _as_text(value):
    if isinstance(value, bool):
        return "1" if value else "0"
    return str(value)


def _index(i, length):
    if i in (END, INSERT):
        return length
    return min(length, max(0, int(i)))


class Widget:
    def __init__(self, master=None, cnf=None, **kw):
        global _id
        if len(_widgets) >= 300:
            raise TclError("网页练习最多同时显示 300 个控件。")
        self._id = str(_id)
        _id += 1
        if isinstance(self, Tk):
            self.master = None
        else:
            self.master = master or _default()
            if not isinstance(self.master, Widget):
                raise TypeError("控件的第一个参数应当是窗口或容器。")
        self._options = {"text": "", "state": NORMAL, "onvalue": 1, "offvalue": 0, "value": 1}
        self._layout = None
        self._children = []
        self._bindings = {}
        self.config(cnf, **kw)
        _widgets[self._id] = self
        if self.master is not None:
            self.master._children.append(self)

    def config(self, cnf=None, **kw):
        changes = dict(cnf or {}, **kw)
        for name in ("variable", "textvariable"):
            if name in changes and not isinstance(changes[name], Variable):
                raise TclError(f"网页练习请将 {name} 绑定到 IntVar、StringVar 等变量实例。")
        self._options.update(changes)

    configure = config

    def cget(self, key):
        if key == "text" and "textvariable" in self._options:
            return _as_text(self._options["textvariable"]._value)
        return self._options.get(key, "")

    __getitem__ = cget

    def __setitem__(self, key, value):
        self.config(**{key: value})

    def pack(self, cnf=None, **kw):
        self._layout = dict(cnf or {}, manager="pack", **kw)

    pack_configure = pack

    def grid(self, cnf=None, **kw):
        self._layout = dict(cnf or {}, manager="grid", **kw)

    grid_configure = grid

    def place(self, cnf=None, **kw):
        self._layout = dict(cnf or {}, manager="place", **kw)

    place_configure = place

    def pack_forget(self):
        self._layout = None

    grid_forget = place_forget = grid_remove = pack_forget

    def winfo_children(self):
        return list(self._children)

    def bind(self, sequence, func, add=None):
        if sequence not in ("<Return>", "<Button-1>", "<<ListboxSelect>>"):
            raise NotImplementedError("网页控件只模拟回车、单击和列表选择事件。")
        self._bindings[sequence] = func

    def destroy(self):
        global _root
        for widget in self.winfo_children():
            widget.destroy()
        _widgets.pop(self._id, None)
        if self.master and self in self.master._children:
            self.master._children.remove(self)
        if self is _root:
            _root = None

    def mainloop(self, n=0):
        # 回调由后续的 Worker 消息触发，不能在这里阻塞。
        _default()._loop_seen = True

    def _data(self):
        keys = ("width", "height", "show", "justify", "anchor", "fg", "bg",
                "foreground", "background", "state")
        # 学生自定义的控件子类也按其 Tk 基类展示。
        kind = next((base.__name__ for base in type(self).__mro__
                     if base in (Tk, LabelFrame, Frame, Label, Entry, Button,
                                 Radiobutton, Checkbutton, Listbox)), "Label")
        return {
            "id": self._id,
            "type": kind,
            "text": _as_text(self["text"])[:20000],
            "layout": {k: str(v)[:40] for k, v in (self._layout or {}).items()},
            "options": {k: str(self[k])[:80] for k in keys if k in self._options},
            "bindings": list(self._bindings),
            "children": [w._data() for w in self._children if w._layout is not None],
        }


class Tk(Widget):
    def __init__(self, *args, **kw):
        global _root
        if _root:
            raise TclError("网页练习仅支持一个 Tk 根窗口，请用 Frame 分组。")
        self._title = "tk"
        self._geometry = ""
        self._visible = True
        self._loop_seen = False
        super().__init__(**kw)
        _root = self

    def title(self, string=None):
        if string is None:
            return self._title
        self._title = str(string)

    wm_title = title

    def geometry(self, newGeometry=None):
        if newGeometry is None:
            return self._geometry
        self._geometry = str(newGeometry)

    wm_geometry = geometry

    def resizable(self, *args, **kw):
        pass

    def withdraw(self):
        self._visible = False

    def deiconify(self):
        self._visible = True

    def quit(self):
        self.withdraw()

    def _data(self):
        return dict(super()._data(), title=self._title[:200], geometry=self._geometry[:60],
                    loop=self._loop_seen)


class Frame(Widget):
    pass


class LabelFrame(Frame):
    pass


class Label(Widget):
    pass


class Text(Widget):
    """供点餐程序展示菜单和清单。网页中以只读区域呈现。"""
    _contents = ""

    def _position(self, index):
        if index in (END, INSERT, "end-1c"):
            return len(self._contents)
        where = str(index)
        if where in ("0", "0.0", "1.0"):
            return 0
        line, column = where.split(".")
        rows = self._contents.splitlines(keepends=True)
        return min(len(self._contents), sum(map(len, rows[:max(0, int(line)-1)])) + int(column))

    def insert(self, index, chars, *args):
        if self["state"] != DISABLED:
            i = self._position(index)
            self._contents = self._contents[:i] + str(chars) + self._contents[i:]

    def delete(self, first, last=None):
        if self["state"] != DISABLED:
            i = self._position(first)
            j = i+1 if last is None else self._position(last)
            self._contents = self._contents[:i] + self._contents[max(i, j):]

    def get(self, first, last=None):
        i = self._position(first)
        if last is None:
            return (self._contents + "\n")[i:i+1]
        if last == END:
            return self._contents[i:] + "\n"
        return self._contents[i:self._position(last)]

    def see(self, index):
        pass

    def _data(self):
        return dict(super()._data(), text=self._contents[:20000], readonlyText=True)


class Entry(Widget):
    _text = ""

    def get(self):
        v = self._options.get("textvariable")
        return _as_text(v._value) if v is not None else self._text

    def _set(self, value):
        if self["state"] == DISABLED:
            return
        v = self._options.get("textvariable")
        if v is not None:
            v.set(value)
        self._text = value

    def insert(self, index, string):
        current = self.get()
        i = _index(index, len(current))
        self._set(current[:i] + str(string) + current[i:])

    def delete(self, first, last=None):
        current = self.get()
        start = _index(first, len(current))
        stop = start + 1 if last is None else _index(last, len(current))
        if stop > start:
            self._set(current[:start] + current[stop:])

    def _data(self):
        return dict(super()._data(), value=self.get()[:20000])


class Button(Widget):
    def invoke(self):
        if self["state"] != DISABLED and self["command"]:
            return self["command"]()


class Radiobutton(Button):
    def __init__(self, master=None, cnf=None, **kw):
        super().__init__(master, cnf, **kw)
        if "variable" not in self._options:
            self._options["variable"] = StringVar()

    def _checked(self):
        return _as_text(self["variable"]._value) == _as_text(self["value"])

    def select(self):
        self["variable"].set(self["value"])

    def deselect(self):
        if self._checked():
            self["variable"].set("")

    def invoke(self):
        if self["state"] != DISABLED:
            self.select()
            return super().invoke()

    def _data(self):
        return dict(super()._data(), checked=self._checked(), group=str(id(self["variable"])))


class Checkbutton(Radiobutton):
    def _checked(self):
        return _as_text(self["variable"]._value) == _as_text(self["onvalue"])

    def select(self):
        self["variable"].set(self["onvalue"])

    def deselect(self):
        self["variable"].set(self["offvalue"])

    def toggle(self):
        if self._checked():
            self.deselect()
        else:
            self.select()

    def invoke(self):
        if self["state"] != DISABLED:
            self.toggle()
            return Button.invoke(self)


class Listbox(Widget):
    def __init__(self, master=None, cnf=None, **kw):
        super().__init__(master, cnf, **kw)
        self._items = []
        self._selected = ()
        self._see = None

    def insert(self, index, *elements):
        i = _index(index, len(self._items))
        self._items[i:i] = [str(e) for e in elements]

    def get(self, first, last=None):
        lo = len(self._items) - 1 if first == END else int(first)
        if last is None:
            return self._items[lo] if 0 <= lo < len(self._items) else ""
        return tuple(self._items[lo:_index(last, len(self._items)) + 1])

    def delete(self, first, last=None):
        start = len(self._items) - 1 if first == END else int(first)
        stop = start if last is None else _index(last, len(self._items))
        del self._items[start:stop+1]
        self._selected = ()

    def size(self):
        return len(self._items)

    def see(self, index):
        self._see = _index(index, len(self._items))

    def curselection(self):
        return self._selected

    def _data(self):
        return dict(super()._data(), items=[s[:300] for s in self._items[:1000]],
                    selection=self._selected, scroll=self._see)


def mainloop(n=0):
    _default().mainloop(n)


class Event:
    def __init__(self, widget):
        self.widget = widget


def _event(payload):
    data = _json.loads(payload)
    for key, value in data.get("values", {}).items():
        widget = _widgets.get(key)
        if isinstance(widget, Entry):
            widget._set(str(value))
        elif isinstance(widget, Listbox):
            widget._selected = tuple(int(i) for i in value if 0 <= int(i) < widget.size())
    source = _widgets[data["id"]]
    if source["state"] == DISABLED:
        return
    kind = data["kind"]
    if kind in source._bindings:
        source._bindings[kind](Event(source))
    if kind == "invoke" and isinstance(source, Button):
        if "<Button-1>" in source._bindings:
            source._bindings["<Button-1>"](Event(source))
        source.invoke()


def _message(title=None, message=None, **kw):
    _messages.append([str(title or "")[:120], str(message or "")[:1000]])
    return "ok"


messagebox = _ModuleType("tkinter.messagebox")
messagebox.showinfo = messagebox.showerror = messagebox.showwarning = _message
_sys.modules["tkinter.messagebox"] = messagebox

# 常见 ttk 控件和 tk 控件共用此处的行为，样式仍由网页负责。
ttk = _ModuleType("tkinter.ttk")
for _cls in (Frame, LabelFrame, Label, Entry, Button, Radiobutton, Checkbutton):
    setattr(ttk, _cls.__name__, _cls)
_sys.modules["tkinter.ttk"] = ttk


def _dump():
    data = _root._data() if _root and _root._visible else None
    if _messages:
        if data is None:
            data = dict(type="Tk", title="提示", children=[])
        data["messages"] = _messages[-5:]
        _messages.clear()
    return _json.dumps(data, ensure_ascii=False)
