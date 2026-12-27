function hero(title,desc,eyebrow='东华大学  150611    /    PYTHON 3.9'){
  return `<section class="banner"><div class="hero-text"><div class="eyebrow">${eyebrow}</div>
    <h1>${title}</h1><p>${desc}</p></div>${$('#art').innerHTML}</section>`;
}
function sheet(t){
  const n=itemNo(),p=papers[t.id],done=totalFilled(t);
  const nav=questionNumbers.map(i=>{
    const checked=review()||t.checked[i];
    let mood=checked&&score(t,i)!=null?(score(t,i)===valueOf(t.id,i)?'pass':'miss'):filled(t,i)?'answered':partial(t,i)?'partial':'';
    const mark=t.flags[i]?'已标记':'';
    const status={pass:'正确',miss:'复查',answered:'已答',partial:'部分作答'}[mood]||'未答';
    return `<button data-act="goto:${i}" class="question-no ${mood} ${n===i?'active':''}" title="第 ${i} 题 · ${status} ${mark}" aria-label="第 ${i} 题 ${status} ${mark}" ${n===i?'aria-current="step"':''}>${i}${mark?'<i></i>':''}</button>`;
  });
  return `<section class="panel sheet">
    <div class="row between"><h3>${icon('card',20)}答题卡</h3>${inExam()||review()?`<strong>${p.name}</strong>`:btn('picker',p.name+icon('down',14),'','picker')}</div>
    <div class="progress"><i style="width:${100*done/15}%"></i></div>
    <div class="row between muted small"><span>已答 ${done} / 15 题</span><span>${Object.values(t.flags).filter(Boolean).length} 题已标记</span></div>
    ${[['单选题','20 分',0,10],['程序填空','45 分',10,13],['综合编程','35 分',13,15]].map(([title,pt,l,r],i)=>
      `<div class="slot"><div class="row between"><h4><i class="dot dot${i}"></i>${title}</h4><small>${pt}</small></div><div class="number-grid">${nav.slice(l,r).join('')}</div></div>`).join('')}
    ${inExam()?btn('submit','交卷','checkCircle','primary full'):review()?btn('report','返回成绩单','back','soft full'):''}
  </section>`;
}
function guidePanel(q){
  return `<section class="panel refs"><div class="row between"><h3>${icon('book',20)}回看讲义</h3><small>PAP v2.0</small></div>
    ${q.refs.map(id=>{const [page,title]=guide[id];return `<button data-act="guide:${id}"><span>${id}</span>${title}<small>p.${page} ${icon('right',13)}</small></button>`;}).join('')}
  </section>`;
}
function showGuide(ref){
  const [page,title,text]=guide[ref];
  modal('PAP 讲义 · '+ref,`<h3>${title}</h3><p>${h(text)}</p>
    <p class="muted small">讲义页脚第 ${page} 页，含封面是 PDF 第 ${page+1} 页。</p>
    <div class="row wrapline">${btn('readref:'+ref,'读这一节','book','primary')}${btn('doc:book:'+ (page+1),'打开讲义原页','open','border')}</div>`);
}
function blanks(q,t){
  const n=itemNo(),a=t.answers[n]||[],checked=assessed(t,n)&&(t.checked[n]||review());
  let i=0;
  const rows=q.code.split('\n').map((s,l)=>{
    const fields=s.split('___');
    let line=paint(fields.shift());
    for (const part of fields){
      const val=a[i]||'', status=checked?(earnedGap(t,n,i)?'ok':'bad'):'';
      line+=`<label class="gap ${status}"><span>${i+1}</span><input type="text" value="${h(val)}" data-gap="${i}" aria-label="第 ${i+1} 空" maxlength="160" style="--w:${gapWidth(val)}ch" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" ${review()?'readonly':''}></label>${paint(part)}`;
      i++;
    }
    return `<div class="line"><b>${l+1}</b><code>${line}</code></div>`;
  });
  return `<div class="code-box"><div class="code fill-code">${rows.join('')}</div></div>`;
}
const gapWidth=s=>clamp([...s].reduce((l,c)=>l+(c.charCodeAt(0)>255?2:1),1),8,38);
function single(q,t){
  const n=itemNo(),a=t.answers[n],visible=t.checked[n]||review();
  return `${q.code?codeBlock(q.code):''}<div class="options">${q.options.map((v,i)=>{
    const style=visible&&i===q.correct?'ok':i===a?(visible?'bad':'chosen'):'';
    return `<button class="option ${style}" data-act="choose:${i}" aria-pressed="${a===i}" ${review()?'disabled':''}><b>${ABC[i]}</b><span>${h(v)}</span>${style==='ok'?icon('checkCircle',20):style==='bad'?icon('close',20):''}</button>`;
  }).join('')}</div>`;
}
// 每行交替放说明文字和路径，网页与分享题卡共用题面信息。
function pathRows(q){
  if(!q.source&&!q.examScript)return [];
  const web=q.source?['读取 ',q.source]:['可下载程序 ',q.filename];
  if(q.target)web.push('，写入 ',q.target);
  web.push(q.source?'。网页会自动载入所选样例，使用 UTF-8 编码。':'。');
  const exam=[];
  if(q.examSource)exam.push('按题面指定的路径读写。本卷读取 ',q.examSource);
  if(q.examTarget)exam.push('，写入 ',q.examTarget);
  if(q.exampleTarget)exam.push('。输出只指定文件名 ',q.target,'，样卷解析示例为 ',q.exampleTarget);
  if(q.examScript)exam.push(q.examSource?'。程序保存为 ':'按本卷要求，将程序保存为 ',q.examScript);
  if(exam.length)exam.push('。');
  else exam.push('以当场题面为准。这道自编题的输入和输出文件都在程序所在目录。');
  return [['网页练习',web],['上机考试',exam]];
}
function openExample(source,target){
  const quote=name=>(name.includes('\\')?'r':'')+'"'+name+'"';
  let s=`with open(${quote(source)}, encoding="utf-8") as src:\n    lines = src.readlines()`;
  if(target)s+=`\n\nwith open(${quote(target)}, "w", encoding="utf-8") as dst:\n    dst.write("示例内容\\n")`;
  return `<pre tabindex="0"><code>${paint(s)}</code></pre>`;
}
function pathGuide(q){
  const rows=pathRows(q);
  if(!rows.length)return '';
  const examples=q.source&&!inExam()?`<details class="file-example">
      <summary>${q.target?'查看文件读写示例':'查看打开文件的示例'}</summary>
      <h4>网页练习 · 直接用文件名</h4>${openExample(q.source,q.target)}
      ${q.examSource?`<h4>上机考试 · 按这份样卷举例</h4>${openExample(q.examSource,q.examTarget||q.exampleTarget)}
        <p>引号前加 <code>r</code> 可以保留反斜杠，避免把 <code>\\r</code>、<code>\\f</code> 等当作转义字符。考试时按题面和素材的实际编码调整。</p>`:''}
      ${q.target?'<p><code>"w"</code> 会覆盖旧文件。请把示例内容换成题目要求输出的结果。</p>':''}
    </details>`:'';
  return `<section class="file-guide" aria-label="文件位置与写法">
    ${rows.map(([label,parts])=>`<div class="path-row"><b>${label}</b><span>${parts.map((s,i)=>i%2?`<code>${h(s)}</code>`:h(s)).join('')}</span></div>`).join('')}
    ${examples}</section>`;
}
function problem(q,t){
  const n=itemNo(),choice=n===14,c=state.activeCase;
  return `${pathGuide(q)}<ol class="tasks">${q.tasks.map(task=>`<li>${h(task)}</li>`).join('')}</ol>
    ${q.given?`<details open><summary>题给数据 ${btn('copygiven','复制','copy','link')}</summary>${codeBlock(q.given)}</details>`:''}
    <div class="samples"><div class="case-tabs row wrapline">${q.cases.map((item,i)=>btn('case:'+i,`样例 ${i+1}`,'',i===c?'selected':'ghost')).join('')}
      ${q.source?btn('source',h(q.source),'download','link push'):''}</div>
      ${example(q,c)}
    </div>
    <div class="row wrapline editor-head"><strong>${icon('file')}${h(q.filename)}</strong>
      <div class="row">${review()?'':btn('import','导入 .py','open','link')+fileInput('.py','program')}${btn('py','下载','download','link')}</div></div>
    ${editor(t.answers[n]||'',review(),'program')}
    <p class="small muted">${choice?'网页模拟 Tkinter 常用控件，实际窗口请在 IDLE 复核。':'每次运行会重置临时文件，并载入上方选中的样例。'}${review()?'交卷后的代码只读。':''}</p>`;
}
function example(q,i){
  const sample=q.cases[i];
  return `<div class="example"><div><small>${q.source?'输入文件 · '+h(q.source):'操作'}　·　${h(sample.label)}</small><pre>${h(sample.input)}</pre></div><div><small>${q.source?'屏幕输出':'预期显示'}</small><pre>${h(sample.out)||'（无输出）'}</pre>${q.target?`<small>写入 ${h(q.target)}</small><pre>${h(sample.report)}</pre>`:''}</div></div>`;
}
function questionHint(q){
  if(inExam()||(!q.gapHints&&!q.hint))return '';
  if(!q.gapHints)return `<div id="question-hint" hidden>${alertNote(h(q.hint))}</div>`;
  return `<section class="gap-hints" id="question-hint" hidden aria-label="逐空提示">
    <div class="row wrapline">
      <strong>${icon('hint',17)} 逐空提示</strong>
      <div class="row" role="group" aria-label="选择空位">${q.gapHints.map((_,i)=>btn('gaphint:'+i,String(i+1),'','hint-number',
        `aria-label="第 ${i+1} 空提示" aria-pressed="false"`)).join('')}</div>
    </div>
    <p aria-live="polite" aria-atomic="true"><b id="hint-position"></b><span id="hint-text"></span></p>
  </section>`;
}
// 只更新提示区。保留输入光标、已运行的结果和代码区域的滚动位置。
function syncQuestionHint(){
  const panel=$('#question-hint'),button=$('[data-act="hint"]');
  if(!panel||!button||inExam())return;
  const hints=current().gapHints;
  panel.hidden=!state.hint;
  button.setAttribute('aria-expanded',String(state.hint));
  button.innerHTML=icon('hint')+(state.hint?'收起提示':hints?'逐空提示':'提示');
  if(!hints)return;
  const fields=[...document.querySelectorAll('.fill-code [data-gap]')];
  const i=state.gapIndex??Math.max(0,fields.findIndex(el=>!el.value.trim()));
  fields.forEach((el,j)=>{
    const active=state.hint&&i===j;
    el.closest('.gap').classList.toggle('hinted',active);
    if(active)el.setAttribute('aria-describedby','hint-text');
    else el.removeAttribute('aria-describedby');
  });
  if(!state.hint)return;
  panel.querySelectorAll('.hint-number').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  const line=fields[i].closest('.line').querySelector('b').textContent;
  $('#hint-position').textContent=`第 ${i+1} 空 · 第 ${line} 行`;
  $('#hint-text').textContent=hints[i];
}
function selectGapHint(index){
  const i=Number(index);
  if(inExam()||!current()?.gapHints?.[i])return;
  state.gapIndex=i;
  if(state.hint)syncQuestionHint();
}
function toggleQuestionHint(){
  if(inExam())return;
  state.hint=!state.hint;
  syncQuestionHint();
  if(state.hint)$('#question-hint')?.scrollIntoView({block:'nearest'});
}
function controls(q,t){
  const n=itemNo(),isGap=n>10&&n<=13,program=n>13;
  const nav=n<15?btn('next','下一题'+icon('arrow'),'','next border'):btn(inExam()?'submit':review()?'report':'next',inExam()?'交卷':review()?'成绩单':'回到第 1 题','','border');
  return `<div class="actions row wrapline">
    ${!inExam()&&!review()?btn('check',n<=10?'核对答案':'提交评测','checkCircle','primary'):''}
    ${n>10||q.code?btn('run','运行代码','run',inExam()||review()?'primary':'soft'):''}
    ${!inExam()&&isGap?btn('trace','逐步推演','step','ghost'):''}
    ${!inExam()&&(q.gapHints||q.hint)?btn('hint',q.gapHints?'逐空提示':'提示','hint','ghost','aria-controls="question-hint" aria-expanded="false"'):''}
    <div class="row push">${n>1?tiny('prev','left','上一题'):''}${nav}</div>
  </div>`;
}
function feedback(q,t){
  const n=itemNo(),a=t.answers[n];
  if(inExam()||(!review()&&!t.checked[n]))return '';
  const points=score(t,n),cap=valueOf(t.id,n),g=t.grades?.[n];
  let inner=n>10?markNotes(t,n):`<p>${h(q.why)}</p>`;
  if(n>10&&n<=13){
    inner+=`<div class="explain">${q.blanks.map(([answers,why],i)=>{
      const ok=earnedGap(t,n,i),own=t.verified[n]?.[i]!=null;
      const status=!g?'待批改':own?'已复核':ok?'通过':a?.[i]?.trim()?'未通过':'未填';
      return `<div class="detail"><b class="badge-num ${ok?'ok':g?'bad':''}">${i+1}</b><div>
        <strong class="${ok?'good':g?'warn':''}">${status}${g?' · '+(ok?3:0)+' 分':''}</strong>${a?.[i]?.trim()?`　<code>${h(a[i])}</code>`:''}
        ${g?.items[i].note&&a?.[i]?.trim()?`<span class="autonote">${h(g.items[i].note)}</span>`:''}
        ${answers.some(v=>v!==a?.[i]?.trim())?`<p class="small muted">${ok?'也可填':'参考写法'}　${answers.filter(v=>v!==a?.[i]?.trim()).map(v=>`<code>${h(v)}</code>`).join('、')}</p>`:''}
        <p>${h(why)}</p>
      </div></div>`;
    }).join('')}</div>
    ${q.pairs?'<p class="muted small">有关联的空需要配套填写。导入方式、形参和调用方式要前后一致。</p>':''}
    ${g&&a?.some(v=>v?.trim())?`<details class="override"><summary>评测说明与人工复核</summary>
      <p class="small muted">每空 3 分。将你的答案放回原题，换多组数据验证。有限测试无法覆盖所有合法写法。如果实机验证后有出入，可以逐空调整。</p>
      ${a.map((v,i)=>!v?.trim()?'':`<div class="row between"><span>第 ${i+1} 空　${earnedGap(t,n,i)?3:0} 分</span>${btn('verify:'+i,t.verified[n]?.[i]!=null?'恢复自动评分':marksOf(t,n)[i]?'改判未通过':'改判通过','','link')}</div>`).join('')}
      </details>`:''}`;
  }else if(n>13){
    inner+=rubric(t,n)+`<p>${h(q.why)}</p>`;
    if(['P14','P15'].includes(state.ref))inner+=conditionDemo();
  }
  const title=n<=10?`${points===2?'答对了':a==null?'还没有作答':'再看一眼'} · 答案 ${ABC[q.correct]}`:
    !g?'待批改':n<=13?`${points/3} / 5 空通过`:adjusted(t,n)?'复核结果':'自动评测';
  return `<section class="feedback" id="feedback">
    <div class="row between grade-head"><h3>${pigSticker(cap===points?'yay':'think')}${title}</h3><strong class="${cap===points?'good':'warn'}">${points??'—'} / ${cap} 分</strong></div>
    ${inner}
    ${n>10?`<details class="reference"><summary>完整参考程序</summary>${codeBlock(q.solution||assembled(q,null,true))}
      <div class="row wrapline">${btn('runref','运行参考程序','run','soft')}${btn('savepy','下载参考程序','download','ghost')}${btn('copyref','复制','copy','ghost')}</div></details>`:''}
    <div class="row wrapline finish-actions">${!review()?btn('retry','重做本题','retry','border'):btn('retry','去自由练习重做','retry','border')}
    ${btn('peer','换一道同类题','swap','soft')}${q.refs[0]?btn('guide:'+q.refs[0],'回看讲义','book'):''}</div></section>`;
}
function conditionDemo(){
  const meal=state.ref==='P14';
  return `<div class="condition"><h4>${icon('swap')}换个条件试试</h4><label>${meal?'炒面加蛋并打包，点几份？':'一笔订单的销售额是多少？'}
    <input type="range" min="${meal?1:98}" max="${meal?8:102}" value="${meal?3:100}" data-field="quantity"></label>
    <div id="condition-result">${conditionResult(meal?3:100)}</div></div>`;
}
function conditionResult(v){
  const meal=state.ref==='P14';
  const tests=meal?[['每单收 3 元',`14 × ${v} + 3 = ${14*v+3} 元`],['每份收 3 元',`(14 + 3) × ${v} = ${17*v} 元`]]:
    [['超过 100 元',v>100?'打印':'不打印'],['至少 100 元',v>=100?'打印':'不打印']];
  return `<div class="row wrapline">${tests.map(([a,b],i)=>`<div><small>${i?'换条件':'题目要求'} · ${a}</small><strong>${b}</strong></div>`).join('')}</div>
    <p class="small">${meal?`点 ${v} 份，两种算法相差 ${(v-1)*3} 元。`:`这笔 ${v} 元的订单始终要计入总额。`}</p>`;
}
function learn(){
  const t=test(),n=itemNo(),q=current(),p=papers[t.id];
  const isSimple=n<=10, mark=t.flags[n],lbl=gradeKind(n);
  const showIntro=!inExam()&&!review();
  const head=showIntro?hero('Python 期末<em>小灶</em>','先自己想，再动手跑。<span class="desktop">卡住了就翻回讲义。</span>'):
    `<div class="exam-line row between"><div><strong>${p.name}　/　${inExam()?'模拟机考':'答卷复盘'}</strong>
      <span class="desktop">　${inExam()?'90 分钟 · 100 分':'查看作答与解析'}</span></div>
      ${inExam()?`<div class="row"><strong id="clock">${remaining()}</strong>${btn('submit','交卷','','primary')}</div>`:btn('report','返回成绩单','back','soft')}</div>`;
  return `${head}<div class="layout">
    <article class="panel problem">
      <div class="row between qinfo">
        <div class="row"><span class="kind ${gradeIcon(n)}">${icon(gradeIcon(n),17)}${lbl}</span>
          <span>第 ${n} 题<span class="desktop"> / 15</span></span><i></i><span>${valueOf(t.id,n)} 分</span></div>
        <div class="row">${!review()?btn('flag',mark?'已标记':'标记','flag','flag '+(mark?'marked':'')):''}
        ${!inExam()?tiny('share','share','分享本题'):''}</div></div>
      <h2>${h(q.title)}</h2>
      <p class="ask">${h(q.ask)}</p>
      ${!isSimple&&q.example?`<p class="eg"><span>示例</span>${h(q.example)}</p>`:''}
      ${isSimple?single(q,t):n<=13?blanks(q,t):problem(q,t)}
      ${n>10&&n<=13?`<div class="row between code-foot"><span>${review()?'我的答案':'点击空位填写'}<span class="desktop">　·　${review()?'交卷后只读':'Tab 切换下一空'}</span></span><div class="row">${btn('copycode','复制代码','copy','link')}${btn('py','下载 .py','download','link')}</div></div>`:''}
      ${questionHint(q)}
      ${controls(q,t)}
      <div id="work"></div>
      ${feedback(q,t)}
      ${p.doc?`<p class="footnote">${p.name} · 样卷题号 ${docNum(t.id,n)}　${inExam()?'':btn('original','查看样卷与答案','open','link')}</p>`:''}
    </article>
    <aside><div id="sheet">${sheet(t)}</div>${!inExam()?guidePanel(q):alertNote('答卷保存在此浏览器。关闭页面后，倒计时仍会继续。')}</aside>
  </div><div class="mobile-strip">${btn('mobile',p.name+' · 答题卡 '+n+'/15','card','soft')}${tiny('prev','left','上一题',n===1?'disabled':'')}${tiny('next','right','下一题',n===15?'disabled':'')}</div>`;
}
function showTrace(kind=0){
  state.trace={kind,i:0}; drawTrace();
}
function drawTrace(){
  const q=current(),t=state.trace;
  const {steps,feed}=q.traces[t.kind], step=steps[t.i], [line,vars,out,pos,scope]=step;
  const old=steps[t.i-1]?.[1]||{}, random=Array.isArray(feed);
  let race='';
  if(state.ref==='P11'){
    const done=vars.times?Number(vars.times):0, fixed=feed.slice(0,Math.min(3,done)), running=feed.slice(0,done);
    race=`<div class="race">${[[fixed,'抽 3 次',fixed.length===3],[running,'集齐 3 个',new Set(running).size===3]].map(([draws,label,end])=>
      `<div><strong>${label}</strong><span>${[...new Set(draws)].map(x=>`<b>${x}</b>`).join('')||'—'}</span><small>${draws.length} 次 · ${end?'已停':'继续'}</small></div>`).join('')}</div>
      <p class="muted small">每轮在次数更新后对比。${done===3&&t.kind===0?'第 3 次结束，只有两个不同的号码。右边还要再抽一次。':done>=4?'第 4 次才集齐了三个不同的号码。':'重复的号码也计入抽取次数。'}</p>`;
  }
  const source=assembled(q,null,true);
  modal('逐步推演 · 参考程序',`<div class="row between"><div class="row">
    ${q.traces.map((_,i)=>btn('demo:'+i,i?'换组数据':'第一组','','picker '+(t.kind===i?'selected':''))).join('')}</div>
    <span class="small muted">第 ${t.i+1} / ${steps.length} 步</span></div>
    <div class="sample-feed">${random?'抽取顺序':'输入'}　${(random?feed:feed.replace(/\n$/,'').split('\n')).map((s,i)=>`<code class="${i<pos?'used':''}">${h(s===''?'↵':s)}</code>`).join(' ')}</div>
    <div class="trace-grid">${codeBlock(source,line)}
    <div><h4>第 ${line} 行执行后 ${scope?'· '+h(scope):''}</h4>
      <dl>${Object.entries(vars).map(([k,v])=>`<div class="${old[k]!==v?'changed':''}"><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join('')||'<span class="small muted">还没有数据变量</span>'}</dl>
      <h4>屏幕输出</h4><pre>${h(out)||'—'}</pre>
    </div></div>${race}
    <div class="trace-nav">${tiny('first','retry','回到开头')}${btn('prevstep','上一步','left','border',t.i===0?'disabled':'')}
    <input type="range" min="0" max="${steps.length-1}" value="${t.i}" aria-label="选择推演步骤" data-field="trace">
    ${btn('step',t.i===steps.length-1?'重看':'下一步',t.i===steps.length-1?'retry':'step','primary')}</div>`,'wide trace');
  const block=$('#pop .code'),hot=block.querySelector('.live');
  block.scrollTop=hot.offsetTop-block.offsetTop-block.clientHeight*.42;
}
