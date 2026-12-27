const $ = s => document.querySelector(s);
const cleanPage = '<!doctype html>\n' + document.documentElement.outerHTML;
const {papers,guide} = JSON.parse($('#data').textContent);
const codes = [...'PQR345ABCY'].filter(k=>Object.hasOwn(papers,k));
const pigURL = $('#art').content.querySelector('image.pig').getAttribute('href');
let stickerImages;
function stickerAssets(){
  if(!stickerImages){
    stickerImages={};
    for(const [id,value] of Object.entries(JSON.parse($('#stickers').textContent))){
      const data=Uint8Array.fromBase64?Uint8Array.fromBase64(value):Uint8Array.from(atob(value),c=>c.charCodeAt(0));
      const blob=new Blob([data],{type:'image/png'});
      stickerImages[id]={url:URL.createObjectURL(blob),blob};
    }
  }
  return stickerImages;
}
function pigSticker(mood='think'){
  const src=mood==='yay'?stickerAssets().ac.url:mood==='read'?stickerAssets().chef.url:pigURL;
  return `<span aria-hidden="true" class="sticker ${mood}"><img src="${src}" alt="">${mood==='read'?'':`<b>${{yay:'AC!',think:'?',test:'…'}[mood]}</b>`}</span>`;
}
const clamp = (n,lo,hi) => Math.min(hi,Math.max(lo,n));
const escapeMap = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
const h = x => String(x ?? '').replace(/[&<>"']/g, c => escapeMap[c]);
const ABC = 'ABCDE';
const icons = {
  home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-8 4v7m4-7v7',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M17 7l-3 7-7 3 3-7z',
  search:'M16 16l5 5m-3-11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  timer:'M9 2h6m-3 0v3m6 2 2-2M12 9v5l3 1M21 13.5a9 8.5 0 1 1-18 0 9 8.5 0 1 1 18 0',
  term:'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3m2 5 3 3-3 3m6 0h4',
  book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
  wrong:'M6 3h13v18H6q-3 0-3-3V6q0-3 3-3Zm-3 15q0-3 3-3h13M9 7l4 4m0-4-4 4',
  share:'M12 15V2m-4 4 4-4 4 4M5 10H3v9q0 2 2 2h14q2 0 2-2v-9h-2',
  download:'M12 3v13m-4-4 4 4 4-4M3 16v3q0 2 2 2h14q2 0 2-2v-3',
  left:'m14 5-7 7 7 7',right:'m10 5 7 7-7 7',down:'m6 9 6 6 6-6',
  arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
  check:'M4.5 12.5 10 18l10-12',close:'M6 6l12 12M18 6 6 18',
  checkCircle:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0m-15 0 3.5 3.5L17 9',
  blank:'M7 5H4v14h3M17 5h3v14h-3M9 15h6',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
  choice:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0m-6 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  flag:'M6 21V3h13v17l-6.5-4.5L6 21Z',
  copy:'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 2',
  hint:'M9 17c0-4-4-3-4-9a7 7 0 0 1 14 0c0 6-4 5-4 9ZM10 21h4',
  run:'m6 4 14 8-14 8Z',stop:'M5 5h14v14H5z',step:'M5 4l11 8-11 8ZM20 4v16',
  card:'M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M7 9l1 1 2-2m3 1h4M7 15l1 1 2-2m3 1h4',
  file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h5',
  swap:'M2 7h18l-4-4M22 17H4l4 4',retry:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  open:'M8 4h-4v16h16v-4M20 10V4h-6m6 0-10 10',
  plus:'M12 5v14M5 12h14', info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0m-10-1v6m0-10v.2',
  edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',
};
const icon = (key,size=18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
const logo = `<svg class="mark" aria-hidden="true" width="38" height="34" viewBox="0 0 42 36"><path fill="#1464ed" d="M0 3h12l14 15-14 15H0l14-15z"/><path fill="#163bb7" d="M0 33h12l14-15H14z"/><path fill="#50c2ff" d="M16 3h12l14 15-14 15H16l14-15z"/><path fill="#1875ee" d="M16 33h12l14-15H30z"/></svg>`;
const btn = (act,label,ic='',style='ghost',attrs='') => `<button type="button" class="btn ${style}" data-act="${act}" ${attrs}>${ic?icon(ic):''}${label}</button>`;
const tiny = (act,ic,label,attrs='') => btn(act,'',ic,'tiny',`title="${label}" aria-label="${label}" ${attrs}`);
const alertNote = text => `<div class="notice">${icon('info')}<div>${text}</div></div>`;
const box = $('#pop');
const screen = $('#main');
let toastTimer;
function toast(text) {
  $('#toast').textContent=text;
  $('#toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#toast').classList.remove('on'),3000);
}
function modal(title,html,kind='') {
  box.className=kind;
  box.innerHTML=`<div class="dialog-head"><h2 id="pop-title">${title}</h2>${tiny('close','close','关闭')}</div><div class="inside">${html}</div>`;
  if (!box.open) box.showModal();
  box.scrollTop=0;
}
function confirmBox(title,detail,action,text) {
  modal(title,`<p>${detail}</p><div class="row end">${btn('close','取消')}${btn(action,text,'','primary')}</div>`);
}
function download(name,value,mime='text/plain;charset=utf-8'){
  const url=URL.createObjectURL(value instanceof Blob?value:new Blob([value],{type:mime}));
  const a=document.createElement('a');a.download=name;a.href=url;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
async function copy(text){
  try { await navigator.clipboard.writeText(text);toast('已复制'); }
  catch { modal('手动复制',`<textarea class="portable" readonly>${h(text)}</textarea>`);box.querySelector('textarea').select(); }
}
let docs;
function documentFile(name,page=1,save=false) {
  docs ||= JSON.parse($('#docs').textContent);
  const [kind,b64]=docs[name];
  const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  const isPDF=kind==='pdf';
  const file=new Blob([bytes],{type:isPDF?'application/pdf':'text/html;charset=utf-8'});
  if(save) return download(name==='book'?'PAP-Handouts-v2.0.pdf':`PAP-${name}.${kind}`,file);
  const url=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=url+(isPDF?'#page='+Number(page):'');link.target='_blank';link.rel='noopener noreferrer';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),180000);
}
const recordKey='pap-kitchen.v1';
let persistent=true,lastSaved=null,stale=false;
function read(){
  try { lastSaved=localStorage.getItem(recordKey);return JSON.parse(lastSaved) || {}; }
  catch { persistent=false; return {}; }
}
const db = {practice:{},wrong:{},wrongFrom:{},history:[],lab:null,exam:null,last:'P11', ...read()};
function conflict(){
  if(stale)return;
  stale=true;
  if(state.job)state.job.cancelled=true;
  stopRun();
  modal('进度已在另一个标签页更新',`<p>为保留刚保存的答案，这一页已暂停。请继续使用另一页，或重新载入最近一次保存的进度。</p>
    <div class="row end">${btn('reload','重新载入','retry','primary')}</div>`,'locked');
}
window.addEventListener('storage',event=>{
  if((event.key===recordKey||event.key===null)&&event.newValue!==lastSaved)conflict();
});
function save(){
  if(stale)return false;
  try {
    if(lastSaved!==localStorage.getItem(recordKey)){conflict();return false;}
    const data=JSON.stringify(db);
    localStorage.setItem(recordKey,data);
    lastSaved=data;persistent=true;
  }
  catch {
    if(persistent){
      const msg='浏览器无法保存进度，关闭前请下载答卷或代码。';
      toast(msg);
      if($('#save-status'))$('#save-status').textContent=msg;
    }
    persistent=false;
  }
  return true;
}
const empty = id => ({id,answers:{},flags:{},checked:{},verified:{},scores:{},grades:{}});
const gradeKind = n => n<=10?'单选题':n<=13?'程序填空':n===14?'GUI 编程':'文件读写';
const gradeIcon = n => n<=10?'choice':n<=13?'blank':'code';
const valueOf = (k,n)=>n<=10?2:n<=13?15:k==='3'?17.5:n===14?20:15;
const num = s=>Number(s.slice(1));
const valid = s=>/^[PQRYABC345](?:[1-9]|1[0-5])$/.test(s)&&codes.includes(s[0]);
const qu = ref=>papers[ref[0]].qs[num(ref)-1];
const label = ref=>`${papers[ref[0]].name} · 第 ${num(ref)} 题`;
const docNum = (key,n)=>'ABCY'.includes(key) ? (n<=10?'一 · '+n:n<=13?'二 · '+(n-10):'三 · '+(n-13)) : String(n);
const groupName = key => papers[key].doc?'样卷':'原创';
const entry = $('meta[name=pap-start]').content;
const initial = location.hash.slice(1);
const directRef = valid(initial||entry)?initial||entry:null;
if(!valid(db.last))db.last='P11';
const state = {
  page:directRef?'practice':'home', ref:directRef||db.last,
  result:null, tab:'all', hint:false, gapIndex:null, trace:null, activeCase:0,
  trial:null, revision:0, pending:false,
};
if (db.exam) {state.page='exam';state.ref=db.exam.ref;}
if (!valid(state.ref))state.ref='P11';
const inExam = ()=>state.page==='exam';
const review = ()=>state.page==='review';
const paperKey = ()=>state.ref[0];
const itemNo = ()=>num(state.ref);
const current = ()=>qu(state.ref);
const test = ()=>inExam()?db.exam:review()?state.result:(db.practice[paperKey()]??=empty(paperKey()));
const currentAnswer = ()=>test().answers[itemNo()];
const marksOf = (t,n)=>t.grades?.[n]?.marks||[false,false,false,false,false];
const earnedGap = (t,n,i)=>t.verified[n]?.[i]??marksOf(t,n)[i];
function score(t,n){
  const q=papers[t.id].qs[n-1],a=t.answers[n];
  if (n<=10) return q.correct===a?2:0;
  if (n>13)return t.scores[n]??t.grades?.[n]?.total??null;
  if (!t.grades?.[n])return null;
  return 3*marksOf(t,n).filter((v,i)=>earnedGap(t,n,i)).length;
}
function filled(t,n){
  const a=t.answers[n];
  if(n<=10)return Number.isInteger(a);
  if(n<=13)return Array.from({length:5},(_,i)=>a?.[i]?.trim()).every(Boolean);
  return Boolean(a?.trim());
}
function partial(t,n){
  return n>10&&n<=13&&t.answers[n]?.some(s=>s?.trim())&&!filled(t,n);
}
const questionNumbers=Array.from({length:15},(_,i)=>i+1);
const totalFilled=t=>questionNumbers.filter(n=>filled(t,n)).length;
function updateWrong(t,n){
  const ref=t.id+n;
  const value=score(t,n);
  if(value===null)return;
  if(t.end&&db.wrongFrom[ref]&&db.wrongFrom[ref]>t.end)return;
  if(value<valueOf(t.id,n)){
    db.wrong[ref]=Date.now();db.wrongFrom[ref]=t.end||0;
  }else{delete db.wrong[ref];delete db.wrongFrom[ref];}
}
function assembled(q,answers,reference=false){
  let i=0;
  return q.code.replace(/___/g,()=>{const a=reference?q.blanks[i][0][0]:answers?.[i]?.trim();i++;return a||'___';});
}
function paint(s){
  return s.split(/(#[^\n]*|(?:[fr])?"(?:[^"\\]|\\.)*"|(?:[fr])?'(?:[^'\\]|\\.)*'|\b(?:if|while|for|def|class|in|as|import|from|return|elif|else|continue|break|not|or|and|with|try|except|raise|is|pass|True|False|None|lambda)\b|\b(?:int|float|str|input|sum|range|map|len|set|dict|print|list|sorted|round|max|min|open|enumerate|zip)\b|\b\d+(?:\.\d+)?\b)/g)
    .map((v,i)=>{
      if(i%2===0)return h(v);
      let cls=v[0]==='#'?'comment':/^[fr]?["']/.test(v)?'string':/^\d/.test(v)?'number':/^(int|float|str|input|sum|range|map|len|set|dict|print|list|sorted|round|max|min|open|enumerate|zip)$/.test(v)?'builtin':'keyword';
      return `<span class="${cls}">${h(v)}</span>`;
    }).join('');
}
function codeBlock(source,line=0){
  return `<div class="code" tabindex="0">${source.split('\n').map((s,i)=>`<div class="line ${line===i+1?'live':''}"><b>${i+1}</b><code>${paint(s)}</code></div>`).join('')}</div>`;
}
