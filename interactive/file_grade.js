/* 第 15 题只比对真实程序的可见行为。每组都在独立的虚拟目录中运行。
 * 题目要求和样卷不同的地方（命名、是否含等号、输出文件）均按当前题面判定。 */
// 模拟 C 卷的题面要求输出人数，截图另附文件名和句号。试跑与判分接受相同写法。
function reportMessage(q, text){
  if(!q.optionalSaveNotice)return text;
  return String(text).replace(/\r\n?/g,'\n').replace(/\n$/,'')
    .replace(/\n结果已保存至[:：][ \t]*(?:C:[\\/]KS[\\/])?final_report\.txt$/i,'')
    .replace(/名学生数据。$/,'名学生数据');
}
async function gradeFile(q, code, run) {
  const key = q.ref.slice(0, -2);
  const cap = q.points ?? (key === '3' ? 17.5 : 15);
  const grades = key === 'C' || key === '5';
  const skill = key === 'A' || key === '3';
  const overwrite = 'PQR'.includes(key);
  const inFile = grades || key === 'Q';
  const shared = !q.target;
  const price = 'PB4'.includes(key);
  const labels = {
    P: ['逐笔筛选并保持顺序', '每笔销售额', '全部订单合计'],
    Q: ['筛选社团数与保留学号', '每人参加的不同社团数', '全体社团去重'],
    R: ['总评与表达分双条件', '总评与选手编号对应', '全体选手平均分'],
    Y: ['大写 L 与低于 60 分', '姓名、年龄、成绩对应', '所有人的平均成绩']
  };
  const names = labels[key] || (grades ? ['按序写入全部姓名', '四成平时、六成期末', '实际处理人数']
    : skill ? [key === '3' ? '会至少三种武功的人' : '会超过三种武功的人', '每人掌握的武功种数', '全体武功去重']
    : [key === 'B' ? '筛选超过 300 元的水果' : '筛选超过 4000 元的水果', '各品种销售额', '全部水果总额']);
  const points = grades ? [4, 5, 3, 3] : skill ? [4, 4, 5, 2] : overwrite ? [4, 4, 4, 2, 1] : [4, 4, 4, 3];
  const titles = names.concat(skill ? '逐行输出与末行汇总' : key === 'Q' ? '明细文件与显示格式' : '小数位数与输出格式');
  if (overwrite) titles.push('覆盖旧文件');
  // 以 0.5 分为最小单位按比例换算，保留模拟卷 3 的 17.5 分。
  let used = 0;
  const items = titles.map((name, i) => {
    used += points[i];
    const value = x => Math.round(x * cap * 2 / 15) / 2;
    return {name, points: value(used) - value(used - points[i]), earned: 0, note: ''};
  });
  if (!code?.trim()) {
    items.forEach(item => { item.note = '没有提交程序。'; });
    return {items, review: false};
  }

  // 相同卷号和种子可复现。金额只用整数、半元和四分之一元，避开二进制舍入争议。
  const seed = Number.isFinite(q.gradeSeed) ? Math.trunc(q.gradeSeed) : 0;
  const bump = Math.abs(key.charCodeAt(0) * 13 + seed) % 7;
  const testNames = ['临界值与混合记录', '换一批记录', grades ? '只有一人' : '无人达标'];
  const marker = '旧报表，请覆盖';
  const header = q.cases[0].input.split('\n')[0];
  const rows = {
    P: [
      [['青团', 12.5, 8], ['汤包', 13.5, 9], ['凉粉', 1.75, 12], ['鱼面', 8.25, 17]],
      [['米线', 8.75, 13 + bump], ['饺子', 9, 3], ['米线', 11.25, 12], ['点心', 10, 10]],
      [['藕粉', 6.25, 16], ['海带', 2.5, 7]]
    ],
    Q: [
      [['081', '陶艺', '乐团', '陶艺'], ['043', '网球'], ['017', '画社', '乐团', '合唱', '画社']],
      [['20' + bump, '桌游', '电竞', '航模'], ['031', '航模', '摄影'], ['007', '电竞', '电竞']],
      [['025', '跑步', '跑步'], ['076', '曲艺']]
    ],
    R: [
      [['091', 85, 85], ['018', 100, 79], ['006', 89, 80], ['033', 84, 86], ['007', 66, 99]],
      [['22' + bump, 94 + bump, 82], ['002', 81, 91], ['093', 10, 98]],
      [['003', 100, 75], ['019', 81, 84]]
    ],
    Y: [
      [['Lan', 18, 60], ['Luo', 21, 58], ['lime', 22, 48], ['Leo', 19, 0], ['Amy', 20, 50]],
      [['Liu', 18, 55 - bump], ['Mia', 23, 90], ['Lily', 20, 49]],
      [['Lei', 22, 61], ['Joe', 19, 32], ['lotus', 20, 47]]
    ]
  };
  if (grades) rows[key] = [
    [['施云', 100, 0], ['小亭', 0, 100], ['张小舟', 87, 96], ['许晨', 52, 51]],
    [['周然', 88 + bump, 77], ['丁一', 61, 97], ['阿乔', 93, 85]],
    [['沈清', 75, 95]]
  ];
  if (skill) rows[key] = [
    [['白鹤', '太极', '轻功', '剑术'], ['云舒', '针法'], ['清风', '剑术', '拳法', '太极', '飞刀'],
     ['明月', '飞刀', '轻功', '太极', '剑术', '掌法']],
    [['青岚', '刀法', '太极', '弓术', '刀法', '轻功'], ['江遥', '剑术', '剑术', '剑术'],
     ['阿离', '拳法', '阵法', '暗器', '弓术', ...['骑术', '弹指', '飞镖'].slice(0, bump % 4)]],
    [['芷若', '太极', '轻功'], ['素素', '剑术', '太极']]
  ];
  const threshold = {P: 100, B: 300, '4': 4000}[key];
  if (price && key !== 'P') rows[key] = [
    [['蜜橘', threshold / 10, 10], ['梨子', threshold / 5, 5.25], ['红枣', 5, 12], ['白桃', threshold / 10 + 1, 10]],
    [['樱桃', threshold / 4 + bump + 2, 4.5], ['葡萄', 20, 1.25], ['西梅', threshold / 2 + 1, 2]],
    [['山竹', threshold / 10, 10], ['西瓜', 8, 4.5]]
  ];

  function makeCase(records, i) {
    const lines = records.map(([who, ...values]) => who + (skill || key === 'Q' ? ':' : ',') + values.join(','));
    if (price || grades || key === 'R') lines.unshift(header);
    const expected = [];
    const all = new Set();
    let total = 0;
    for (const [who, a, b, ...rest] of records) {
      if (price) {
        const amount = a * b;
        if (amount > threshold) expected.push([who, amount]);
        total += amount;
      } else if (skill || key === 'Q') {
        const distinct = new Set([a, b, ...rest].filter(Boolean));
        distinct.forEach(s => all.add(s));
        if (distinct.size >= (key === 'Q' ? 2 : key === '3' ? 3 : 4)) expected.push([who, distinct.size]);
        total = all.size;
      } else if (grades) {
        expected.push([who, (4 * a + 6 * b) / 10]);
        total++;
      } else if (key === 'R') {
        const grade = (6 * a + 4 * b) / 10;
        if (grade >= 85 && b >= 80) expected.push([who, grade]);
        total += grade;
      } else {
        if (who.startsWith('L') && b < 60) expected.push([who, a, b]);
        total += b;
      }
    }
    if (key === 'Y' || key === 'R') total = Number((total / records.length).toFixed(2));
    const input = lines.join('\n') + (i === 1 ? '\n' : '');
    const files = {[q.source]: input};
    if (overwrite && i === 1) files[q.target] = marker + '\n';
    return {input, files, expected, total};
  }

  const norm = text => (text ?? '').replace(/\r\n?/g, '\n').replace(/\n$/, '');
  const numbers = text => text.match(/[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][-+]?\d+)?/g) || [];
  const fit = (a, b) => a.length === b.length && a.every((v, j) => v === b[j]);
  const view = s => {
    const text = String(s).replace(/\n/g, ' / ');
    return text.length > 125 ? text.slice(0, 122) + '…' : text || '（空）';
  };
  let review = false, sawDetails = false;
  const reports = [], outputs = [];
  for (const [i, records] of rows[key].entries()) {
    const test = makeCase(records, i);
    const res = await run({code, files: test.files, stdin: '', timeoutMs: 2800});
    const {expected, total} = test;
    const failure = String(res.stderr || '').trim();
    const rawFile = q.target ? res.files?.[q.target] : undefined;
    const stale = overwrite && rawFile?.includes(marker);
    // 旧内容单独计分，追加模式不重复扣本轮明细、汇总或格式的分。
    const file = stale ? rawFile.replace(marker + '\n', '') : rawFile;
    const screen = norm(res.stdout);
    const detail = inFile ? norm(file) : screen;
    const summary = inFile || shared ? screen : norm(file);
    const seen = [], parts = [], unidentified = [];
    let invalidFields = false;
    const label = testNames[i] + '，输入「' + view(test.input) + '」';
    const error = failure && view(failure.split('\n').at(-1));
    const check = (pass, want, got, info = label) => ({
      pass: Boolean(pass && !failure), note: info + '，应得「' + view(want) + '」，实际「' + (error || view(got)) + '」。'
    });
    if (res.stopped || /(?:ModuleNotFoundError|ImportError|Unicode\w*Error|NotImplementedError|MemoryError|限制|运行超时|不支持|超出|超过 40 个)/.test(failure)) review = true;
    // 分离姓名、数值、汇总三部分。不限定求解方式，标签与标点另行核对。
    const readLines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
    const detailLines = readLines(detail);
    for (const [j, line] of detailLines.entries()) {
      if (key === 'B' && /超过\s*300/.test(line)) continue;
      if (skill && /3\s*种.*武功/.test(line)) continue;
      const sid = (key === 'Q' || key === 'R') && line.match(/\d+/)?.[0];
      const who = sid || records.find(([name]) => line.includes(name))?.[0];
      const match = records.find(([name]) => who === name || (sid && Number(sid) === Number(name)));
      if (match) {
        const nums = numbers(line.replace(who, ''));
        seen.push({name: match[0], shown: who, nums, line, j});
        if (nums.length !== (key === 'Y' ? 2 : 1)) invalidFields = true;
      } else if (shared && numbers(line).length) {
        parts.push({line, j});
      } else if (numbers(line).length || inFile || !shared) {
        unidentified.push(line);
      }
    }
    if (!shared) {
      for (const line of readLines(summary)) if (numbers(line).length) parts.push({line});
    }
    const sumLine = parts.at(-1)?.line || '';
    const sums = numbers(sumLine);
    const hasTarget = !q.target || file != null;
    const rowOutput = inFile && !hasTarget ? '缺少 ' + q.target : detail;
    const sumOutput = !shared && !inFile && !hasTarget ? '缺少 ' + q.target : sumLine || summary;
    const knownTotal = sums.length === 1 && Math.abs(Number(sums[0]) - total) < (key === 'R' || key === 'Y' ? 0.005 : 1e-7);
    const wantedNames = expected.map(r => r[0]);
    const actualNames = seen.map(r => r.shown);
    // 最后一组无人达标。前两组从未输出过任何明细时，不因碰巧空白而给筛选或排版分。
    if (!failure && seen.length) sawDetails = true;
    const namesOK = fit(wantedNames, actualNames) && (!inFile || hasTarget) && !unidentified.length
      && (expected.length || (sawDetails && knownTotal && parts.length === 1 && (key !== 'Q' || file === '')));
    // 只计符合条件的行。错误地多选一人不会抹掉其他人的数值分，同名记录只能配对一次。
    const pool = seen.slice();
    const valuesOK = expected.every(([who, ...values]) => {
      const idx = pool.findIndex(r => r.name === who && fit(r.nums.map(Number), values));
      if (idx < 0) return false;
      pool.splice(idx, 1);
      return true;
    });
    const target = inFile ? q.target : '屏幕';
    const wantRows = expected.map(r => r.join(' ')).join('\n');
    const wantSum = (price || key === 'Y' || key === 'R') ? total.toFixed(2) : String(total);
    const sumTarget = !inFile && !shared ? q.target : '屏幕';
    const visible = screen + (q.target ? '\n' + q.target + ' ' + (file ?? '未生成') : '');
    if (!failure) outputs.push({label, want: wantRows + '\n' + sumTarget + ' ' + wantSum, visible,
      key: JSON.stringify([screen, norm(file)])});
    const precision = (v, n) => n === 2 ? /^\d+\.\d{2}$/.test(v) : /^\d+\.\d$/.test(v);
    const rowFormat = seen.every(r => {
      const [v] = r.nums;
      if (!v) return false;
      if (price && !precision(v, 2)) return false;
      if ((grades || key === 'R') && !precision(v, 1)) return false;
      if (key === 'Q' && !/^\d+$/.test(v)) return false;
      if (grades) return r.line === r.shown + ': ' + v;
      if ('PQR'.includes(key)) return r.line === r.shown + ' ' + v;
      if (key === '4') return r.line === r.shown + '，销售额：' + v + '元';
      if (key === 'B') return r.line === '水果: ' + r.shown + ', 销售额: ' + v + '元';
      return true;
    });
    let sumFormat = parts.length === 1 && sums.length === 1 && !unidentified.length && !invalidFields;
    const s = sums[0];
    if (price || key === 'R' || key === 'Y') sumFormat &&= precision(s, 2);
    if (key === 'P') sumFormat &&= summary === '合计 ' + s + ' 元';
    // Q、R 题只指定汇总的值，没有限定标签文字。
    if (key === 'R' || key === 'Q') sumFormat &&= readLines(summary).length === 1;
    if (key === 'Q') sumFormat &&= /^\d+$/.test(s) && (expected.length || file === '');
    if (key === '4') sumFormat &&= sumLine === '所有水果总销售额：' + s + '元';
    if (key === 'B') sumFormat &&= sumLine === '所有水果总销售额: ' + s + '元'
      && screen.startsWith('--- 销售额超过300元的水果 ---\n') && screen.includes('-'.repeat(30));
    if (grades) {
      const required = '处理完成，共处理了 ' + s + ' 名学生数据。';
      sumFormat &&= reportMessage(q,summary) === reportMessage(q,required);
    }
    if (shared) sumFormat &&= parts.at(-1)?.j === detailLines.length - 1;
    if (parts.length > 1 || unidentified.length || invalidFields || (!failure && !hasTarget
        && Object.keys(res.files || {}).some(k => k !== q.source))) review = true;
    const formatOK = rowFormat && sumFormat && hasTarget && (seen.length || (!expected.length && sawDetails && knownTotal));
    const guide = skill ? '逐人列姓名和种数，最后一行列总数'
      : key === 'Q' ? '学号 数量，屏幕单列社团总数'
      : grades ? '姓名: 一位小数，屏幕按样例显示人数' + (key === 'C' ? '，文件名提示可省略' : '')
      : key === 'R' ? '编号 一位小数，平均分两位小数'
      : key === 'Y' ? '逐行输出，末行平均成绩两位小数' : '按样例列明细和合计，金额两位小数';
    const values = [
      check(namesOK, target + '名单 ' + (wantedNames.join('、') || '（空）'), actualNames.join('、') || rowOutput),
      expected.length ? check(valuesOK, wantRows, seen.map(r => [r.shown, ...r.nums].join(' ')).join('\n') || rowOutput) : null,
      check(knownTotal, sumTarget + ' ' + wantSum, sumOutput),
      check(formatOK, guide, visible)
    ];
    if (overwrite) values.push(i === 1 ? check(hasTarget && !stale && file.trim().length, q.target + ' 中只保留本次记录',
      rawFile ?? '未生成文件', label + '，原文件里已有“' + marker + '”') : null);
    reports.push(values);
    if (res.stopped || /(?:SyntaxError|IndentationError|TabError|ModuleNotFoundError|ImportError):/.test(failure)) break;
  }
  // 三份文件的正确结果必定不同。固定复述样例不能靠恰好相等的常数拿分。
  if (outputs.length === 3 && outputs.every(x => x.key === outputs[0].key)) {
    const first = outputs[0], last = outputs.at(-1);
    const note = first.label + '，应得「' + view(first.want) + '」。' + last.label + '，应得「' +
      view(last.want) + '」。三组结果始终相同，实际「' + view(first.visible) + '」。';
    items.forEach(item => { item.note = note; });
    return {items, review};
  }
  items.forEach((item, i) => {
    const tests = reports.map(row => row[i]).filter(Boolean);
    if (!tests.length) {
      item.note = '前面的程序未能运行，未验证覆盖写入。';
      return;
    }
    const passed = tests.filter(t => t.pass).length;
    const sample = tests.find(t => !t.pass) || tests[i % tests.length];
    item.earned = Math.round(2 * item.points * passed / tests.length) / 2;
    item.note = passed + '/' + tests.length + ' 组通过。' + sample.note;
  });
  return {items, review};
}
