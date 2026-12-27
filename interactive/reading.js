/* 章节、归档 PDF 印刷页和 Practice 号分别寻址。原书练习与选做题均保留独立草稿。 */
const lessons=reading.flatMap((chapter,chapterNo)=>chapter.sections.map(section=>({...section,chapter:chapterNo})));
const bySection=new Map(lessons.map(s=>[s.id,s]));
const readTarget=ref=>ref.startsWith('read-')&&bySection.has(ref.slice(5))?ref.slice(5):null;
const sectionById=id=>bySection.get(id)||lessons[0];
const exerciseOf=s=>s.activities.length?exercises[s.activities[0]]:warmups[s.id];
const readKey=()=>sectionById(db.study?.section);
const readDone=s=>Boolean(db.study?.done?.[s.id]);
const doneIn=list=>list.filter(readDone).length;
const readTitle=s=>s.id+'　'+s.title;
const practiceTitle=s=>s.activities[0]==='chef'?'变量表':s.activities.length?'Practice '+s.activities[0]:warmups[s.id]?'选做练习':'';
function readOrigin(){
  if(state.page==='practice'||review()||state.page==='report'){
    state.readOrigin={page:state.page,ref:state.ref,scrollY,hash:location.hash,hint:state.hint,gapIndex:state.gapIndex,activeCase:state.activeCase};
  }else if(!['reader','book'].includes(state.page))state.readOrigin=null;
}
function book(){
  if(db.exam)return;
  if(state.page==='home')dismissTour();
  readOrigin();
  state.chapter=readKey().chapter;
  switchPage('book');
}
function backToQuestion(){
  const origin=state.readOrigin;
  if(!origin)return;
  state.readOrigin=null;state.ref=origin.ref;state.page=origin.page;
  state.hint=origin.hint;state.gapIndex=origin.gapIndex;state.activeCase=origin.activeCase;
  if(origin.hash!==location.hash)try{history.replaceState(null,'',origin.hash||location.pathname+location.search);}catch{}
  render(false);window.scrollTo(0,origin.scrollY);
}
function readBack(){
  const origin=state.readOrigin;
  if(!origin)return '';
  return btn('readback',origin.page==='report'?'返回成绩单':'回到第 '+num(origin.ref)+' 题','back','soft');
}
function bookIndex(){
  const selected=readKey(),count=doneIn(lessons);
  return `<div class="heading book-head"><div><h1>PAP 讲义</h1><p>共 ${reading.length} 章 · ${lessons.length} 节。阅读进度会自动保存，练习可以稍后再做。</p></div>
    <div class="row wrapline">${readBack()}${btn('doc:book:2','原版 PDF','open','border')}${btn('save:book','保存 PDF','download','border')}</div></div>
    <section class="book-start panel"><div class="row">
      <span class="book-badge">${icon('book',25)}</span>
      <div><small>${db.study?.section?'上次读到':'建议从这里开始'}</small><h3>${h(readTitle(selected))}</h3></div></div>
      <div class="book-meter"><span>已学完 ${count} / ${lessons.length} 节</span><progress max="${lessons.length}" value="${count}"></progress></div>
      ${btn('read:'+selected.id,(db.study?.section?'继续阅读':'开始阅读')+' '+icon('arrow',17),'','primary')}</section>
    <div class="book-columns"><section class="chapter-box panel">
      <div class="row between"><h3>章节目录</h3><small class="count-label">完成 / 总节数</small>
        <small class="mobile-progress">已学完 ${count} / ${lessons.length} 节</small></div>
      ${reading.map((c,i)=>btn('chapter:'+i,
        `<span>${String(i).padStart(2,'0')}</span><b>${h(c.title)}</b><small>${doneIn(c.sections)}/${c.sections.length}</small>`,'','chapter-btn',`aria-pressed="${state.chapter===i}"`)).join('')}
    </section>
    <section class="panel contents">
      <div class="toc-controls row between wrapline"><h2 id="chapter-name">${chapterLabel()}</h2>
        <label class="toc-search">${icon('search',17)}<input data-field="booksearch" type="search" aria-label="查找小节或练习" maxlength="80" placeholder="搜章节、练习或考点" autocomplete="off"></label></div>
      <div id="chapter-rows" aria-live="polite">${bookRows()}</div>
    </section></div>`;
}
const chapterLabel=()=>`<span>Ch.${state.chapter}</span> ${h(reading[state.chapter].title)}`;
function currentBookRow(s){
  const a=s.activities[0],isDone=readDone(s),active=db.study?.section===s.id;
  const info=a==='chef'?'逐格核对 a、b、c':exerciseOf(s)?.title;
  return `<div class="section-row ${active?'reading-now':''}">
    <button type="button" class="section-main" data-act="read:${s.id}">
      <span class="section-id">${s.id}</span>
      <span><b>${h(s.title)}</b>${isDone?`<small class="done">${icon('checkCircle',14)}已学完</small>`:active?'<small class="last">上次读到</small>':''}
        ${a?`<small class="activity-desc">${h(info)}</small>`:''}</span>
    </button>
    ${info?btn('activity:'+s.id,practiceTitle(s),a?'edit':'choice','activity-link '+(a?'original':''),`title="做练习 · ${h(info)}"`):''}
    ${btn('doc:book:'+(s.page+1),'p.'+s.page,'','link paper-page',`aria-label="打开 PDF 第 ${s.page} 页"`)}
    ${tiny('read:'+s.id,'right','阅读 '+h(readTitle(s)))}
  </div>`;
}
let searchTexts;
function bookRows(query=''){
  if(!query)return reading[state.chapter].sections.map(currentBookRow).join('');
  searchTexts??=lessons.map(s=>{
    const source=document.createElement('template');source.innerHTML=s.html;
    return [s.id,reading[s.chapter].title,s.title,practiceTitle(s),exerciseOf(s)?.title,source.content.textContent].join(' ').toLowerCase();
  });
  const terms=query.toLowerCase().split(/\s+/);
  const hits=lessons.filter((s,i)=>terms.every(key=>searchTexts[i].includes(key)));
  // 精确节号优先，其次是对应的 Practice 或标题，最后才是正文中提到的词。
  const q=query.toLowerCase();
  const rank=s=>s.id===q?0:practiceTitle(s).toLowerCase()===q?1:s.title.toLowerCase().includes(q)?2:s.id.startsWith(q+'.')?3:4;
  hits.sort((a,b)=>rank(a)-rank(b));
  return `<div class="row between"><small>找到 ${hits.length} 节</small>${btn('clearbook','清除搜索','close','link')}</div>`+
    (hits.length?hits.map(currentBookRow).join(''):`<p class="toc-empty">试试「递归」「1.3」或「Practice 5.1」。</p>`);
}
function filterBook(query=''){
  const q=query.trim();
  $('#chapter-name').innerHTML=q?'全书搜索':chapterLabel();
  $('#chapter-rows').innerHTML=bookRows(q);
  document.querySelectorAll('.chapter-btn').forEach((el,i)=>el.setAttribute('aria-pressed',String(!q&&state.chapter===i)));
}
function chooseChapter(i){
  state.chapter=Number(i);$('[data-field=booksearch]').value='';filterBook();
  if(matchMedia('(max-width:800px)').matches)$('.contents').scrollIntoView({block:'start'});
}
function getStudy(){
  return db.study??={section:lessons[0].id,done:{},drafts:{},positions:{}};
}
function openReading(id,focus=false,anchor=''){
  if(db.exam||stale)return;
  const s=sectionById(id||db.study?.section);
  if(state.page==='home')dismissTour();
  readOrigin();
  const study=getStudy();
  state.chapter=s.chapter;study.section=s.id;
  if(location.hash||entry!=='home')try{history.replaceState(null,'','#read-'+s.id);}catch{}
  const practice=focus&&!!practiceTitle(s);
  state.readPane=practice?'practice':'text';state.readAnchor=anchor||(practice&&s.activities.length?'activity':'');
  if(!save())return;
  switchPage('reader');
}
function readFromGuide(id){
  const match=bySection.has(id)?id:id.slice(0,id.lastIndexOf('.'));
  openReading(match,false,id);
}
function readMove(offset){
  const next=lessons[lessons.indexOf(readKey())+offset];
  if(next)openReading(next.id);
}
function readProgress(s){
  const done=readDone(s);
  return `<small class="completed-total" role="status">已学完 ${doneIn(lessons)} / ${lessons.length} 节</small>`+
    btn('readmark',done?'已学完':'标记学完',done?'checkCircle':'check',done?'soft done-btn':'border',`aria-pressed="${done}" title="${done?'取消学完标记':'由你决定是否学完本节'}"`);
}
function toggleDone(){
  const study=getStudy(),s=readKey();
  if(readDone(s))delete study.done[s.id];else study.done[s.id]=true;
  if(!save())return;
  $('#read-progress').innerHTML=readProgress(s);
  $('#read-progress button').focus({preventScroll:true});
}

function readingPage(){
  const s=readKey(),step=lessons.indexOf(s);
  const practice=practiceTitle(s),optional=!!warmups[s.id];
  const next=step===lessons.length-1?btn('book','回到目录','book','soft'):btn('readnext','下一节 '+icon('arrow',16),'','soft');
  return `<div class="reader-head">
    <div class="row return-actions">${btn('book','讲义目录','layers','border')}${readBack()}
      <span class="crumb">Ch.${s.chapter}　${h(reading[s.chapter].title)}</span></div>
    <div class="row progress-actions">
      <span id="read-progress">${readProgress(s)}</span>
      ${btn('readprev','上一节','left','ghost',step?'':'disabled')}
      ${step===lessons.length-1?btn('book','回目录','layers','primary'):btn('readnext','下一节 '+icon('right',16),'','primary')}
    </div>
    ${practice?`<div class="pane-tabs" role="group" aria-label="切换讲义与练习">
      ${btn('readpane:text','读讲义','book','pane-tab',`aria-pressed="${state.readPane==='text'}"`)}
      ${btn('readpane:practice',optional?'选做练习':'做练习','edit','pane-tab',`aria-pressed="${state.readPane==='practice'}"`)}
    </div>`:''}</div>
    <div class="study-grid ${!practice?'reading-only':optional?'has-optional':s.activities[0]==='chef'?'chef-grid':''}" data-pane="${state.readPane}">
      <article class="panel page-panel" id="text-pane" aria-label="讲义正文">
        <div class="pane-heading row between"><span>${icon('book',18)} 讲义正文</span>
          <div class="row">${optional?btn('readtowork','选做练习','edit','soft optional-open','aria-controls="practice-pane"'):''}
          ${btn('doc:book:'+(s.page+1),'原版 p.'+s.page+' '+icon('open',14),'','link')}</div></div>
        <div class="reader-text" tabindex="0"><h1><span>${s.id}</span> ${h(s.title)}</h1>
          ${s.html}
          <div class="read-bottom row between wrapline">${btn('readtop','回到节首','retry','link')}
            ${practice?btn('readtowork',(optional?'选做练习':'去做本节练习')+' '+icon('arrow',15),'',optional?'link':'soft'):''}
            ${s.activities.length?'':next}</div>
        </div>
      </article>
      ${practice?`<section class="panel page-panel" id="practice-pane" aria-label="本节练习">
        <div class="pane-heading row between"><span>${icon('edit',17)} ${practice}</span>
          ${optional?btn('closewarm','收起练习','close','link'):btn('locate','定位原题','search','link')}</div>
        <div class="read-practice" tabindex="0">${readPractice(s)}</div>
      </section>`:''}
    </div>`;
}
function readDraft(s=readKey()){
  const saved=db.study?.drafts?.[s.id]||{},p=exerciseOf(s);
  return {...saved,code:saved.code??p.code,stdin:saved.stdin??p.stdin,files:{...p.files,...saved.files}};
}
function quizControls(s){
  const p=exerciseOf(s),d=readDraft(s),checked=d.checked,ok=d.choice===p.correct;
  const short=p.options.every(x=>x.length<=8);
  return `<div class="read-options ${short?'short':''}" role="group" aria-label="单选题">
    ${p.options.map((option,i)=>btn('warmchoose:'+i,`<b>${ABC[i]}</b><span>${h(option)}</span>`,'',
      'read-option'+(d.choice===i?' selected':'')+(checked?(i===p.correct?' right':i===d.choice?' missed':''):''),
      `aria-pressed="${i===d.choice}"`)).join('')}</div>
    <div class="row wrapline check-quiz">${btn('warmcheck','核对答案','checkCircle','soft',d.choice==null||checked?'disabled':'')}
    <small>${p.code?'按原始代码作答':'单选 · 选一项'}</small></div>
    <div role="status">${checked?`<div class="quiz-feedback ${ok?'correct':'incorrect'}"><strong>${icon(ok?'checkCircle':'hint',17)} ${ok?'答对了！':'再想想，正确答案是 '+ABC[p.correct]+'。'}</strong><p>${h(p.why)}</p></div>`:''}</div>`;
}
function changeChoice(i){
  const s=readKey(),p=warmups[s.id];
  if(!p)return;
  const d=getStudy().drafts[s.id]??={};
  if(i!=null){d.choice=Number(i);d.checked=false;}
  else if(d.choice!=null)d.checked=true;
  if(!save())return;
  $('#quiz').innerHTML=quizControls(s);
  if(i!=null)$('#quiz [aria-pressed=true]').focus({preventScroll:true});
  else $('.quiz-feedback').scrollIntoView({block:'nearest'});
}
function readPractice(s){
  if(s.activities[0]==='chef')return `<div class="row chef-instruction">${pigSticker('read')}<div><h2>厨师长练习</h2><small>${chefCells().length} 个空 · 逐句跟踪变量</small></div>
    ${btn('expandchef','大表格','open','link push','aria-pressed="false"')}</div><div id="chef-inline">${chefContent()}</div>`;
  const p=exerciseOf(s),d=readDraft(s),warm=!!p.options;
  const lines=clamp(d.code.split('\n').length+(warm?0:1),s.chapter===8&&!warm?8:2,12);
  const files=Object.entries(d.files);
  const solution=warm?'':`<details class="read-solution"><summary>查看附录解析与参考程序</summary>
    <div class="answer-note">${p.notes}</div>
    ${p.solutionListed?'':`<div class="runnable"><h4>完整可运行示例</h4>${codeBlock(p.solution)}</div>`}
    <div class="row wrapline">${btn('readrefcode','运行参考程序','run','soft')}
    ${btn('doc:book:'+(p.answerPage+1),'附录 p.'+p.answerPage,'open','link')}</div></details>`;
  return `<h2>${h(p.title)}</h2><p class="activity-prompt">${h(p.summary||p.prompt)}</p>
    ${p.code?`<div class="reading-editor" style="--lines:${lines}">
      <div class="row between edit-note"><small>${warm?'试着改一改':'我的代码'} · Python 3.9</small>
        <div class="row">${/_{6,}/.test(p.code)?btn('nextblank','下一空','blank','link'):''}${tiny('readcopy','copy','复制我的代码')}${tiny('readsave','download','下载我的代码')}${tiny('readreset','retry','重置本节练习')}</div></div>
      ${editor(d.code,false,'reading')}</div>`:''}
    ${warm?`<div id="quiz">${quizControls(s)}</div>`:''}
    ${p.code?`<details class="read-input" ${p.stdin||files.length||d.stdin?'open':''}><summary>标准输入${files.length?'与文件':''}</summary>
      <label>每次 input() 读取一行<textarea data-readinput="stdin" class="stdin" spellcheck="false" maxlength="20000" aria-label="本节标准输入" rows="${clamp(d.stdin.split('\n').length,1,4)}" placeholder="一行一个输入">\n${h(d.stdin)}</textarea></label>
      ${files.map(([name,text],i)=>`<label>${h(name)}<textarea data-readinput="${i}" class="stdin" maxlength="100000" rows="4" spellcheck="false">\n${h(text)}</textarea></label>`).join('')}</details>
      <div class="row wrapline read-commands">${btn('readrun','运行代码','run','primary','title="Ctrl + Enter"')}
        ${btn('readlab','送到实验室','term','link')}<small class="push">Ctrl + Enter</small>
      </div><div id="work" aria-live="polite"></div>${solution}`:
      `<div class="row end">${btn('readreset','重做本节','retry','link')}</div>`}`;
}
function editReading(el){
  const s=readKey(),d=getStudy().drafts[s.id]??={};
  if(el.dataset.field==='reading'){
    el.previousElementSibling.textContent=lineNumbers(el.value);
    el.previousElementSibling.scrollTop=el.scrollTop;
    d.code=el.value;
    el.closest('.reading-editor').style.setProperty('--lines',clamp(el.value.split('\n').length+(warmups[s.id]?0:1),s.chapter===8&&!warmups[s.id]?8:2,12));
  }else if(el.dataset.readinput==='stdin')d.stdin=el.value;
  else{
    d.files??={};
    d.files[Object.keys(exerciseOf(s).files)[Number(el.dataset.readinput)]]=el.value;
  }
  invalidate();save();
}
function readingParams(ref=false){
  const s=readKey(),p=exerciseOf(s),d=readDraft(s);
  return {code:ref?p.solution:d.code,stdin:d.stdin,files:d.files,echo:'prompt'};
}
function selectBlank(){
  const el=$('[data-field=reading]'),blanks=[...el.value.matchAll(/_{6,}/g)];
  if(!blanks.length)return toast('已没有下划线空位，可以运行检查了。');
  const next=blanks.find(m=>m.index>=el.selectionEnd)||blanks[0];
  el.focus();el.setSelectionRange(next.index,next.index+next[0].length);
  const line=el.value.slice(0,next.index).split('\n').length-1;
  el.scrollTop=Math.max(0,(line-2)*parseFloat(getComputedStyle(el).lineHeight));
}
function readRun(ref=false){
  const params=readingParams(ref);
  if(!params.code.trim()){toast('先写几行 Python。');$('.python')?.focus();return;}
  if(!ref&&params.code===exerciseOf(readKey()).code&&/_{6,}/.test(params.code)){
    selectBlank();toast('先把练习里的下划线换成代码。');return;
  }
  stopRun();
  state.trial={reading:true,params,ref,resp:null};
  $('#work').innerHTML=`<section class="console"><div class="row between console-head">
      <h3>${icon('term')}${ref?'参考程序输出':'运行结果'}</h3>${tiny('dismiss','close','收起输出')}</div>
      <div id="engine-out"></div><div class="row" id="runbar"></div></section>`;
  runTrial();showReadResult();
}
function showReadResult(){
  const pane=$('.read-practice'),work=$('#work');
  if(pane&&work&&pane.clientHeight){
    const panel=pane.getBoundingClientRect(),result=work.getBoundingClientRect();
    pane.scrollTop+=Math.min(result.top-panel.top-12,Math.max(0,result.bottom-panel.bottom+15));
  }
}
function sendReading(){
  const s=readKey(),next={...readingParams(),label:practiceTitle(s)+' · '+exerciseOf(s).title};
  if(s.activities.length)next.lesson=s.activities[0];
  if(!db.lab||(!db.lab.code.trim()&&!db.lab.stdin&&!Object.keys(db.lab.files).length))return setLab(next);
  state.nextLab=next;
  modal('送到代码实验室？',`<p>将替换实验室现有的代码、标准输入和输入文件。本节草稿会单独保留。</p>
    <div class="row end wrapline">${btn('close','取消')}${btn('savedraft','下载现有代码','download','border')}${btn('loadlesson','替换草稿','term','primary')}</div>`);
}


function focusPassage(id){
  const pane=$('.reader-text');
  const target=id==='activity'?pane.querySelector('[data-activity]'):
    [...pane.querySelectorAll('h3,h4')].find(h=>h.textContent.trim().split(/\s/)[0]===id);
  if(target)pane.scrollTop+=target.getBoundingClientRect().top-pane.getBoundingClientRect().top-18;
  else pane.scrollTop=0;
}
function restorePassage(){
  const pane=$('.reader-text');
  if(!pane?.clientHeight)return;
  if(state.readAnchor){
    focusPassage(state.readAnchor);state.readAnchor='';
  }else{
    const pos=getStudy().positions[readKey().id]||0;
    pane.scrollTop=Math.round(pos*(pane.scrollHeight-pane.clientHeight));
  }
}
function switchPane(key){
  const grid=$('.study-grid'),old=grid.dataset.pane;
  if(key==='practice'&&!practiceTitle(readKey()))return;
  const pane=$('.reader-text'),scrollMax=pane.scrollHeight-pane.clientHeight;
  const ratio=scrollMax>0?pane.scrollTop/scrollMax:0;
  grid.dataset.pane=state.readPane=key;
  if(old!==key&&grid.classList.contains('has-optional')&&matchMedia('(min-width:901px)').matches){
    pane.scrollTop=Math.round(ratio*(pane.scrollHeight-pane.clientHeight));
  }
  document.querySelectorAll('.pane-tab').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.act==='readpane:'+key)));
  if(old!=='text'&&key==='text'&&state.readAnchor)restorePassage();
}
function expandChef(force){
  const grid=$('.chef-grid');
  if(!grid)return;
  const enabled=grid.classList.toggle('enlarged',force??!grid.classList.contains('enlarged'));
  const btn=$('[data-act="expandchef"]');
  btn.innerHTML=icon(enabled?'book':'open')+(enabled?'对照讲义':'大表格');
  btn.setAttribute('aria-pressed',String(enabled));
}
let scrollSave;
function attachReader(){
  const pane=$('.reader-text'),id=readKey().id;
  colorSources(screen);
  restorePassage();
  pane.addEventListener('scroll',()=>{
    const max=pane.scrollHeight-pane.clientHeight;
    if(stale||state.page!=='reader'||id!==readKey().id||!pane.clientHeight||max<1)return;
    getStudy().positions[id]=clamp(pane.scrollTop/max,0,1);
    clearTimeout(scrollSave);scrollSave=setTimeout(()=>{scrollSave=null;save();},250);
  },{passive:true});
}
function colorSources(parent){
  for(const source of parent.querySelectorAll('pre.source')){
    source.tabIndex=0;
    if(source.dataset.lang!=='text'){
      const code=source.querySelector('code');
      code.innerHTML=paint(code.textContent);
    }
  }
}
window.addEventListener('pagehide',()=>{if(scrollSave&&!stale)save();});
function resetRead(){
  const s=readKey();
  delete getStudy().drafts[s.id];
  if(!save())return;
  stopRun();box.close();
  const pane=$('.read-practice');
  pane.innerHTML=readPractice(s);colorSources(pane);pane.scrollTop=0;
}
const readingActions={
  chapter:chooseChapter,clearbook:()=>{const field=$('[data-field=booksearch]');field.value='';filterBook();field.focus();},
  read:id=>openReading(id),activity:id=>openReading(id,true),readref:readFromGuide,readback:backToQuestion,
  readnext:()=>readMove(1),readprev:()=>readMove(-1),readmark:toggleDone,
  readpane:switchPane,readtop:()=>{$('.reader-text').scrollTop=0;},
  readtowork:()=>{switchPane('practice');$('.read-practice').focus({preventScroll:true});},
  closewarm:()=>{switchPane('text');$('.reader-text').focus({preventScroll:true});},
  locate:()=>{expandChef(false);switchPane('text');focusPassage('activity');$('.reader-text').focus({preventScroll:true});},
  expandchef:()=>expandChef(),warmchoose:changeChoice,warmcheck:()=>changeChoice(),
  nextblank:selectBlank,readrun:()=>readRun(),readrefcode:()=>readRun(true),readlab:sendReading,
  readcopy:()=>copy(readDraft().code),readsave:()=>download('PAP-'+readKey().id+'.py',readDraft().code),
  readreset:()=>confirmBox('重置本节练习？','本节的作答、代码和输入会恢复为初始内容。其他小节、学完标记与实验室草稿都会保留。','readclear','重置本节'),
  readclear:resetRead,
};
