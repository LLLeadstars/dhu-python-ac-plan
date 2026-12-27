const examples={
  start:{label:'从空白开始',code:'',stdin:'',files:{}},
  count:{label:'字典词频',code:`freq = {}
for w in input().lower().split():
    freq[w] = freq.get(w, 0) + 1
print(freq)`,stdin:'Tea rice tea',files:{}},
  random:{label:'随机数与集合',code:`from random import randint
s = set()
while len(s) < 3:
    n = randint(1, 8)
    s.add(n)
    print(n, sorted(s))`,stdin:'',files:{}},
  file:{label:'文件读写',code:`with open("menu.txt", encoding="utf-8") as src:
    total = 0
    for line in src:
        dish, price = line.strip().split(",")
        total += int(price)
        print(dish, price)

with open("bill.txt", "w", encoding="utf-8") as dst:
    dst.write(f"应付 {total} 元\\n")`,stdin:'',files:{'menu.txt':'蛋炒饭,8\n牛肉炒饭,12\n'}},
  gui:{label:'Tkinter 窗口',code:`import tkinter as tk

def hello():
    name = who.get().strip() or "厨师长"
    msg.config(text=f"你好，{name}！")

root = tk.Tk()
root.title("今天谁下厨？")
who = tk.Entry(root)
who.pack()
tk.Button(root, text="打个招呼", command=hello).pack()
msg = tk.Label(root, text="输入名字试试")
msg.pack()
root.mainloop()`,stdin:'',files:{}}
};
const asLab=()=>state.page==='lab';
const fileInput=(ext,name)=>`<input type="file" hidden data-file="${name}" accept="${ext}">`;
function editor(text,locked=false,field='lab'){
  return `<div class="editor"><pre class="lines" aria-hidden="true">${lineNumbers(text)}</pre><textarea class="python" aria-label="Python 代码编辑器" data-field="${field}" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off" wrap="off" maxlength="100000" placeholder="# 在这里写 Python 代码" ${locked?'readonly':''}>\n${h(text)}</textarea></div>`;
}
const lineNumbers=src=>Array.from({length:(src.match(/\n/g)?.length||0)+1},(_,i)=>i+1).join('\n');
function drawFiles(){
  return Object.entries(db.lab.files).map(([name,text],i)=>`<div class="vfile">
    <div class="row between"><strong>${h(name)}</strong><div class="row">${tiny('fetchfile:'+i,'download','保存到本地')}${tiny('removefile:'+i,'close','移除此输入文件')}</div></div>
    <textarea class="stdin" aria-label="${h(name)}" data-vfile="${i}" spellcheck="false" maxlength="100000">\n${h(text)}</textarea></div>`).join('');
}
function labPage(){
  db.lab ||= {...examples.count,files:{}};
  const d=db.lab;
  return `<div class="heading"><div><h1>代码实验室</h1><p>输入和文件都留在浏览器里。每次运行从头开始，输出文件可以下载。</p></div>
    <div class="row wrapline">${btn('shell','交互窗口','term','soft')}${btn('labexamples','切换示例','layers','border')}${btn('import','打开 .py','open','border')}${fileInput('.py','lab')}</div></div>
    <div class="lab-grid"><section class="panel lab">
      <div class="row between"><h3>${icon('code')}${h(d.label||'main.py')}</h3><div class="row">${tiny('copycode','copy','复制代码')}${tiny('py','download','下载代码')}${btn('run','运行','run','primary')}</div></div>
      ${d.lesson&&exercises[d.lesson]?alertNote(h(exercises[d.lesson].prompt)+btn('exercise:'+d.lesson,'回看练习','book','link')):''}
      ${editor(d.code)}<div class="row between muted small"><span>Python 3.9 · WebAssembly</span><span>Ctrl + Enter 运行</span></div>
      <div id="work"><p class="muted run-placeholder">运行结果会显示在这里。</p></div>
    </section>
    <aside><section class="panel lab"><h3>${icon('term')}标准输入</h3>
      <p class="muted small">每次 input() 读一行。用空行结束时，在最后再回车一次。</p>
      <textarea data-field="stdin" class="stdin" placeholder="一行一个输入" aria-label="标准输入" maxlength="20000" spellcheck="false">\n${h(d.stdin)}</textarea>
      <div class="row between file-title"><h3>${icon('file')}输入文件</h3>${tiny('newfile','plus','新建输入文件')}</div>
      <div id="files">${drawFiles()}</div>
      ${btn('importtxt','导入文本文件','open','border full')}${fileInput('.txt,.csv','text')}
      </section><section class="panel lab"><h3>运行说明</h3>
      <p>使用 Python 标准库练习。第三方包和外部网络不可用。文本文件用 UTF-8 和相对路径。</p>
      <p>Tkinter 提供课程常用控件模拟，真实桌面程序请下载到 IDLE 检查。</p>
      ${btn('license:credits','运行环境与许可','info','link')}</section></aside></div>`;
}
function labExamples(){
  modal('切换示例',`<p>选择后替换编辑器、标准输入和输入文件。需要保留的代码可以先下载。</p><div class="menu-list">${Object.entries(examples).map(([k,v])=>btn('example:'+k,v.label+icon('right'),'code','rowmenu')).join('')}</div>`);
}
function setLab(data){
  box.close();db.lab=JSON.parse(JSON.stringify(data));save();switchPage('lab');
}
function freshFile(name,text){
  if(!/^[\p{L}\p{N} _.-]{1,64}\.(?:txt|csv)$/iu.test(name)||name.startsWith('.'))return toast('请输入普通文件名，例如 menu.txt');
  if(Object.hasOwn(db.lab.files,name))return toast('文件同名，请先移除旧文件。');
  if(Object.keys(db.lab.files).length>=8)return toast('最多同时放入 8 个输入文件。');
  invalidate();db.lab.files[name]=text;box.close();save();$('#files').innerHTML=drawFiles();
}
function replaceCode(s,name){
  if(asLab()){db.lab.code=s;db.lab.label=name;delete db.lab.lesson;save();render(false);}
  else{const ta=$('.python');ta.value=s;ta.dispatchEvent(new Event('input',{bubbles:true}));}
}
async function importFile(el) {
  const file=el.files?.[0];if(!file)return;
  el.value='';
  if(file.size>100000)return toast('请选择 100 KB 以内的 UTF-8 文件。');
  const dest=el.dataset.file,route=state.page+state.ref;
  try{
    const text=(new TextDecoder('utf-8',{fatal:true})).decode(await file.arrayBuffer()).replace(/\r\n?/g,'\n');
    if(route!==state.page+state.ref||review())return;
    if(dest==='text')return freshFile(file.name,text);
    if(!file.name.toLowerCase().endsWith('.py'))return toast('请选择 .py 源文件。');
    if($('.python').value.trim()){
      state.incoming=[text,file.name];
      confirmBox('替换编辑区的代码？','当前代码会被导入的文件替换。','replace','替换');
    }else replaceCode(text,file.name);
  }catch {toast('文件读取失败，请检查 UTF-8 编码。');}
}
function stopRun(){
  state.revision++;state.pending=false;
  window.PAPEngine?.stop();
  state.trial=null;
}
function sourceText(ref=false) {
  if(asLab())return db.lab.code;
  const q=current();
  if(itemNo()>13)return ref?q.solution:currentAnswer()||'';
  return itemNo()<=10?q.code:assembled(q,currentAnswer(),ref);
}
function currentFile(){
  return asLab()?(/\.py$/i.test(db.lab.label)?db.lab.label:'main.py'):(current().filename||'PAP-'+state.ref+'.py');
}
function runParams(ref=false){
  const code=sourceText(ref),files={};
  if(asLab())return {code,stdin:db.lab.stdin,files:db.lab.files};
  const q=current(),n=itemNo();
  if(n===15)files[q.source]=q.cases[state.activeCase].input;
  if(n<=10){
    if(state.ref==='R6'&&q.code)files['names.txt']='name\nMei\n';
    return {code,files,stdin:state.ref==='R3'?'2\n3':'',echo:'prompt'};
  }
  const feed=q.demos?.[0];
  return {code,files,stdin:typeof feed==='string'?feed:'',echo:'prompt',draws:Array.isArray(feed)?feed:undefined};
}
function launch(ref=false){
  if(!asLab()&&itemNo()>=11&&itemNo()<=13&&!ref&&!filled(test(),itemNo())){
    toast('请先填完 5 个空再运行。');
    [...document.querySelectorAll('[data-gap]')].find(el=>!el.value.trim())?.focus();
    return;
  }
  const params=runParams(ref);
  if(!params.code.trim()){toast('先写几行代码，或者导入 .py 文件。');$('.python')?.focus();return;}
  stopRun();
  const q=asLab()?{}:current();
  state.trial={params,ref,resp:null};
  $('#work').innerHTML=`<section class="console">
    <div class="row between console-head"><h3>${icon('term')}${asLab()?'运行结果':ref?'参考程序':'我的程序'}</h3>
    <div class="row">${!inExam()&&!asLab()?btn('tolab','在实验室修改','edit','link'):''}${tiny('dismiss','close','收起输出')}</div></div>
    ${q.demos?`<div class="row wrapline demo-choice">${q.demos.map((_,i)=>btn('feed:'+i,i?'数据 2':'数据 1','','picker')).join('')}
      ${params.draws?btn('drawrandom','随机抽取','swap','link'):''}</div>`:''}
    ${!asLab()&&(q.demos||params.stdin)?`<label class="small muted">${params.draws?'指定前几次抽取，空格隔开，留空则随机':'标准输入 · 每行一次 input()'}
      <textarea data-field="feed" class="stdin" maxlength="10000" spellcheck="false">\n${h(params.draws?.join(' ')??params.stdin)}</textarea></label>`:''}
    <div id="engine-out" aria-live="polite"></div>
    <div id="runbar" class="row wrapline"></div></section>`;
  runTrial();
  $('#work').scrollIntoView({block:ref||(!asLab()&&itemNo()>13)?'center':'nearest'});
}
function runBar(){
  const lab=asLab();
  if(!$('#runbar'))return;
  if(state.trial?.reading){
    $('#runbar').innerHTML=state.pending?btn('stop','停止运行','stop','border'):'';
    return;
  }
  for(const input of document.querySelectorAll('.demo-choice .btn,[data-field="feed"]'))input.disabled=state.pending;
  $('#runbar').innerHTML=state.pending?btn('stop','停止运行','stop','border'):
    btn('again','重新运行','retry','soft')+(!lab&&itemNo()>13&&!state.trial?.ref?btn('suite',itemNo()===15?'核对全部样例':'查看操作步骤','checkCircle','border'):'');
}
function compare(actual,want) {
  const norm=x=>String(x).replace(/\r\n?/g,'\n').replace(/\n$/,'');
  if(actual!=null&&norm(actual)===norm(want))return '';
  if(actual==null)return '没有生成目标文件';
  const a=norm(actual).split('\n'),b=norm(want).split('\n');
  const i=Array.from({length:Math.max(a.length,b.length)},(_,j)=>j).find(j=>a[j]!==b[j]);
  const fmt=s=>s==null?'（无此行）':JSON.stringify(s);
  return `第 ${i+1} 行期待 ${fmt(b[i])}，实际 ${fmt(a[i])}`;
}
function judge(res,c,q){
  if(res.stderr)return String(res.stderr).slice(-380);
  const screen=compare(reportMessage(q,res.stdout),reportMessage(q,c.out));
  if(screen)return '屏幕输出 · '+screen;
  if(q.target){const diff=compare(res.files?.[q.target],c.report);if(diff)return q.target+' · '+diff;}
  return '';
}
function renderOutput(res){
  const trial=state.trial, elem=$('#engine-out');
  if(!elem||!trial)return;
  trial.resp=res;
  const files=Object.entries(res.files||{}).filter(([name,value])=>trial.params.files[name]!==value);
  elem.innerHTML=`<div class="row between small muted"><span>标准输出</span><span>${h(res.version?.split(' ')[0]||'Python')}</span></div>
    <pre class="output">${h(res.stdout)||'（无文本输出）'}</pre>
    ${res.stderr?`<pre class="error">${h(res.stderr)}</pre>${String(res.stderr).includes('EOFError')?alertNote('程序还要读取一行。请在标准输入中补足数据，结束录入的空行也需要输入。'):''}`:''}
    <div id="window"></div>
    ${files.map(([name,text],i)=>`<div class="row between"><strong>${h(name)}</strong>${btn('artifact:'+i,'保存','download','link')}</div><pre class="output">${h(text)||'（空文件）'}</pre>`).join('')}
    <div id="case-out"></div>`;
  trial.outputs=files;
  if(res.gui){
    window.PAPTk.render($('#window'),res.gui,async event=>{
      if(state.pending||trial!==state.trial)return;
      const id=state.revision;
      state.pending=true;runBar();
      try{const result=await PAPEngine.event(event);if(id===state.revision)renderOutput(result);}
      catch(e){if(id===state.revision)$('#engine-out').append('回调未完成。'+e.message);}
      finally{if(id===state.revision){state.pending=false;runBar();}}
    });
  }
  if(!asLab()&&!trial.reading&&itemNo()===15&&!res.stderr){
    const q=current(),diff=judge(res,q.cases[state.activeCase],q);
    $('#case-out').innerHTML=`<p class="${diff?'warn':'good'}">${h(diff||'本组样例输出一致')}</p>`;
  }
}
async function runTrial(suite=false){
  const trial=state.trial;if(!trial||state.pending)return;
  const field=$('[data-field="feed"]');
  if(asLab())trial.params=runParams();
  else if(!trial.reading){
    trial.params.code=sourceText(trial.ref);
    if(field){
      if(Array.isArray(current().demos?.[0])){
        const nums=field.value.trim();
        const code=state.ref,limits={P11:[1,8],Q11:[1,6],R11:[2,9],Y11:[0,25],A11:[1,100],311:[1,100],B11:[10,50],411:[10,50],C11:[1,20],511:[1,20]};
        const [lo,hi]=limits[code]||[-Infinity,Infinity];
        const draws=nums?nums.split(/[，,\s]+/).map(Number):[];
        if(draws.some(n=>!Number.isInteger(n)||n<lo||n>hi))return toast(`请输入 ${lo}～${hi} 的整数。`);
        trial.params.draws=draws.length?draws:undefined;
      }else trial.params.stdin=field.value;
    }
  }
  const id=++state.revision,el=$('#engine-out');
  state.pending=true;runBar();trial.resp=null;
  el.innerHTML='<p class="muted busy">正在运行 Python…</p>';
  try{
    if(suite){
      const q=current(),results=[];
      for(const c of q.cases){
        el.innerHTML=`<p class="muted busy">正在核对样例 ${results.length+1} / ${q.cases.length}…</p>`;
        const res=await PAPEngine.run({...trial.params,files:{[q.source]:c.input}});
        if(id!==state.revision)return;
        results.push(judge(res,c,q));
      }
      el.innerHTML=results.map((diff,i)=>`<div class="suite ${diff?'warn':'good'}">${icon(diff?'info':'checkCircle')}<div>${h(q.cases[i].label)} · ${h(diff||'输出一致')}</div></div>`).join('')+
        '<p class="small muted">逐行对照屏幕与指定文件，忽略末尾的一个换行。通过样例不代表程序在所有输入下都正确。</p>';
    }else{
      const res=await PAPEngine.run(trial.params);
      if(id===state.revision){
        renderOutput(res);
        if(trial.reading)showReadResult();
      }
    }
  }catch(e){
    if(id===state.revision)el.innerHTML=`<pre class="error">${h(e.message||String(e))}</pre><p>可下载 .py 在 IDLE 中运行，也可使用新版 Edge 或 Chrome 重新打开本文件。</p>`;
  }finally{if(id===state.revision){state.pending=false;runBar();}}
}
function invalidate(){
  if(!state.trial)return;
  stopRun();const work=$('#work');if(work)work.innerHTML='<p class="muted small">代码或输入已修改，请重新运行。</p>';
}
function labActions(act,arg){
  const work=$('#work');
  switch(act){
    case 'testfiles':return testFiles(arg);
    case 'loadtest':return setLab({code:currentAnswer(),stdin:'',files:test().grades[15].tests[arg],label:currentFile()});
    case 'run':return launch();
    case 'runref':return launch(true);
    case 'again':return runTrial();
    case 'suite':return itemNo()===15?runTrial(true):modal('逐项操作',current().cases.map((_,i)=>example(current(),i)).join(''));
    case 'dismiss':stopRun();work.innerHTML='';break;
    case 'stop':stopRun();work.innerHTML='<p>运行已停止，代码仍在编辑器里。</p>';break;
    case 'feed': {
      const feed=current().demos[arg];$('[data-field="feed"]').value=Array.isArray(feed)?feed.join(' '):feed;
      return runTrial();
    }
    case 'drawrandom':$('[data-field="feed"]').value='';return runTrial();
    case 'artifact':return download(...state.trial.outputs[arg]);
    case 'labexamples':return labExamples();
    case 'example':return setLab(examples[arg]);
    case 'tolab':return confirmBox('送到代码实验室？','将替换实验室当前的草稿。题目里的原答案会保留。','uselab','继续');
    case 'uselab':{
      const {code,stdin,files}=state.trial.params;
      const field=$('[data-field="feed"]');
      return setLab({code,stdin:field&&!Array.isArray(current().demos?.[0])?field.value:stdin,files,label:currentFile()});
    }
    case 'import':return $('[data-file="lab"],[data-file="program"]').click();
    case 'importtxt':return $('[data-file="text"]').click();
    case 'replace':box.close();return replaceCode(...state.incoming);
    case 'newfile':return modal('新建输入文件',`<p>请输入 .txt 或 .csv 文件名。</p><input class="filename" id="fname" value="data.txt"><div class="row end">${btn('add','创建','plus','primary')}</div>`);
    case 'add':invalidate();return freshFile($('#fname').value.trim(),'');
    case 'fetchfile':return download(...Object.entries(db.lab.files)[arg]);
    case 'removefile':return confirmBox('移除这个输入文件？','此操作只移除实验室里的文件内容。','deletefile:'+arg,'移除');
    case 'deletefile':box.close();invalidate();delete db.lab.files[Object.keys(db.lab.files)[arg]];save();$('#files').innerHTML=drawFiles();break;
    case 'source':return download(current().source,current().cases[state.activeCase].input);
    case 'copycode':return copy(sourceText());
    case 'copyref':return copy(sourceText(true));
    case 'copygiven':return copy(current().given);
    case 'py':return download(currentFile(),sourceText());
    case 'savepy':return download('ref-'+currentFile(),sourceText(true));
  }
}
