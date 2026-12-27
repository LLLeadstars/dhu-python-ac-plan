/* 一次打开对应一个独立的 Worker。输入只在按执行后送入 Python。 */
function closeShell(){
  if(!state.shell)return;
  state.shell=null;PAPEngine.stop();
}
function openShell(){
  if(!asLab()||inExam())return;
  closeShell();
  if(state.trial){stopRun();$('#work').innerHTML='<p class="muted small">已打开独立交互窗口。需要查看原程序时请重新运行。</p>';}
  state.shell={fresh:true,busy:false,commands:[],cursor:0,draft:'',next:0};
  modal('Python 交互窗口',`<div class="row between wrapline">
    <span class="small muted">本窗口保留变量和文件，关闭后清空。编辑器里的草稿不变。</span>
    <div class="row">${btn('shellexport','保存命令','download','link')}${btn('shellagain','重置','retry','link')}</div></div>
    <div class="shell-grid"><div class="shell-left">
      <div id="shell-log" role="log" tabindex="0"><div class="shell-welcome">Python 3.9　/　PAP<br>试试输入 3 + 5，或者运行右侧讲义示例。</div></div>
      <label class="shell-line"><b>&gt;&gt;&gt;</b><textarea aria-label="交互命令" data-field="shell" rows="2" maxlength="10000" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="输入 Python 语句或表达式" spellcheck="false"></textarea></label>
      <div class="row between wrapline"><span class="small muted">Enter 执行，Shift + Enter 换行，↑ ↓ 调出历史</span><span id="shell-controls">${btn('shellsend','执行','run','primary')}</span></div>
      <details><summary>本次 input() 的输入</summary><textarea class="stdin" data-field="shellin" aria-label="本次标准输入" placeholder="按行填写，只用于这次执行" maxlength="12000"></textarea></details>
      <div id="shell-win"></div>
    </div><div class="shell-side">
      <h4>${icon('book')}1.3　厨师长练习</h4><p>每次执行一行，观察变量的变化。</p>
      <div id="lesson-next"></div>
      <h4>本次变量</h4><dl id="shell-vars"><small>还没有变量</small></dl>
      <div id="shell-files"></div>
    </div></div>`,'wide repl-dialog');
  shellLesson();$('[data-field="shell"]').focus();
}
function shellLesson(){
  const s=state.shell;
  $('#lesson-next').innerHTML=s.next>=chef.length?
    `<div class="small good">${icon('checkCircle')} 7 条语句已执行完毕</div>`:
    `<code>${paint(chef[s.next][0])}</code>${btn('shellstep','执行第 '+(s.next+1)+' 行','step','soft full',s.busy?'disabled':'')}`;
}
function shellAppend(text,cls=''){
  const log=$('#shell-log'),el=document.createElement('pre');
  el.className=cls;el.textContent=text;log.append(el);
  while(log.children.length>140)log.firstElementChild.remove();
  log.scrollTop=log.scrollHeight;
}
function shellHistory(ev){
  const s=state.shell,field=ev.target;
  if(!s||s.busy||field.dataset.field!=='shell')return;
  if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();return shellSend();}
  if(['ArrowUp','ArrowDown'].includes(ev.key)&&!ev.altKey&&!ev.ctrlKey&&!ev.shiftKey){
    if(ev.key==='ArrowUp'&&field.value.slice(0,field.selectionStart).includes('\n'))return;
    if(ev.key==='ArrowDown'&&field.value.slice(field.selectionEnd).includes('\n'))return;
    ev.preventDefault();
    if(s.cursor===s.commands.length)s.draft=field.value;
    s.cursor=clamp(s.cursor+(ev.key==='ArrowUp'?-1:1),0,s.commands.length);
    field.value=s.commands[s.cursor]??s.draft;field.selectionStart=field.selectionEnd=field.value.length;
  }
}
async function shellSend(step=false,event=null){
  const s=state.shell;
  if(!s||s.busy||step&&s.next>=chef.length)return;
  const field=$('[data-field="shell"]'),stdin=$('[data-field="shellin"]');
  let code=step?chef[s.next][0]:field.value;
  if(!event){
    if(!code.trim()){field.focus();return;}
    if(/^\s*>>>/.test(code))code=code.replace(/^(?:>>>|\.\.\.) ?/gm,'');
    if(!step)field.value='';
    s.commands.push(code);s.cursor=s.commands.length;s.draft='';
    shellAppend('>>> '+code.replaceAll('\n','\n... '),'shell-command');
  }
  s.busy=true;
  field.readOnly=stdin.readOnly=true;
  $('#shell-controls').innerHTML=btn('shellstop','停止','stop','border');
  shellLesson();
  try{
    const result=event?await PAPEngine.event(event):await PAPEngine.shell({code,stdin:stdin.value,files:s.fresh?db.lab.files:{},echo:'prompt'},s.fresh);
    if(s!==state.shell||stale)return;
    if(!event)stdin.value='';
    s.fresh=!result.interactive;
    if(result.stdout)shellAppend(result.stdout.replace(/\n$/,''),'shell-answer');
    if(result.stderr)shellAppend(result.stderr.trim(),'shell-error');
    if(result.stopped){shellAppend('本次运行已结束，继续输入时将重新启动，之前的变量已清空。','shell-welcome');s.next=0;}
    else if(step&&!result.stderr)s.next++;
    const pairs=Object.entries(result.variables||{});
    $('#shell-vars').innerHTML=pairs.length?pairs.map(([k,v])=>`<div><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join(''):'<small>还没有变量</small>';
    s.files=Object.entries(result.files||{});
    $('#shell-files').innerHTML=s.files.length?'<h4>临时文件</h4>'+s.files.map(([k],i)=>btn('shellfile:'+i,h(k),'download','link')).join(''):'';
    const win=$('#shell-win');win.replaceChildren();
    if(result.gui)PAPTk.render(win,result.gui,ev=>shellSend(false,ev));
  }catch(e){
    if(s===state.shell&&!stale){shellAppend(String(e),'shell-error');s.fresh=true;PAPEngine.stop();}
  }finally{
    if(s===state.shell&&!stale){
      s.busy=false;field.readOnly=stdin.readOnly=false;shellLesson();
      $('#shell-controls').innerHTML=btn('shellsend','执行','run','primary');
      if(!event&&!step)field.focus({preventScroll:true});
    }
  }
}
box.addEventListener('close',()=>{if(!box.open)closeShell();});
