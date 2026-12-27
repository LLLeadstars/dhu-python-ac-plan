/* 以控件和点击后的可见结果评测。每组独立的点餐订单需要重新开窗。 */
async function gradeGUI(q, code, run, event) {
  const key = String(q.ref)[0];
  const cap = Number(q.points) || (key === '3' ? 17.5 : 20);
  const items = [];
  const uncertainties = new Set();
  const flag = reason => uncertainties.add(reason);
  const add = (name, points, earned, note) => items.push({name, points, earned, note});
  const result = () => {
    if (uncertainties.size) items[0].note += ' ' + [...uncertainties].join('');
    return {items, review:uncertainties.size>0};
  };
  const fmt = x => String(x ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const short = (x, length = 110) => {
    const s = String(x || '').trim().replace(/\s+/g, ' ');
    return s.length > length ? s.slice(0, length) + '…' : s;
  };
  const diagnostic = res => {
    const error = String(res?.stderr || '').trim();
    const last = error.split('\n').pop();
    if (/ImportError|ModuleNotFoundError|NotImplementedError|网页|解释器|不支持|运行库|启动超时|无法运行/.test(last)
        || /AttributeError: .*(tkinter|Tk|Var|Label|Button|Frame|Entry|Text|Listbox).*has no attribute/.test(last)
        || /NameError: .*'(Canvas|Combobox|Spinbox|Scrollbar|OptionMenu|Toplevel|Message|Menu|Treeview|PhotoImage)'/.test(last)) {
      flag('请在 IDLE 核对网页可能不支持的模块或控件。');
    }
    const line = [...error.matchAll(/File "main\.py", line (\d+)/g)].pop();
    return (line ? '第 ' + line[1] + ' 行，' : '') + short(last, 140);
  };

  // 按界面中的用途识别，允许不同文案、控件创建顺序和 Frame 嵌套。
  const words = {
    炒饭:/饭|rice/, 炒面:/面|noodle/, 加蛋:/蛋|egg/, 打包:/打包|餐盒|包装|外带|box|pack/,
    普通车:/普通|单人|normal|single/, 双人车:/双人|双座|double|tandem/, 头盔:/头盔|helmet/,
    市内:/市内|本市|同城|local/, 跨省:/跨省|省外|外省|异地|intercity/, 纸箱:/箱|box/, 加固:/加固|防护|reinforc/,
    非会员:/非会员|非会員|普通|无会员|游客|非vip|nonmember|guest/,
    白银会员:/白银|银卡|银牌|silver/, 黄金会员:/黄金|(?:^|[^铂白])金卡|金牌|gold/, 铂金会员:/铂金|白金|铂卡|platinum/,
    成人票:/成人|成年|adult/, 学生票:/学生|student/, 儿童票:/儿童|小孩|child/,
    快速通道:/快速|快通|vip|fast/, 保险:/保险|保费|insur/,
    标准间:/标准|standard/, 豪华大床房:/豪华|大床|deluxe/, 行政套房:/行政|套房|suite/,
    含双早:/早餐|双早|早饭|breakfast/, 加床:/加床|额外床|extra.?bed/,
    Young:/young/, Comfortable:/comfortable/, Luxurious:/luxurious/,
  };
  // 每一行依次给出检验点、单选项、勾选项、输入值和预期金额。
  const hotel = ['标准间 豪华大床房 行政套房', '含双早 加床', '晚', [
    ['房费和早餐', 0, [0], 2, 680], ['两项服务', 1, [0,1], 3, 1980],
    ['只留加床', 2, [1], 1, 1030], ['取消所有服务', 0, [], 4, 1120],
    ['换房再算', 1, [0], 2, 1020],
  ]];
  const tickets = ['成人票 学生票 儿童票', key === 'B' ? '快速通道 保险' : '快速通道', '张', [
    ['成人加价', 0, [0], 3, 420], ['取消服务', 0, [], 3, 300],
    ...(key === 'B' ? [
      ['两项服务', 1, [0,1], 2, 190], ['只留保险', 2, [1], 5, 175],
      ['换票型再算', 1, [1], 4, 220],
    ] : [
      ['儿童加价', 2, [0], 2, 140], ['学生票原价', 1, [], 4, 200],
      ['学生加价', 1, [0], 5, 450],
    ]),
  ]];
  const scenarios = {
    P: ['炒饭 炒面', '加蛋 打包', '份', [
      ['基础费用', 0, [], 3, 27], ['每份与每单', 1, [0,1], 3, 45],
      ['取消打包', 1, [0], 2, 28], ['单收打包费', 0, [1], 4, 39],
      ['一份加蛋', 0, [0], 1, 11],
    ]],
    Q: ['普通车 双人车', '头盔', '小时', [
      ['押金和时租', 0, [], 1, 11.5], ['头盔按小时', 1, [0], 3, 43.5],
      ['更换车型', 0, [0], 3, 16], ['取消头盔', 1, [], 2, 38],
      ['多小时租金', 0, [], 5, 17.5],
    ]],
    R: ['市内 跨省', '纸箱 加固', '千克', [
      ['未超首重', 0, [], 0.6, 8], ['超重一点', 0, [], 1.1, 10],
      ['整千克与两项服务', 1, [0,1], 3, 27], ['刚好首重', 1, [0], 1, 15],
      ['续重向上取整', 0, [1], 2.1, 14],
    ]],
    A: ['非会员 白银会员 黄金会员 铂金会员', '', '本', [
      ['白银会员', 1, [], 50, 120], ['小数单价', 3, [], 3, 51.5],
      ['非会员', 0, [], 2, 10], ['黄金会员', 2, [], 7, 37], ['铂金再借', 3, [], 6, 53],
    ]],
    Y: ['Young Comfortable Luxurious', '', '公里', [
      ['小数里程', 1, [], 2.5, 19.5], ['里程不变换车型', 2, [], 2.5, 27.5],
      ['整数里程', 0, [], 4, 19], ['里程变化', 0, [], 1.5, 14],
      ['小数费率', 1, [], 8, 31.6],
    ]],
    B: tickets, 4: tickets, C: hotel, 5: hotel,
  };

  let gui, controls, issue, stopped;
  const enabled = w => w.options?.state !== 'disabled';
  const all = type => controls.filter(w => w.type === type);
  const editable = w => enabled(w) && w.options?.state !== 'readonly';
  const entry = () => all('Entry').find(editable);
  const button = rule => all('Button').find(w => enabled(w) && rule.test(fmt(w.text)));
  const calc = () => button(/计算|计费|报价|结算|确定|提交|消费|金额|费用|算钱|calculate|compute|price|bill|submit|^ok$/)
      || (all('Button').length === 1 && enabled(all('Button')[0]) ? all('Button')[0] : null);
  const main = () => !!gui && gui.loop !== false;
  const find = (type, word) => all(type).find(w => enabled(w) && words[word].test(fmt(w.text)));
  function update(res) {
    gui = res?.gui;
    issue = diagnostic(res);
    stopped = !gui || res.stopped;
    controls = [];
    function collect(list, depth) {
      if (!Array.isArray(list) || depth > 16) return;
      for (const w of list) {
        if (controls.length >= 300) break;
        if (w && typeof w === 'object') {
          controls.push(w);
          collect(w.children, depth+1);
        }
      }
    }
    collect(gui?.children, 0);
    if (all('Entry').filter(editable).length > 1) flag('有多个输入框，评测只填了第一个。');
  }
  function initialError() {
    if (!issue && !stopped) return false;
    add('启动程序', cap, 0, issue || '未检测到窗口。请检查 Tk()、控件布局和 mainloop()。');
    return true;
  }
  async function open() {
    update(await run({code, timeoutMs:2500}));
  }
  async function press(w, input) {
    if (stopped) return false;
    if (!w) {
      issue = '未找到对应控件';
      return false;
    }
    const values = {};
    if (entry()) values[entry().id] = String(input);
    update(await event({id:w.id, kind:'invoke', values, timeoutMs:1600}));
    return !issue && !stopped;
  }
  // 一直留在界面上的价目表、提示文字、输入值等不参与结果比对。
  function snapshot() {
    const labels = new Map();
    const other = new Map();
    for (const w of controls) {
      if (w.type === 'Label' && !w.readonlyText) labels.set(w.id, String(w.text ?? ''));
      if (w.type === 'Entry' && !editable(w)) other.set(w.id, String(w.value ?? ''));
      if (w.readonlyText) other.set(w.id, String(w.text ?? ''));
      if (w.type === 'Listbox' && Array.isArray(w.items)) other.set(w.id,w.items.join('\n'));
    }
    const messages = Array.isArray(gui?.messages) ? gui.messages.map(msg => String(msg[1])).join('\n') : '';
    return {labels,other,messages};
  }
  function changes(before, after) {
    const diff = (old, now) => Array.from(now, ([id,text]) => old.get(id) === text ? '' : text)
      .filter(Boolean).join('\n');
    const labels = diff(before.labels,after.labels);
    const other = [diff(before.other,after.other),after.messages].filter(Boolean).join('\n');
    return {labels,other,full:[labels,other].filter(Boolean).join('\n')};
  }
  // 金额优先取“合计”“应付”等后面的数字。保留小数位，区分数量、里程和单价。
  function numbers(s) {
    const text = String(s).replace(/，/g,'、').normalize('NFKC')
      .replace(/(\d),(?=\d{3}(?:\D|$))/g,'$1');
    return Array.from(text.matchAll(/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g), m => {
      const left = text.slice(Math.max(0,m.index-16),m.index).trim();
      const right = text.slice(m.index+m[0].length).trimStart();
      let rank = 0;
      if (/^(元|块|圆|RMB|CNY)/i.test(right) || /[¥￥]$/.test(left)) rank += 3;
      if (/(应付|应收|总额|合计|总价|费用|运费|总金额|金额|票款|总计|total|cost|fee|bill)[^\d\n]{0,6}$/i.test(left)) rank += 4;
      if (/^(份|小时|千克|公斤|公里|本|张|晚|天|km|kg|门票)/i.test(right)) rank -= 6;
      if (/(单价|押金|每份|每晚|每张|起步价)[^\d\n]{0,4}$/.test(left)) rank -= 4;
      return {value:Number(m[0]),raw:m[0],rank};
    });
  }
  function readBill(text, qty) {
    const vals = numbers(text);
    if (vals.length === 2 && vals.some(v=>v.value===qty)) {
      for (const v of vals) if (v.value === qty && v.rank === 0) v.rank = -1;
    }
    const best = vals.reduce((a,b) => !a || b.rank >= a.rank ? b : a, null);
    if (vals.length > 1 && vals.some(v => v.rank === best.rank && v.value !== best.value)) {
      flag('输出中有多个数字可能是金额，请核对金额的识别结果。');
    }
    return best;
  }
  const matches = (bill,want) => bill != null && Math.abs(bill.value-want) < 1e-6;
  const money = n => (key==='Q' ? n.toFixed(2) : n) + ' 元';
  const note = (input, want, actual) => input + '，应为 ' + money(want) + '。' +
    (issue || (actual ? '界面显示“' + short(actual) + '”。' : '未检测到更新的结果。'));
  function rejectConstant(rows) {
    const values = rows.filter(r => r.ok && r.bill).map(r => r.bill.value);
    if (values.length < 3 || new Set(values).size !== 1) return;
    for (const r of rows) {
      if (!r.priceOK) continue;
      r.priceOK = false;
      r.item.earned = 0;
      r.item.note += '换用不同数据后金额一直相同，偶然命中这一组不计分。';
    }
  }

  await open();
  if (initialError()) return result();

  if (key === '3') {
    const menu = ['红烧肉','番茄炒蛋','宫保鸡丁','鱼香肉丝','麻婆豆腐','青椒土豆丝','糖醋排骨','回锅肉','可乐鸡翅','清蒸鲈鱼'];
    const prices = [15,12,14,14,11,10,16,15,13,18];
    const display = () => button(/菜单|菜谱|显示|查看|menu|show/);
    const order = () => button(/点菜|点餐|加入|添加|选菜|加菜|确认选|add|choose/);
    const submit = () => button(/下单|结算|结账|总价|买单|计费|计算|支付|提交订单|submit|checkout|pay/);
    const needed = ['消息循环','输入框','显示菜单','点菜','下单'];
    const roles = [main(),entry(),display(),order(),submit()];
    const missing = needed.filter((_,i)=>!roles[i]);
    if (roles.slice(2).some(w=>!w) && all('Button').length >= 3) flag('有些按钮的用途无法从文字判断。');
    add('窗口与点餐操作', 2.5, (5-missing.length)/2,
        missing.length ? '未识别到' + missing.join('、') + '。' : '找到序号输入框、菜单、点菜和下单按钮。');

    async function show() {
      const before = snapshot();
      if (!display() || !await press(display(),'')) return '';
      return changes(before,snapshot()).full;
    }
    // 保留分行和单价之间的空格，避免把一行的 15 元与下一行的 2 号连成 152。
    const catalogue = (await show()).normalize('NFKC').replace(/[ \t]+/g,' ');
    const numbered = menu.filter((name,i) => {
      const at = catalogue.indexOf(name);
      if (at < 0) return false;
      const number = catalogue.slice(Math.max(0,at-20),at).match(/(\d+)[^\d]{0,8}$/);
      return number && Number(number[1]) === i + 1;
    }).length;
    const pricesOK = menu.filter((name,i) => {
      const index = catalogue.indexOf(name);
      if (index < 0) return false;
      const from = index + name.length;
      const next = catalogue.slice(from).search(new RegExp(menu.join('|')));
      const row = catalogue.slice(from, next<0 ? from+36 : from+next);
      return numbers(row).some(n=>n.value===prices[i]);
    });
    const nameCount = menu.filter(name=>catalogue.includes(name)).length;
    if (catalogue && nameCount!==10) flag('请核对菜单中未识别的菜名。');
    add('显示菜单和单价', 3, (nameCount===10 ? 0.5 : 0) + (numbered===10 ? 0.5 : 0)
        + (pricesOK.length===10 ? 2 : pricesOK.length>=5 ? 1 : 0),
        issue || '点击显示菜单，应按 1～10 编号。认出 ' + nameCount + ' 道菜，' +
        numbered + ' 道编号正确，' + pricesOK.length + ' 道单价正确。');

    const sequences = [
      ['两份菜合计', [3,5], 25, 2.5], ['重复点同一道菜', [1,1,10], 48, 2.5],
      ['菜单最后一项', [10], 18, 2.5], ['换一组菜', [2,4,6,7,8,9], 80, 1.5],
    ];
    const orders = [];
    for (let i=0; i<sequences.length; i++) {
      const [name, ids, want, score] = sequences[i];
      if (i && !stopped && entry() && order() && submit()) {
        await open();
        if (!stopped) await show();
      }
      const base = snapshot();
      let ok = !stopped && !!entry() && !!order();
      let shown = '';
      let first = false;
      for (const number of ids) {
        if (!ok) break;
        ok = await press(order(),number);
        shown = changes(base,snapshot()).full;
        if (number===3 && shown.includes(menu[2])) first = true;
      }
      if (!i) {
        const both = shown.includes(menu[2]) && shown.includes(menu[4]);
        add('窗口记录已点菜品', 3, (first ? 1 : 0) + (both ? 2 : 0),
            '依次点 3 号和 5 号，应保留宫保鸡丁和麻婆豆腐。' +
            (shown ? '看到“' + short(shown) + '”。' : '未看到新增菜品。'));
        if (shown && !both) flag('请核对窗口中记录的已点菜品。');
      }
      const before = snapshot();
      ok = ok && await press(submit(),entry()?.value ?? '');
      const actual = changes(before,snapshot()).full;
      const bill = readBill(actual);
      const priceOK = ok && matches(bill,want);
      add(name, score, priceOK ? score : 0, note('依次点 ' + ids.join('、') + ' 号后下单',want,actual));
      orders.push({ok,bill,priceOK,item:items[items.length-1]});
      if (stopped) break;
    }
    rejectConstant(orders);
    const remaining = cap - items.reduce((sum,row)=>sum+row.points,0);
    if (remaining>0) add('后续订单', remaining, 0, '窗口已关闭或运行中止，未能继续测试。');
    return result();
  }

  const [types, extras, unit, tests] = scenarios[key];
  const names = types.split(' ');
  const options = extras ? extras.split(' ') : [];
  const radio = i => find('Radiobutton',names[i]);
  const check = i => find('Checkbutton',options[i]);
  const customDefaults = 'PQR'.includes(key);
  const ready = [main(),entry(),calc()];
  const absent = ['消息循环','输入框','计算按钮'].filter((_,i)=>!ready[i]);
  if (!calc() && all('Button').length>1) flag('无法从按钮文字判断哪个负责计算。');
  add('窗口、输入与计算',2,(ready[0]?1:0)+(ready[1]?0.5:0)+(ready[2]?0.5:0),
      absent.length ? '未识别到' + absent.join('、') + '。' : '进入消息循环，能输入数值并点击计算。');
  const missedTypes = names.filter((_,i)=>!radio(i));
  const missedExtras = options.filter((_,i)=>!check(i));
  const omitted = [...missedTypes, ...missedExtras];
  if (all('Radiobutton').length > new Set(names.map((_,i)=>radio(i)).filter(Boolean)).size ||
      all('Checkbutton').length > new Set(options.map((_,i)=>check(i)).filter(Boolean)).size) {
    flag('有些选项的用途无法从文字判断。');
  }
  const selection = (r,checks) => radio(r)?.checked && names.every((_,i)=>i===r || !radio(i)?.checked)
    && options.every((_,i)=>Boolean(check(i)?.checked)===checks.includes(i));
  const defaults = !customDefaults || selection(0, []);
  const picked = () => [...all('Radiobutton'),...all('Checkbutton')].filter(w=>w.checked)
    .map(w=>short(w.text,20)).join('、') || '无';
  const initialChoice = picked();
  const initial = snapshot();
  let exclusive = true;
  const choices = {name:options.length?'单选与附加项':'单选与切换',points:3,earned:0,note:''};
  items.push(choices);
  const results = [];

  for (const [title, index, selected, qty, want] of tests) {
    const input = [names[index],...selected.map(i=>options[i]),qty+' '+unit].join('，');
    const mode = radio(index);
    if (!stopped) issue = '';
    let ok = !stopped && !!entry() && !!calc() && !!mode;
    if (ok && !mode.checked) ok = await press(mode,qty);
    for (let j=0; ok && j<options.length; j++) {
      if (Boolean(check(j)?.checked)!==selected.includes(j)) ok = await press(check(j),qty);
    }
    if (ok && !selection(index,selected)) {
      exclusive = false;
      issue = '实际选中项为' + picked() + '，与要求不符。';
      ok = false;
    }
    const before = snapshot();
    if (ok) ok = await press(calc(),qty);
    const after = snapshot();
    const changed = changes(before,after);
    const panel = changes(initial,after);
    const bill = readBill(changed.labels,qty) || readBill(changed.other,qty);
    const panelBill = bill || readBill(panel.labels,qty) || readBill(panel.other,qty);
    const priceOK = ok && matches(bill,want);
    const visible = [...after.labels.values()].join('\n');
    if (!ok && !issue) issue = stopped ? '窗口已关闭' : !mode ? '无法选择“' + names[index] + '”'
      : !entry() ? '未找到输入框' : '未找到计算按钮';
    if (ok && !changed.full && panel.full) issue = '界面仍显示“' + short(panel.full) + '”。';
    add(title,2,priceOK ? 2 : 0,note(input,want,changed.full));
    results.push({ok,priceOK,detail:panel.labels,visible,bill:panelBill,index,qty,want,input,item:items[items.length-1]});
  }
  rejectConstant(results);
  choices.earned = Math.max(0, 3-omitted.length-(defaults?0:1)-(exclusive?0:1));
  choices.note = [
    omitted.length ? '未识别到' + omitted.join('、') + '。' : '各档选项齐全。',
    defaults ? '' : '打开时应只选' + names[0] + '，实际选中项为' + initialChoice + '。',
    exclusive ? '' : '切换后应只保留一个单选项，复选项应相互独立。',
  ].join('');

  const tested = results.filter(r=>r.ok);
  const fields = [['结果标签', r=>r.detail.trim().length>0]];
  if (key==='P'||key==='R') {
    fields.push([key==='P'?'应付':'运费', r=>r.detail && r.visible.includes(key==='P'?'应付':'运费')],
                ['元', r=>r.detail && r.visible.includes('元')]);
  } else {
    fields.push(['选中类型',r=>words[names[r.index]].test(fmt(r.detail)) ||
                  (r.detail && names.every((name,i)=>words[name].test(fmt(r.visible))===(r.index===i)))],
                ['输入数值',r=>numbers(r.detail).some(n=>n.value===r.qty)]);
    if (key==='Q') fields.push(['金额保留两位小数',r=>/^\d+\.\d{2}$/.test(r.bill?.raw || '')]);
  }
  const omissions = fields.filter(([,checkField])=>!tested.length || !tested.every(checkField));
  if (omissions.some(([name])=>name==='选中类型') && tested.some(r=>r.detail)) flag('请核对结果中的类型名称。');
  const displayPoints = !tested.length ? 0 : Math.max(0,3-omissions.length);
  add('结果信息',3,displayPoints,omissions.length ?
    '没有在每次计算中确认' + omissions.map(([name])=>name).join('、') + '。' :
    '界面上能看到' + fields.map(([name])=>name).join('、') + '。');

  const last = results[results.length-1];
  const before = changes(initial,snapshot());
  let repeated = false, repeatNote = '上一组未能完成，无法复算。';
  if (!stopped && last.ok && calc()) {
    const ok = await press(calc(),last.qty);
    const again = changes(initial,snapshot());
    const bill = readBill(again.labels,last.qty) || readBill(again.other,last.qty);
    repeated = ok && last.priceOK && !!before.full && before.full === again.full && matches(bill,last.want);
    repeatNote = note('保留“' + last.input + '”再点一次',last.want,again.full);
    if (!repeated && ok && last.priceOK && matches(bill,last.want)) flag('重复点击后结果区域发生变化，请检查有无重复累加。');
  }
  const passed = results.filter(x=>x.priceOK).length;
  add('同窗复算',2,(passed>=2 ? 1 : 0)+(repeated ? 1 : 0),
    '同一窗口至少两组正确得 1 分，实际通过 ' + passed + ' 组。末组复算保持正确再得 1 分。' + repeatNote);
  return result();
}
