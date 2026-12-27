/* PAP 的 tkinter 控件预览。来自 Worker 的内容只作文本或受约束的控件值使用。 */
window.PAPTk = (() => {
  'use strict';
  let sequence = 0;

  function make(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = 'pap-tk-' + cls;
    if (text !== undefined) el.textContent = String(text);
    return el;
  }

  function size(x, min, max, fallback) {
    const n = Number.parseInt(x, 10);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  }

  function layout(el, cfg, options) {
    const style = el.style;
    if (cfg.manager === 'grid') {
      style.gridColumn = size(cfg.column, 0, 16, 0) + 1 + ' / span ' + size(cfg.columnspan, 1, 16, 1);
      style.gridRow = size(cfg.row, 0, 100, 0) + 1 + ' / span ' + size(cfg.rowspan, 1, 100, 1);
    }
    if (cfg.padx) style.marginInline = size(cfg.padx, 0, 60, 0) + 'px';
    if (cfg.pady) style.marginBlock = size(cfg.pady, 0, 40, 0) + 'px';
    if (cfg.fill === 'both' || cfg.fill === 'x') style.alignSelf = 'stretch';
    if (cfg.anchor === 'w') style.alignSelf = 'start';
    if (cfg.anchor === 'e') style.alignSelf = 'end';
    if (['left','center','right'].includes(options.justify)) style.textAlign = options.justify;
    for (const [prop, color] of [['color', options.fg || options.foreground],
                                 ['backgroundColor', options.bg || options.background]]) {
      if (color && /^(?:#[0-9a-f]{3,8}|[a-z]{1,32})$/i.test(color)) style[prop] = color;
    }
  }

  function render(container, model, dispatch) {
    if (!model) {
      container.replaceChildren();
      return;
    }
    const id = ++sequence;
    const win = make('section','window');
    const title = make('div','title',model.title || 'tk');
    win.setAttribute('aria-label', model.title || 'Tkinter');
    const width = /^(\d+)x\d+/.exec(String(model.geometry || ''));
    if (width) win.style.width = size(width[1], 240, 720, 360) + 'px';
    win.append(title);
    const values = new Map();
    const focus = new Map();
    let active = null;
    if (container.contains(document.activeElement)) active = document.activeElement.dataset.tkId;
    let locked = false;
    const waiting = make('div','notice');
    waiting.setAttribute('role','status');
    async function send(widget, kind) {
      if (locked || !win.isConnected) return;
      locked = true;
      win.setAttribute('aria-busy','true');
      try {
        const all = Object.create(null);
        for (const [key, el] of values) {
          all[key] = el.tagName === 'SELECT'
            ? Array.from(el.selectedOptions, opt => opt.index)
            : el.value;
        }
        await dispatch({id: widget.id, kind, values: all});
      } catch (err) {
        waiting.textContent = '控件回调失败，请检查输出。' + String(err);
      } finally {
        locked = false;
        win.setAttribute('aria-busy','false');
      }
    }

    let nodes = 0;
    let approximate = false;
    function drawChildren(parent, items, depth) {
      if (!Array.isArray(items) || depth > 12) return;
      const grid = items.some(w => w.layout?.manager === 'grid');
      const horizontal = items.some(w => ['left','right'].includes(w.layout?.side));
      if (grid) parent.classList.add('pap-tk-grid');
      else if (horizontal) parent.classList.add('pap-tk-row');
      for (const w of items) {
        if (++nodes > 300) return;
        const cfg = w.layout || {};
        const opt = w.options || {};
        const bindings = Array.isArray(w.bindings) ? w.bindings : [];
        const disabled = opt.state === 'disabled';
        const text = String(w.text ?? '');
        let el, field = null;
        switch (w.type) {
          case 'Button':
            field = el = make('button','button',text);
            el.type = 'button';
            el.addEventListener('click', () => send(w, 'invoke'));
            break;
          case 'Entry':
            field = el = make('input','entry');
            el.type = opt.show ? 'password' : 'text';
            el.autocomplete = 'off';
            el.value = String(w.value ?? '');
            el.spellcheck = false;
            el.setAttribute('aria-label', parent.lastElementChild?.textContent || '输入框');
            el.style.width = size(opt.width, 4, 60, 22) + 'ch';
            if (bindings.includes('<Return>')) {
              el.addEventListener('keydown', e => {
                if (e.key === 'Enter' && !e.isComposing) {
                  e.preventDefault();
                  send(w, '<Return>');
                }
              });
            }
            values.set(w.id, el);
            break;
          case 'Radiobutton':
          case 'Checkbutton':
            el = make('label','choice');
            field = make('input','toggle');
            field.type = w.type === 'Radiobutton' ? 'radio' : 'checkbox';
            field.name = 'pap-tk-' + id + '-' + String(w.group);
            field.checked = Boolean(w.checked);
            field.addEventListener('click', () => send(w, 'invoke'));
            el.append(field, make('span','caption',text));
            break;
          case 'Listbox':
            field = el = make('select','list');
            el.setAttribute('aria-label',parent.lastElementChild?.textContent || '列表');
            el.size = size(opt.height, 2, 12, 5);
            if (Array.isArray(w.items)) {
              for (const item of w.items.slice(0,1000)) el.append(make('option','item',item));
            }
            el.selectedIndex = size(w.selection?.[0], -1, el.options.length - 1, -1);
            if (w.scroll) requestAnimationFrame(() => {
              const row = el.options[Math.min(el.options.length - 1, Number(w.scroll))];
              if (row) el.scrollTop = row.offsetTop - el.offsetTop;
            });
            if (bindings.includes('<<ListboxSelect>>')) {
              el.addEventListener('change', () => send(w, '<<ListboxSelect>>'));
            }
            values.set(w.id, el);
            break;
          case 'Frame':
          case 'LabelFrame':
            el = make('div','group');
            if (w.type === 'LabelFrame') {
              el.classList.add('pap-tk-bordered');
              el.append(make('strong','caption',text));
            }
            drawChildren(el, w.children, depth + 1);
            break;
          default:
            el = make('div','label',text);
            if (bindings.includes('<Button-1>')) {
              el.addEventListener('click', () => send(w,'<Button-1>'));
            }
        }
        if (field) {
          field.disabled = disabled;
          field.dataset.tkId = String(w.id);
          focus.set(String(w.id), field);
        }
        if (cfg.manager === 'place') approximate = true;
        layout(el,cfg,opt);
        parent.append(el);
      }
    }

    const body = make('div','body');
    drawChildren(body, model.children, 0);
    if (!body.childElementCount && !model.messages) {
      body.append(make('div','empty','空窗口 · 创建控件后，记得调用 pack() 或 grid()。'));
    }
    win.append(body);
    if (approximate) win.append(make('div','notice','网页中 place 按创建顺序排列。'));
    for (const entry of Array.isArray(model.messages) ? model.messages.slice(0,5) : []) {
      win.append(make('div','notice',String(entry[0]) + '　' + String(entry[1])));
    }
    win.append(waiting);
    container.replaceChildren(win);
    if (focus.has(active)) focus.get(active).focus({preventScroll:true});
  }

  return {render};
})();
