const sections = [['home','首页','home'],['book','讲义','book'],['practice','自由练习','grid'],['library','试卷库','layers'],['mock','模拟机考','timer'],['lab','代码实验室','term'],['wrong','错题本','wrong']];
function chrome(){
  const active=review()||state.page==='report'?'mock':state.page==='reader'?'book':state.page;
  const brand=logo+'<span>Python AC Plan</span>';
  $('#top').innerHTML=`<div class="wrap topbar">
    ${inExam()?`<div class="brand">${brand}</div><strong>机考模式</strong>`:`<button class="brand" type="button" data-act="start:home" aria-label="Python AC Plan · 回首页" title="回首页">${brand}</button>
      <nav aria-label="主导航">${sections.map(([page,title,ic])=>btn(page==='book'?'book':'page:'+page,title,ic,'nav '+(active===page?'current':''),active===page?'aria-current="page"':'')).join('')}</nav>
      <div class="rightbar">${btn('share','分享','share','primary')}</div>`}
  </div>`;
  $('#footer').innerHTML=`<span class="credit">Python AC Plan　/　LLLeadstars <strong>本网页免费分发</strong></span>
    <span id="save-status">${persistent?'进度仅保存在本浏览器':'当前浏览器无法保存进度'}</span>
    ${inExam()?'':`<div class="foot-links row">${btn('tour','使用指引','compass','link')}${btn('license','关于小灶','info','link')}${btn('erase','清除本地数据','trash','link')}</div>`}`;
}

function pickPage() {
  modal('切换练习卷',`<p>每套卷分别保存进度。</p><div class="menu-list">${codes.map(k=>btn('pick:'+k,
    `<strong>${groupName(k)} · ${papers[k].name}</strong><small>${db.practice[k]?totalFilled(db.practice[k]):0} / 15</small>${icon('right',15)}`,'','rowmenu '+(k===paperKey()?'selected':''))).join('')}</div>`);
}
const sampleSource='样卷整理自老师和同学提供的历年复习资料。';
function cards(exam=false){
  return ['原创练习','样卷'].map((category,i)=>{
    const keys=codes.filter(k=>Boolean(papers[k].doc)===Boolean(i));
    if(!keys.length)return '';
    return `<div class="category"><h2>${category}</h2><span>${keys.length} 套</span></div>
      ${i?`<p class="sample-source">${sampleSource}</p>`:''}
      <div class="cards">${keys.map(k=>{
        const p=papers[k],record=db.practice[k],done=record?totalFilled(record):0;
        const last=db.history.find(t=>t.id===k);
        return `<article class="panel card"><div class="row between"><h3>${p.name}</h3>
          <small>${exam?(last?'已交卷':'90 分钟'):(done?'已答 '+done+' / 15':'15 题')}</small></div>
          <p>${p.detail}</p>
          <div class="card-meta">单选 20　/　填空 45　/　编程 ${valueOf(k,14)} + ${valueOf(k,15)}</div>
          <div class="row wrapline">${exam?btn('prepare:'+k,'开始机考','timer','primary'):btn('pick:'+k,record?.ref?'继续练习':'开始练习','edit','soft')}
          ${!exam&&p.doc?btn('openpaper:'+k,'样卷与答案','open','link'):''}${!exam?btn('prepare:'+k,'机考','timer','link push'):''}</div></article>`;
      }).join('')}</div>`;
  }).join('');
}
function library(){
  return `${hero('试卷库','选一套逐题练，<span class="desktop">或</span>按卷面分值模拟机考。','PAP    /    试卷与解析')}
  <div class="panel finder"><label>${icon('search',21)}<input type="search" data-field="search" aria-label="按题号、考点或题目搜索" placeholder="搜题号、考点或题目，如 #P11、字典、递归" maxlength="90" autocomplete="off"></label>
    <div class="row wrapline">${['全部','单选题','程序填空','GUI 编程','文件读写'].map((label,i)=>btn('filter:'+i,label,'','picker '+(!i?'selected':''))).join('')}</div></div>
  <div id="hits" aria-live="polite"></div><div id="collection">${cards()}
  <div class="source-note">互动版保留样卷的设空位置，题号统一为 1～15。遇到笔误或歧义，题干或解析中会有说明。点「样卷与答案」可对照 PDF 或图文转录。</div>
  <div class="category"><h2>旧题补充</h2><span>图文资料</span></div>
  <div class="cards">${[
    ['PAP 自编卷','填空、成绩文件与简易计算器','pap'],
    ['早期课程样卷','2020–2021 学年第 1 学期','early'],
    ['早期模拟样卷','购物优惠、字符串、窗口与文件','extra']
  ].map(([name,sub,k])=>`<article class="panel card"><h3>${name}</h3><p>${sub}</p><div class="row wrapline">${btn('doc:'+k,k==='pap'?'查看题面':'查看图文与答案','open','soft')}${k==='pap'?btn('doc:answers','查看解析','book','link'):''}</div></article>`).join('')}</div></div>`;
}
function findQuestions(filter){
  const field=$('[data-field="search"]');
  const index=Number(filter??field.dataset.kind??0);
  field.dataset.kind=String(index);
  document.querySelectorAll('.finder button').forEach((b,i)=>{b.classList.toggle('selected',i===index);b.setAttribute('aria-pressed',i===index);});
  const value=field.value.trim().toLowerCase();
  const ref=value.replace(/^#/,'').toUpperCase();
  const specific=valid(ref)||value.startsWith('#');
  const words=value.split(/\s+/);
  const narrow=index||value;
  $('#collection').hidden=!!narrow;
  const hits=$('#hits');
  if(!narrow){hits.innerHTML='';return;}
  const found=[];
  for(const k of codes)papers[k].qs.forEach((q,i)=>{
    const n=i+1,id=k+n,kind=gradeKind(n);
    if(index&&kind!==['','单选题','程序填空','GUI 编程','文件读写'][index])return;
    const sections=q.refs.map(key=>key+' '+guide[key][1]);
    const tags=[groupName(k),papers[k].name,kind,q.title,q.ask,q.code,q.given,q.source,q.target,q.examSource,q.examTarget,q.examScript,q.exampleTarget,...q.tasks||[],...q.options||[],...sections].join(' ').toLowerCase();
    if(specific?id===ref:words.every(s=>tags.includes(s))){
      found.push(btn('gotoRef:'+id,`<span class="hit-title"><small>${label(id)} · ${kind}</small><strong>${h(q.title)}</strong></span><span class="muted small desktop">${h(sections[0])}</span><b>#${id}</b>${icon('right',15)}`,'','hit'));
    }
  });
  hits.innerHTML=`<div class="category"><h2>找到 ${found.length} 道题</h2>${btn('clearsearch','清除筛选','close','link')}</div>
    ${found.length?'<div class="panel">'+found.join('')+'</div>':`<div class="panel empty">${pigSticker('think')}<p>试试“循环”或题卡右下角的题号。</p></div>`}`;
}
const reportLine=t=>{
  const sum=nums=>nums.reduce((total,n)=>total+(score(t,n)??0),0);
  const mc=sum(questionNumbers.slice(0,10)),fill=sum([11,12,13]),code=sum([14,15]),pending=needsMarking(t);
  const max=100-pending.reduce((a,n)=>a+valueOf(t.id,n),0);
  return {mc,fill,code,done:!pending.length,total:mc+fill+code,max,pending};
};
const timeString=t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
function mocks(){
  return `<div class="heading"><div><h1>模拟机考</h1><p>按样卷限时 90 分钟。独立作答，交卷后再查讲义和解析。实际考试以课程通知为准。</p></div>${btn('rules','机考说明','info','border')}</div>
    ${db.history.length?`<section class="panel history"><h3>最近答卷</h3>${db.history.map((t,i)=>{
      const r=reportLine(t);
      return btn('history:'+i,`<strong>${papers[t.id].name}</strong><small>${timeString(t.end)}</small><span>${r.total} / ${r.max} ${r.done?'':'· 待批改'}</span>${icon('right')}`,'','rowmenu');
    }).join('')}</section>`:''}${cards(true)}`;
}
const rules=`<ol class="tasks"><li>选择题 10 × 2 分，程序填空 3 题共 15 空，每空 3 分。两道编程题合计 35 分。</li>
  <li>开始后可以跳题、标记、运行或下载代码。机考中不显示提示、讲义、参考解和推演。</li>
  <li>计时不会因刷新或关掉网页暂停。时间到会交卷。请在同一浏览器、同一个标签页完成。</li>
  <li>交卷后在浏览器中自动运行所交代码。程序填空分空判分，窗口题模拟点击，文件题更换输入。未答项计 0 分。</li>
  <li>网页评测覆盖有限的用例与常用控件，允许人工复核。分项权重仅供练习。练习和机考使用相同题目，作答进度独立。</li>
  <li>本机保留最近 5 份答卷，可下载留存。建议用电脑浏览器完成。</li></ol>`;
function prepare(k){
  modal('开始机考 · '+papers[k].name,`<div class="scoreband">90 分钟　·　100 分　·　GUI ${valueOf(k,14)} 分　文件 ${valueOf(k,15)} 分</div>${rules}
    <div class="row end">${btn('close','再看看','','border')}${btn('begin:'+k,'开始计时','timer','primary')}</div>`);
}
function begin(k){
  const now=Date.now();
  db.exam={...empty(k),ref:k+'1',start:now,deadline:now+90*60000};
  save();state.page='exam';goQuestion(k+'1');
}
function remaining(){
  const secs=Math.max(0,Math.ceil((db.exam.deadline-Date.now())/1000));
  return Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
}
function confirmSubmission(){
  const t=db.exam, open=questionNumbers.filter(n=>!filled(t,n)), flagged=questionNumbers.filter(n=>t.flags[n]);
  confirmBox('确认交卷？',`已答完 ${15-open.length} 题。${open.length?'尚未答完第 '+open.join('、')+' 题。':''}${flagged.length?'已标记第 '+flagged.join('、')+' 题。':''}<br>交卷后保留答卷和代码，无法修改原答案。`,'finish','确认交卷');
}
function finish(timeout=false){
  if(!db.exam)return;
  const t=db.exam;
  t.end=Math.min(Date.now(),t.deadline);t.timeout=timeout;
  for(const n of questionNumbers.slice(0,10))updateWrong(t,n);
  db.exam=null;db.history.unshift(t);db.history.length=Math.min(db.history.length,5);
  state.result=t;if(!save())return;
  switchPage('report');markPaper(t,codeTasks,true);
}
function tick(){
  if(stale||!inExam()||!db.exam)return;
  if(Date.now()>=db.exam.deadline)return finish(true);
  const timer=$('#clock'); if(timer){timer.textContent=remaining();timer.classList.toggle('warn',db.exam.deadline-Date.now()<300000);}
}
function report(){
  const t=state.result,{mc,fill,code,total,max,done,pending}=reportLine(t);
  const flagged=codeTasks.filter(n=>!adjusted(t,n)&&t.grades?.[n]?.review);
  const cap=nums=>nums.reduce((s,n)=>s+(pending.includes(n)?0:valueOf(t.id,n)),0);
  const missed=questionNumbers.filter(n=>score(t,n)<valueOf(t.id,n)&&score(t,n)!=null);
  const refs=[...new Set(missed.map(n=>papers[t.id].qs[n-1].refs[0]))].slice(0,4);
  return `<div class="heading"><div><h1>${papers[t.id].name} · 成绩单</h1><p>${t.timeout?'时间到，已自动交卷':'已交卷'}　·　用时 ${Math.floor((t.end-t.start)/60000)} 分 ${Math.floor((t.end-t.start)/1000)%60} 秒</p></div>
    <div class="row wrapline">${btn('export','下载答卷','download','border')}${btn('page:mock','机考记录','timer','soft')}</div></div>
    <section class="panel score-grid">
      ${[[done?codeTasks.some(n=>adjusted(t,n))?'复核后总分':'自动评分':'已批改合计',total,max],['单选题',mc,20],['程序填空',fill,cap([11,12,13])],['综合编程',code,cap([14,15])]].map(([label,points,full])=>`<div><small>${label}</small><h2>${full?points+' <span>/ '+full+'</span>':'待批改'}</h2></div>`).join('')}
    </section>
    ${!done?alertNote('第 '+pending.join('、')+' 题尚未批改，暂不计入总分。'+btn('resume','继续批改','retry','link')):''}
    ${flagged.length?alertNote('建议检查第 '+flagged.join('、')+' 题的评测记录。'+btn('review:'+flagged[0],'去复核','arrow','link')):''}
    <p class="muted small assessment-note">点击题目查看得分依据与测试结果。有限测试无法覆盖所有写法，练习评分仅供参考。</p>
    <div class="category"><h2>逐题复盘</h2><span>点击查看解析</span></div>
    <div class="panel history">${questionNumbers.map(n=>{
      const value=score(t,n),cap=valueOf(t.id,n);
      return btn('review:'+n,`<b>${String(n).padStart(2,'0')}</b><strong>${h(papers[t.id].qs[n-1].title)}${adjustLabel(t,n)?' <small>'+adjustLabel(t,n)+'</small>':''}</strong><span class="${value===cap?'good':'warn'}">${value===null?'待批改':value+' / '+cap}</span>${icon('right')}`,'','rowmenu');
    }).join('')}</div>
    ${refs.length?`<div class="category"><h2>建议回看</h2></div><div class="row wrapline">${refs.map(ref=>btn('guide:'+ref,ref+' '+guide[ref][1],'book','border')).join('')}</div>`:''}`;
}
function exportPaper(){
  const t=state.result,p=papers[t.id],r=reportLine(t);
  const body=questionNumbers.map(n=>{
    const q=p.qs[n-1],a=t.answers[n];
    const answer=n<=10?(ABC[a]||'未答'):n<=13?assembled(q,a):a||'未答';
    const key=n<=10?ABC[q.correct]:n<=13?assembled(q,null,true):q.solution;
    return `${n}. ${q.title}（${score(t,n)??'待批改'} / ${valueOf(t.id,n)}）\n${q.ask}\n${(q.options||q.tasks||[]).map((s,i)=>(q.options?ABC[i]:i+1)+'. '+s).join('\n')}\n${q.options?q.code||'':q.given||''}\n我的答案\n${answer}\n${resultText(t,n)}\n\n参考答案\n${key}\n${q.why||q.blanks.map((b,i)=>i+1+'. '+b[1]).join('\n')}\n`;
  }).join('\n');
  download('PAP-'+p.name+'-答卷.txt',`${p.name}  ${r.total}/${r.max}  ${r.done?'练习评分':'有题待批改'}\n${new Date(t.end).toLocaleString()}\n\n${body}`);
}
const wrongKinds=['全部',...[1,11,14,15].map(gradeKind)];
function wrongs(){
  const flagged=state.tab==='flags',kind=state.wrongKind||0;
  const flags=Object.values(db.practice).flatMap(t=>Object.keys(t.flags).filter(n=>t.flags[n]).map(n=>t.id+n));
  const refs=flagged?flags:Object.keys(db.wrong).sort((a,b)=>db.wrong[b]-db.wrong[a]);
  const groups=wrongKinds.map((name,i)=>i?refs.filter(ref=>gradeKind(num(ref))===name):refs);
  const list=groups[kind],emptyLabel=flagged?'还没有标记的练习':'现在没有待复习的题';
  return `<div class="heading"><div><h1>错题本</h1><p>未得满分的题会留在这里，重新答对后自动移出。机考错题可回看最近五份答卷中的原作答。</p></div></div>
    <div class="row filters" role="group" aria-label="题目来源">${btn('tab:all','待复习 '+Object.keys(db.wrong).length,'wrong',flagged?'border':'primary',`aria-pressed="${!flagged}"`)}
      ${btn('tab:flags','练习标记 '+flags.length,'flag',flagged?'primary':'border',`aria-pressed="${flagged}"`)}</div>
    <div class="row wrapline wrong-filters" role="group" aria-label="按题型筛选">${wrongKinds.map((name,i)=>
      btn('wrongkind:'+i,`${name} <span>${groups[i].length}</span>`,'','picker '+(kind===i?'selected':''),`aria-pressed="${kind===i}"`)).join('')}</div>
    ${list.length?`<div class="panel history">${list.map(ref=>`<div class="wrong-row row"><div><small>${label(ref)}　·　${gradeKind(num(ref))}</small><h3>${h(qu(ref).title)}</h3></div><div class="row">${btn('inspect:'+ref,'查看','','border')}${btn('redo:'+ref,'重做','retry','soft')}${tiny('remove:'+ref,'close','移出列表')}</div></div>`).join('')}</div>`:
    `<section class="panel empty">${pigSticker(flagged?'read':'yay')}<h2>${kind?`暂无${flagged?'已标记':'待复习'}的${wrongKinds[kind]}`:emptyLabel}</h2>
      ${kind?btn('wrongkind:0','查看全部题型','grid','soft'):
        `<p>做一道填空试试，重复抽到的号码会让循环多跑几次？</p>${btn('gotoRef:P11','去做第 11 题','arrow','primary')}`}</section>`}`;
}


function render(top=true){
  if(stale)return;
  if(box.open)box.close();
  stopRun();
  chrome();
  document.body.dataset.page=state.page;
  screen.innerHTML=({home,book:bookIndex,reader:readingPage,practice:learn,exam:learn,review:learn,library,mock:mocks,lab:labPage,wrong:wrongs,report})[state.page]();
  if(state.page==='reader')attachReader();
  if(state.hint)syncQuestionHint();
  if(top)window.scrollTo(0,0);
}
function switchPage(page){
  if(db.exam&&page!=='exam')return;
  if(page!=='reader'&&page!=='book')state.readOrigin=null;
  if(page==='home')homeAddress();
  state.page=page;
  if(page==='practice')return goQuestion(db.last);
  state.hint=false;state.gapIndex=null;state.activeCase=0;
  render();
}
function goQuestion(ref){
  if(!valid(ref))return;
  state.ref=ref;
  if(!inExam()&&!review()){
    state.page='practice';
    db.last=ref;test().ref=ref;
    if(location.hash||entry!=='home')try{history.replaceState(null,'','#'+ref);}catch{}
  }else if(inExam())db.exam.ref=ref;
  state.hint=false;state.gapIndex=null;state.activeCase=0;
  save();render();
}
function refreshSheet(){
  if($('#sheet'))$('#sheet').innerHTML=sheet(test());
}
function recordAnswer(value){
  if(review())return;
  const t=test(),n=itemNo();
  t.answers[n]=value;
  if(t.checked[n]){
    for(const key of ['checked','scores','verified','grades','errors'])if(t[key])delete t[key][n];
    $('#feedback')?.remove();
    document.querySelectorAll('.gap').forEach(g=>g.classList.remove('ok','bad'));
  }
  invalidate();
  refreshSheet();save();
}
function check(){
  const t=test(),n=itemNo();
  if(inExam()||review())return;
  if(n<=10&&!filled(t,n))return toast('先选出你的答案。');
  if(n>10&&n<=13&&!filled(t,n)){
    return confirmBox('还有空没填','核对时会显示所有空的参考写法。你可以先看提示，也可以直接看解析。','reveal','看解析');
  }
  if(n>13&&!filled(t,n))return confirmBox('还没有写代码','也可以先读参考程序，再回到本题尝试自己写。','reveal','看解析');
  reveal();
}
function reveal(){
  const t=test(),n=itemNo();
  if(inExam()||review())return;
  if(n>10)return markPaper(t,[n]);
  t.checked[n]=true;
  updateWrong(t,n);
  save();render(false);$('#feedback')?.scrollIntoView({block:'nearest'});
}
function redo(ref){
  const t=db.practice[ref[0]],n=num(ref);
  if(t){for(const field of ['answers','checked','verified','scores','grades','errors'])if(t[field])delete t[field][n];}
  state.page='practice';goQuestion(ref);
}
function askRedo(ref){
  const existing=db.practice[ref[0]]?.answers[num(ref)];
  if(existing!=null)return confirmBox('重新做这道题？','这会清空此题的自由练习答案，已交卷的机考记录将保留。','clear:'+ref,'开始重做');
  redo(ref);
}
function peer(){
  const k=paperKey(),n=itemNo(),q=current();
  const pairs={A:'3',B:'4',C:'5',3:'A',4:'B',5:'C'};
  const target=pairs[k];
  const matches=[];
  if(target)matches.push(target+('B4'.includes(k)&&[2,3].includes(n)?5-n:n));
  for(const id of codes){
    if(id===k)continue;
    if(n>10)matches.push(id+n);
    else papers[id].qs.slice(0,10).forEach((z,i)=>{if(z.refs.some(s=>q.refs.includes(s)))matches.push(id+(i+1));});
  }
  const preferred={P11:'511',P12:'312',P13:'413',P14:'414',P15:'415',Q11:'B11',Q12:'Y12',Q13:'513',R11:'311',R12:'512',R13:'313'};
  if(valid(preferred[state.ref]))matches.unshift(preferred[state.ref]);
  if(!matches.length){
    for(const id of codes)papers[id].qs.forEach((z,i)=>{
      if(id+(i+1)!==state.ref&&z.refs.some(s=>q.refs.includes(s)))matches.push(id+(i+1));
    });
  }
  if(!matches.length){
    for(const id of codes)papers[id].qs.forEach((z,i)=>{
      if(id+(i+1)!==state.ref&&z.refs.some(s=>q.refs.some(v=>s.split('.')[0]===v.split('.')[0])))matches.push(id+(i+1));
    });
  }
  modal('换一道同类题',`<div class="menu-list">${[...new Set(matches)].slice(0,8).map(ref=>btn('gotoRef:'+ref,`<strong>${h(qu(ref).title)}</strong><small>${label(ref)}</small>${icon('right',15)}`,'','rowmenu')).join('')}</div>`);
}
function share(){
  const target=shareTarget(),currentQ=valid(target);
  const title=currentQ?label(target)+' · '+qu(target).title:state.page==='reader'?readTitle(readKey()):'';
  modal('分享小灶',`<div class="share-file">
    <h3>${icon('file',20)}${h(shareFilename(target))}</h3>
    <p>${title?'打开后直达「'+h(title)+'」。':'把文件发给同学，用浏览器打开就能离线练习。'}</p>
    <div class="row wrapline">${btn('portable','保存小灶 HTML','download','primary')}
      ${currentQ?btn('poster','生成题卡','card','border'):''}${shareURL()?btn('copylink','复制链接','copy','border'):''}</div>
    <p class="small muted">含讲义、7 套样卷、3 套自编卷和 Python 3.9。不会带上你的作答、进度或草稿。转发前请确认资料的分享范围。</p>
  </div>`);
}

const actions={
  ...hubActions,
  ...readingActions,
  wrongkind:i=>{state.wrongKind=Number(i);render(false);$('.wrong-filters [aria-pressed=true]').focus({preventScroll:true});},
  shell:openShell,shellagain:openShell,shellsend:()=>shellSend(),shellstep:()=>shellSend(true),
  shellstop:()=>PAPEngine.stop(),shellfile:i=>download(...state.shell.files[i]),
  shellexport:()=>state.shell.commands.length?download('PAP-交互命令.txt',state.shell.commands.join('\n')+'\n'):toast('还没有执行命令。'),
  sticker:k=>download('PAP-'+(k==='chef'?'厨师长':'满分小猪')+'.png',stickerAssets()[k].blob),
  filter:findQuestions,clearsearch:()=>{const field=$('[data-field="search"]');field.value='';findQuestions(0);field.focus();},
  reload:()=>location.reload(),stopmark:stopMarking,
  resume:()=>markPaper(state.result,needsMarking(state.result),true),
  regrade:()=>markPaper(test(),[itemNo()]),
  close:()=>box.close(),page:startHere,picker:pickPage,pick:k=>goQuestion(db.practice[k]?.ref||k+'1'),
  goto:i=>goQuestion(paperKey()+i),next:()=>goQuestion(paperKey()+(itemNo()%15+1)),
  prev:()=>goQuestion(paperKey()+Math.max(1,itemNo()-1)),
  review:n=>{state.page='review';goQuestion(state.result.id+n);},
  gotoRef:ref=>{state.page='practice';goQuestion(ref);},
  inspect:ref=>{
    const end=state.tab==='all'&&db.wrongFrom[ref];
    const original=end&&db.history.find(t=>t.end===end&&t.id===ref[0]);
    if(original){state.result=original;return actions.review(num(ref));}
    actions.gotoRef(ref);
    if(end)toast('对应的答卷已超出保留范围，已打开自由练习。');
  },
  mobile:()=>modal('切换题目',sheet(test()),'mobile-card'),
  flag:()=>{const t=test();t.flags[itemNo()]=!t.flags[itemNo()];save();refreshSheet();
    const flag=$('.flag');flag.classList.toggle('marked',t.flags[itemNo()]);flag.innerHTML=icon('flag')+(t.flags[itemNo()]?'已标记':'标记');},
  choose:i=>{if(review())return;recordAnswer(Number(i));render(false);$('[data-act="choose:'+i+'"]').focus({preventScroll:true});},
  check,reveal,verify:i=>{
    const t=test(),n=itemNo();t.verified[n]??={};
    if(t.verified[n][i]!=null)delete t.verified[n][i];else t.verified[n][i]=!marksOf(t,n)[i];
    updateWrong(t,n);save();render(false);$('.override').open=true;
  },
  case:i=>{state.activeCase=Number(i);render(false);},retry:()=>askRedo(state.ref),peer,redo:askRedo,clear:redo,
  hint:toggleQuestionHint,gaphint:selectGapHint,
  book,exercise,courselab:courseLab,loadlesson:()=>setLab(state.nextLab),
  savedraft:()=>download('PAP-实验室草稿.py',db.lab.code),
  chefmark:()=>chefMark(),chefshow:()=>chefMark(true),
  chefreset:()=>confirmBox('重新填表？','只清空厨师长练习的变量表。','chefclear','清空重填'),
  chefclear:()=>{delete db.chef;if(!save())return;box.close();$('#chef-inline').innerHTML=chefContent();},
  guide:showGuide,doc:(k,p)=>documentFile(k,p||1),save:k=>documentFile(k,1,true),
  original:()=>actions.openpaper(paperKey()),openpaper:k=>{const [name,p]=papers[k].doc;documentFile(name,p);},
  trace:()=>showTrace(),demo:i=>showTrace(Number(i)),first:()=>showTrace(state.trace.kind),
  step:()=>{const t=state.trace;t.i=(t.i+1)%current().traces[t.kind].steps.length;drawTrace();},
  prevstep:()=>{state.trace.i=Math.max(0,state.trace.i-1);drawTrace();},
  prepare,begin,rules:()=>modal('机考说明',rules),submit:confirmSubmission,finish:()=>finish(),
  history:i=>{state.result=db.history[i];switchPage('report');},report:()=>switchPage('report'),export:exportPaper,
  tab:v=>{state.tab=v;render(false);},remove:ref=>{if(state.tab==='flags')delete db.practice[ref[0]].flags[num(ref)];else{delete db.wrong[ref];delete db.wrongFrom[ref];}save();render(false);},
  share,copylink:()=>{const url=shareURL();if(url)return copy(url);},
  portable,downloadcard:()=>download('PAP-题卡-'+state.ref+'.png',state.card),
  poster:()=>questionPoster(),license:about,runtime:()=>PAPEngine.downloadRuntime()
};
function expired(){if(inExam()&&Date.now()>=db.exam.deadline){tick();return true;}return false;}
box.addEventListener('cancel',event=>{if(box.classList.contains('locked'))event.preventDefault();});
document.addEventListener('click',ev=>{
  const el=ev.target.closest('button[data-act]');
  if(!el||el.disabled||(!stale&&expired()))return;
  ev.preventDefault();
  const [action,...args]=el.dataset.act.split(':');
  if(stale&&action!=='reload'||!stale&&state.job&&action!=='stopmark')return;
  if(Object.hasOwn(actions,action))actions[action](...args);else labActions(action,...args);
});
document.addEventListener('focusin',ev=>{
  const i=ev.target.dataset?.gap;
  if(i!=null&&!inExam())selectGapHint(i);
});
document.addEventListener('input',ev=>{
  const el=ev.target,d=el.dataset;
  if(stale||state.job||expired())return;
  if(d.cell!=null)return chefEdit(el);
  if(d.field==='reading'||d.readinput!=null)return editReading(el);
  if(d.field==='booksearch')return filterBook(el.value);
  if(d.field==='search')return findQuestions();
  if(d.gap!=null){
    const answer=currentAnswer()||['','','','',''];answer[d.gap]=el.value;
    el.style.setProperty('--w',gapWidth(el.value)+'ch');recordAnswer(answer);
  }else if(d.field==='program'||d.field==='lab'){
    el.previousElementSibling.textContent=lineNumbers(el.value);el.previousElementSibling.scrollTop=el.scrollTop;
    if(d.field==='program')recordAnswer(el.value);else{db.lab.code=el.value;invalidate();save();}
  }else if(d.field==='stdin'){db.lab.stdin=el.value;invalidate();save();}
  else if(d.field==='quantity')$('#condition-result').innerHTML=conditionResult(Number(el.value));
  else if(d.vfile!=null){db.lab.files[Object.keys(db.lab.files)[d.vfile]]=el.value;invalidate();save();}
  else if(d.field==='feed'&&$('#engine-out')&&!state.pending){$('#engine-out').innerHTML='<p class="small muted">已修改输入，请重新运行。</p>';}
});
document.addEventListener('change',ev=>{
  const el=ev.target,d=el.dataset;if(stale||state.job||expired())return;
  if(d.field==='score'){
    const t=test(),n=itemNo(); if(el.value==='')delete t.scores[n];else t.scores[n]=Number(el.value);
    updateWrong(t,n);save();render(false);$('.override').open=true;
  }else if(d.field==='trace'){state.trace.i=Number(el.value);drawTrace();$('[data-field="trace"]').focus({preventScroll:true});}
  else if(d.file)importFile(el);
});
document.addEventListener('scroll',e=>{
  if(e.target.matches?.('.python'))e.target.previousElementSibling.scrollTop=e.target.scrollTop;
},true);
document.addEventListener('keydown',e=>{
  if(stale||state.job||e.isComposing||expired())return;
  const el=e.target;
  if(el.dataset.field==='booksearch'&&e.key==='Enter'){
    e.preventDefault();$('#chapter-rows .section-main')?.click();return;
  }
  if(el.dataset.field==='search'&&e.key==='Enter'&&document.querySelectorAll('#hits .hit').length===1){
    e.preventDefault();$('#hits .hit').click();return;
  }
  if(el.dataset.cell&&e.key==='Enter'){
    e.preventDefault();
    const cells=Array.from(el.closest('table').querySelectorAll('[data-cell]'));
    const next=cells[cells.indexOf(el)+1];if(next)next.focus();else chefMark();return;
  }
  if(box.open){
    if(state.shell&&el.dataset.field==='shell'){shellHistory(e);return;}
    if(box.classList.contains('trace')&&!el.matches('input')){
      if(e.key==='ArrowRight')actions.step();else if(e.key==='ArrowLeft')actions.prevstep();
    }
    return;
  }
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){
    if(state.page==='reader'&&el.closest('#practice-pane')&&$('[data-act="readrun"]')){e.preventDefault();return readRun();}
    if($('[data-act="run"]')){e.preventDefault();return launch();}
  }
  if(el.dataset.gap!=null&&e.key==='Enter'){
    e.preventDefault();const next=$('[data-gap="'+(Number(el.dataset.gap)+1)+'"]');
    if(next)next.focus();else if(!inExam())check();return;
  }
  if(el.matches('.python')&&!el.readOnly&&(e.key==='Tab'||e.key==='Enter')&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    const before=el.value.slice(0,el.selectionStart).split('\n').pop();
    const add=e.key==='Tab'?'    ':'\n'+before.match(/^ */)[0]+(before.trimEnd().endsWith(':')?'    ':'');
    e.preventDefault();if(!document.execCommand('insertText',false,add)){
      el.setRangeText(add,el.selectionStart,el.selectionEnd,'end');
      el.dispatchEvent(new Event('input',{bubbles:true}));
    }
  }
});
window.addEventListener('hashchange',()=>{
  if(stale||state.job||db.exam)return;
  const ref=location.hash.slice(1);
  if(valid(ref))actions.gotoRef(ref);
  else if(readTarget(ref))openReading(readTarget(ref),false,'start');
  else if(ref==='home')switchPage('home');
});
document.addEventListener('visibilitychange',tick);
setInterval(tick,1000);
if(!db.exam&&readTarget(initial||entry))openReading(readTarget(initial||entry),false,'start');
else{
  if(!db.exam&&directRef){db.last=state.ref;test().ref=state.ref;}
  render();tick();
}
