/* 首页和首次指引。分享题号、正在计时的机考优先于首页。 */
const welcomeCode='print("你好，Python！")';
const tourSteps=[
  ['讲义与代码','从第 0 章开始读','第一次接触 Python，可以先看讲义。想看看程序怎样运行，点一下「运行」就好。','开始读讲义','read'],
  ['做题与复习','卡住了，拆成几步想','在试卷库按题号或知识点找题。程序填空可以逐行推演，核对后再去错题本重做。','试一道填空','fill'],
  ['模拟机考','留出 90 分钟，独立做一套','机考时会收起提示和解析。交卷后逐题查看评分，程序题还能对照测试结果复核。','选一套卷','mock'],
];
let tourIndex=0,replaying=false;
function homeAddress(){
  if(location.hash||entry!=='home')try{history.replaceState(null,'',entry==='home'?location.pathname+location.search:'#home');}catch{}
}
function tourSample(){
  if(tourIndex===0)return `<div class="try-code"><div class="row between"><span>${icon('term',16)} Python 3.9</span>${btn('trycode','运行','run','demo-run')}</div>
    <pre><code>${paint(welcomeCode)}</code></pre><div class="try-result" role="status"><span>输出</span><samp id="try-result">运行后在这里看结果</samp></div></div>`;
  if(tourIndex===1)return `<div class="try-path">${pigSticker('think')}<div><small>自由练习 · #P11</small><h3>${h(qu('P11').title)}</h3></div>
    <div class="row"><span>看提示</span>${icon('arrow')}<span>逐行推演</span>${icon('arrow')}<span>核对答案</span></div></div>`;
  return `<div class="try-exam"><div class="row between"><strong>${icon('timer')} 90 分钟</strong>15 题 · 100 分</div>
    <div class="score-scale">${['单选 20','填空 45','编程 35'].map(s=>`<span>${s}</span>`).join('')}</div>
    <small>编程包括图形界面和文件读写</small></div>`;
}
function tourPanel(){
  const [,title,desc,go,target]=tourSteps[tourIndex],last=tourIndex===tourSteps.length-1;
  return `<section class="panel tour" aria-label="使用指引">
    <div class="row between tour-top"><div class="row"><span>${icon('compass',17)} 使用指引</span><small>${tourIndex+1} / ${tourSteps.length}</small></div>
      ${btn('tourdismiss','跳过指引 '+icon('close',14),'','link')}</div>
    <div class="tour-body"><div class="tour-copy">
      <div class="tour-tabs" aria-label="指引模块">${tourSteps.map(([name],i)=>btn('tourstep:'+i,name,'','tour-tab',`aria-pressed="${tourIndex===i}"`)).join('')}</div>
      <div aria-live="polite"><h2>${title}</h2><p>${desc}</p></div>
      <div class="row">${btn(last?'tourdismiss':'tourstep:'+(tourIndex+1),last?'完成指引':'下一步 '+icon('right',15),'','primary')}
        ${btn('start:'+target,go+' '+icon('arrow',16),'','ghost')}</div></div>
      ${tourSample()}</div></section>`;
}
function home(){
  const first=replaying||!db.intro;
  const studied=db.study?.section,practiced=db.practice[db.last[0]]?.ref;
  const wrong=Object.keys(db.wrong).length;
  const routes=[
    ['read','book',studied?'继续读讲义':'跟着讲义学',studied?'读到 '+studied+' · '+sectionById(studied).title:'从第 0 章开始，按自己的进度读'],
    ['practice','grid',practiced?'继续练习':'自由练习',practiced?label(db.last):'随时看提示、推演和解析'],
    ['mock','timer','模拟机考','90 分钟 · 15 题 · 100 分'],
  ];
  return `${hero('Python 期末<em>小灶</em>','先自己想，再动手跑。<span class="desktop">卡住了就翻回讲义。</span>')}
    ${first?tourPanel():''}
    <div class="home-heading row between"><h2>${first?'直接开始':'今天学什么？'}</h2>${first?'':btn('tour','再看使用指引','compass','link')}</div>
    <div class="routes">${routes.map(([key,ic,title,detail])=>`<button type="button" class="panel route ${key}" data-act="start:${key}">
      <span class="route-icon">${icon(ic,24)}</span><span><strong>${title}</strong><small>${h(detail)}</small></span>${icon('arrow',19)}</button>`).join('')}</div>
    ${first?'':`<section class="panel shortcuts"><h3>常用工具</h3>${[
      ['library','layers','试卷库',codes.length+' 套卷 · '+codes.length*15+' 道题'],
      ['lab','term','代码实验室',db.lab?'打开我的草稿':'运行 Python 或打开交互窗口'],
      ['wrong','wrong','错题本',wrong?wrong+' 题待复习':'回看错题和标记'],
    ].map(([key,ic,title,text])=>btn('start:'+key,`<b>${title}</b><small>${text}</small>${icon('right',16)}`,ic,'shortcut')).join('')}</section>`}`;
}
function moveTour(n){
  tourIndex=Number(n);
  stopRun();$('.tour').outerHTML=tourPanel();
  $('.tour-tab[aria-pressed="true"]').focus({preventScroll:true});
}
function dismissTour(){
  replaying=false;tourIndex=0;
  if(!db.intro){db.intro=true;save();}
}
function startHere(page){
  if(page!=='home'&&state.page==='home')dismissTour();
  if(page==='read')return openReading();
  if(page==='fill')return goQuestion('P11');
  switchPage(page);
}
async function tryCode(){
  const out=$('#try-result'),b=$('[data-act="trycode"]');
  if(!out||state.pending)return;
  stopRun();const rev=state.revision;
  state.pending=true;b.disabled=true;out.textContent='正在启动 Python…';
  try{
    const res=await PAPEngine.run({code:welcomeCode,stdin:'',files:{}});
    if(rev===state.revision)out.textContent=res.stderr||res.stdout.trim();
  }catch(error){if(rev===state.revision)out.textContent='运行未完成。'+error.message;}
  finally{if(rev===state.revision){state.pending=false;b.disabled=false;}}
}

const projectURL='https://github.com/LLLeadstars/dhu-python-ac-plan';
function outside(url,label,style=''){
  return `<a class="outside ${style}" href="${h(url)}" target="_blank" rel="noopener noreferrer">${label}${icon('open',14)}</a>`;
}
const licenses={
  pyodide:['Pyodide 0.19.1','浏览器运行环境','MPL 2.0','https://github.com/pyodide/pyodide/tree/0.19.1','Pyodide-0.19.1-LICENSE.txt'],
  cpython:['CPython 3.9.5','Python 解释器','PSF 2.0 等','https://github.com/python/cpython/tree/v3.9.5','CPython-3.9.5-LICENSE.txt'],
  noto:['Noto Emoji','Google 小猪形象','Apache 2.0','https://github.com/googlefonts/noto-emoji','PAP-Noto-Emoji-NOTICE.txt'],
};
function about(pane='letter'){
  const tabs=[['letter','讲义'+postscript.title,'book'],['credits','开源组件与许可','layers']];
  modal('关于小灶',`<div class="about-hero">${pigSticker('read')}<div><h3>Python AC Plan</h3><small>LLLeadstars　·　期末小灶 v2.1</small></div>
      ${outside(projectURL,'GitHub 仓库','repo')}</div>
    <p class="about-copy">配合东华大学 150611《计算思维与人工智能（Python语言）》的复习工具。${sampleSource}计时与评分供练习参考，Tkinter 支持课程常用控件。</p>
    <div class="about-tabs" role="tablist" aria-label="关于小灶">
      ${tabs.map(([id,name,ic])=>btn('abouttab:'+id,h(name),ic,'about-tab',
        `role="tab" id="about-tab-${id}" aria-controls="about-${id}" aria-selected="${id===pane}" tabindex="${id===pane?0:-1}"`)).join('')}
    </div>
    <article class="postscript" role="tabpanel" id="about-letter" aria-labelledby="about-tab-letter" tabindex="0" ${pane==='letter'?'':'hidden'}>
      ${postscript.html}
      <footer>${h(postscript.date)}</footer>
    </article>
    <section role="tabpanel" id="about-credits" aria-labelledby="about-tab-credits" tabindex="0" ${pane==='credits'?'':'hidden'}>
    <p class="small muted">许可原文可离线查阅</p>
    <div class="licenses">${Object.entries(licenses).map(([id,[name,role,license,url]])=>`<div><div>${outside(url,name)}<small>${role}</small></div><span>${license}</span>
      ${btn('notice:'+id,'查看许可 '+icon('right',14),'','link',`aria-label="查看 ${name} 许可"`)}</div>`).join('')}</div>
    <div class="row between wrapline extras"><details class="sticker-shelf"><summary>小猪表情包</summary><p class="small muted">首页使用 Google Noto Emoji 原图。厨师长和满分小猪是参考原图生成的学习表情，均为非官方衍生图。</p>
      <div class="pig-gallery"><div>${pigSticker('read')}${btn('sticker:chef','厨师长','download','link')}</div><div>${pigSticker('yay')}${btn('sticker:ac','满分小猪','download','link')}</div></div></details>
      ${btn('runtime','下载运行包与许可','download','link')}</div>
    <p class="small muted local-note">进度和最近 5 份机考答卷只存在当前浏览器。移动文件、换浏览器或清除数据后，可能无法找回。</p>
    </section>`,'about about-hub');
  box.querySelector('.about-tabs').addEventListener('keydown',event=>{
    const buttons=[...event.currentTarget.querySelectorAll('[role=tab]')];
    const index=buttons.indexOf(event.target);
    if(index<0)return;
    const next={Home:0,End:buttons.length-1,ArrowLeft:(index+buttons.length-1)%buttons.length,ArrowRight:(index+1)%buttons.length}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    buttons[next].click();
  });
}
function aboutTab(pane){
  const body=box.querySelector('.inside');
  if(!box.classList.contains('about-hub'))return;
  for(const tab of body.querySelectorAll('[role=tab]')){
    const selected=tab.id==='about-tab-'+pane;
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex=selected?0:-1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden=!selected;
    if(selected)tab.focus({preventScroll:true});
  }
  body.scrollTop=0;
}
const noticeText=id=>JSON.parse($('#notice').textContent)[id];
function noticePanel(id){
  const [name,,,url]=licenses[id];
  modal(name+' · 许可与署名',`<div class="row between wrapline">${btn('license:credits','关于小灶','back','link')}${outside(url,'上游项目')}${btn('saveNotice:'+id,'下载原文','download','soft')}</div>
    <pre class="license" tabindex="0">${h(noticeText(id))}</pre>`,'about');
}
function askErase(){
  if(inExam()||stale||db.exam)return;
  const counts=Object.values(db.practice).reduce((s,t)=>s+Object.keys(t.answers).length,0);
  modal('清除本地数据？',`<p>将删除当前浏览器为<strong>期末小灶</strong>保存的记录。清除后无法撤销，建议先下载要留存的答卷或代码。</p>
    <ul class="erase-list">
      <li>讲义阅读位置、随堂练习、厨师长表格和使用指引设置</li>
      <li>自由练习（${counts} 题）、标记和错题（${Object.keys(db.wrong).length} 题）</li>
      <li>机考记录（${db.history.length} 份）、实验室草稿与输入文件</li>
    </ul>
    <p class="small muted">不会删除电脑上的文件，也不会清理其他网站的数据。</p>
    <div class="row end">${btn('close','取消','','border','autofocus')}${btn('eraseconfirmed','确认清除','trash','danger')}</div>`,'erase-dialog');
}
function eraseHere(){
  if(inExam()||stale||db.exam||!box.open||!box.classList.contains('erase-dialog'))return;
  try{
    if(lastSaved!==localStorage.getItem(recordKey))return conflict();
    localStorage.removeItem(recordKey);
  }catch{
    return modal('未能清除本地数据',`<p>浏览器阻止了存储操作。请检查此页面的本地存储权限后再试。</p>${btn('close','知道了','','border')}`);
  }
  stale=true;stopRun();homeAddress();location.reload();
}
const hubActions={
  start:startHere,tour:()=>{tourIndex=0;replaying=true;switchPage('home');},
  tourstep:moveTour,tourdismiss:()=>{dismissTour();switchPage('home');},trycode:tryCode,
  erase:askErase,eraseconfirmed:eraseHere,notice:noticePanel,abouttab:aboutTab,
  saveNotice:id=>download(licenses[id][4],noticeText(id)),
};
