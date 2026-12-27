/* 统一在独立的浏览器 Python 运行环境里评测。答卷先落盘，评测逐题存档。 */
const codeTasks=[11,12,13,14,15];
const assessed = (t,n)=>Boolean(t.grades?.[n]);
const needsMarking = t=>codeTasks.filter(n=>!assessed(t,n));
const adjusted = (t,n)=>t.scores[n]!=null||Object.keys(t.verified[n]||{}).length>0;
const adjustLabel = (t,n)=>adjusted(t,n)?'已人工复核':t.grades?.[n]?.review?'建议复核':'';
const pointsSum=items=>items.reduce((sum,item)=>sum+item.earned,0);
function noAnswer(n,points){
  const gap=n<=13;
  return {total:0,review:false,marks:gap?Array(5).fill(false):undefined,
    items:Array.from({length:gap?5:1},(_,i)=>({
      name:gap?'第 '+(i+1)+' 空':'未提交程序',earned:0,points:gap?3:points,note:'未作答'
    }))};
}
function checkResult(result,points,gap){
  const items=result?.items;
  if(!Array.isArray(items)||!items.length||items.length>24||
    items.some(i=>!Number.isFinite(i.points)||!Number.isFinite(i.earned)||i.earned<0||i.earned>i.points)||
    Math.abs(items.reduce((a,b)=>a+b.points,0)-points)>0.001||
    (gap&&(items.length!==5||result.marks?.length!==5||items.some((v,i)=>v.earned!==(result.marks[i]?3:0))))){
    throw Error('分项结果不完整，暂未计分。');
  }
  const clean=items.map(i=>({name:String(i.name||'测试').slice(0,80),earned:i.earned,points:i.points,note:String(i.note||'').slice(0,650)}));
  return {items:clean,marks:gap?result.marks.map(Boolean):undefined,review:!!result.review,total:Math.round(pointsSum(clean)*100)/100};
}
async function gradeGaps(q,answers,run){
  const {traces,...problem}=q;
  const source=JSON.parse($('#gap-grader').textContent);
  const payload=JSON.stringify({q:problem,answers:problem.blanks.map((_,i)=>String(answers[i]||'').trim())});
  const code=source+'\nimport json\npayload=json.loads('+JSON.stringify(payload)+')\nprint(json.dumps(pap_grade(payload),ensure_ascii=False))';
  const response=await run({code,timeoutMs:7000});
  if(response.stderr)throw Error(response.stderr.slice(-400));
  try{return JSON.parse(response.stdout);}catch{throw Error('没有收到可读的填空评测结果。');}
}
async function evaluateOne(t,n,job){
  const ref=t.id+n,points=valueOf(t.id,n),q={...qu(ref),points,ref,gradeSeed:t.start||Date.now()},a=t.answers[n];
  const tests=[];
  let timedOut=false;
  if(!filled(t,n)&&!partial(t,n))return noAnswer(n,points);
  async function send(payload,method){
    if(job.cancelled)throw Error('已停止');
    job.runs++;
    const tip=$('#grade-detail');
    if(tip)tip.textContent=n<=13?'把每一空填回程序，换数据验证执行结果。':
      n===14?'检查控件、默认选项和按钮回调 · 第 '+job.runs+' 步':'换一组数据检查屏幕和文件 · 第 '+job.runs+' 次运行';
    if(n===15&&payload.files)tests.push({...payload.files});
    const res=await PAPEngine[method]({timeoutMs:3500,...payload});
    if(job.cancelled)throw Error('已停止');
    if(res.stopped){
      if(n>13&&res.stderr.startsWith('运行超时'))timedOut=true;
      else throw Error(res.stderr||'评测运行被中断。');
    }
    return res;
  }
  const run=p=>send(p,'run'),event=p=>send(p,'event');
  const result=n<=13?await gradeGaps(q,a,run):n===14?await gradeGUI(q,a,run,event):await gradeFile(q,a,run);
  const grade=checkResult(result,points,n<=13);
  if(tests.length)grade.tests=tests;
  if(timedOut)grade.review=true;
  return grade;
}
function stopMarking(){
  if(!state.job)return;
  state.job.cancelled=true;PAPEngine.stop();
}
async function markPaper(t,nums,exam=false){
  if(state.job||stale||inExam())return;
  stopRun();
  const job=state.job={cancelled:false,runs:0};
  t.grades??={};t.errors??={};
  const caption=exam?'正在批改答卷':'正在批改第 '+nums[0]+' 题';
  modal(caption,`<div class="marking"><div class="row">${pigSticker('test')}<div>
    <h3 id="grade-title"></h3><p class="small muted" id="grade-detail" aria-live="polite">准备 Python 3.9…</p>
    </div></div><div class="progress"><i id="grade-progress"></i></div>
    <div class="row between"><span class="muted small">${exam?'已交卷，停止后可继续批改。':'作答已保留。'}</span>${btn('stopmark','停止批改','stop','border')}</div></div>`,'locked');
  try{
    for(const [index,n] of nums.entries()){
      if(job.cancelled)break;
      job.runs=0;
      $('#grade-title').textContent=(exam?'第 '+n+' 题 · ':'')+qu(t.id+n).title;
      $('#grade-progress').style.width=(index+.25)/nums.length*100+'%';
      try{
        const result=await evaluateOne(t,n,job);
        if(job.cancelled)break;
        t.grades[n]=result;
        delete t.errors[n];delete t.verified[n];delete t.scores[n];
        t.checked[n]=true;updateWrong(t,n);
      }catch(error){
        if(job.cancelled)break;
        t.errors[n]=String(error.message||error).slice(-420);
        t.checked[n]=true;
      }finally{PAPEngine.stop();}
      if(!save())break;
    }
  }finally{
    state.job=null;
    if(!stale){
      if(box.open)box.close();
      if(exam){state.result=t;switchPage('report');}
      else{
        render(false);
        const feedback=$('#feedback');
        if(feedback)feedback.scrollIntoView({block:'start'});
        if(job.cancelled)toast('已停止批改，可以再次提交。');
      }
    }
  }
}
function resultText(t,n){
  const g=t.grades?.[n];
  if(!g)return t.errors?.[n]?'未完成批改 · '+t.errors[n]:'';
  const auto='自动评分 '+g.total+' / '+valueOf(t.id,n)+(adjustLabel(t,n)?' · '+adjustLabel(t,n):'');
  return [auto,...g.items.map(v=>v.name+'（'+v.earned+' / '+v.points+'） '+v.note)].join('\n');
}
function markNotes(t,n){
  const g=t.grades?.[n];
  if(!g)return alertNote(`批改尚未完成。${t.errors?.[n]?'<pre class="error">'+h(t.errors[n])+'</pre>':''}${btn('regrade','继续批改','retry','link')}`);
  const notes=[];
  if(g.review)notes.push('部分写法或控件需要进一步核对，请看下方记录。');
  if(adjusted(t,n))notes.push('自动得分 '+g.total+' 分，当前显示复核后的分数。');
  return notes.length?alertNote(notes.join('')):'';
}
function rubric(t,n){
  const g=t.grades?.[n];
  if(!g)return '';
  const cap=valueOf(t.id,n);
  return `<div class="rubric">${g.items.map(v=>`<div class="criterion ${v.earned===v.points?'met':'missed'}">
    <div class="row between"><strong>${h(v.name)}</strong><b class="${v.earned===v.points?'good':'warn'}">${v.earned} / ${v.points}</b></div>
    <p>${h(v.note)}</p></div>`).join('')}</div>
    ${g.tests?.length?`<div class="row wrapline replay"><strong>重跑评测数据</strong>${g.tests.map((_,i)=>btn('testfiles:'+i,'第 '+(i+1)+' 组','term','soft')).join('')}</div>`:''}
    <p class="muted small">${n===14?'检查模拟窗口的实际操作和结果。外观与未支持的控件请用 IDLE 复核。':'检查多组数据下的运行结果和指定文件。'}分项权重用于练习，不代表教师评分细则。</p>
    <details class="override"><summary>人工复核分数</summary>
    <p class="small muted">确认判分有误时，可以调整本题分数。自动评测记录会保留。</p>
    <label>复核得分　<select class="score-select" data-field="score"><option value="">按自动得分（${g.total}）</option>
    ${Array.from({length:cap*2+1},(_,i)=>cap-i/2).map(v=>`<option value="${v}" ${v===t.scores[n]?'selected':''}>${v} / ${cap}</option>`).join('')}</select></label></details>`;
}
function testFiles(i){
  const q=current(),files=test().grades?.[15]?.tests?.[i];if(!files||inExam())return;
  modal('重跑第 '+(Number(i)+1)+' 组评测数据',`<p>可以先看原始文件，或带着你的程序去实验室调试。打开后将替换实验室草稿，保留这道题的作答。</p>
    ${Object.entries(files).map(([name,text])=>`<h4>${h(name)}</h4>${codeBlock(text)}`).join('')}
    <div class="row wrapline end">${btn('close','返回','','border')}${btn('loadtest:'+i,'带入实验室','term','primary')}</div>`);
}
