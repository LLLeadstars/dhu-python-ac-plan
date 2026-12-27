/* 分享基于启动前的静态 HTML。只设置入口，不带答题、阅读记录和草稿。 */
function shareTarget(){
  if(state.page==='reader')return 'read-'+readKey().id;
  return state.page==='practice'||review()?state.ref:'home';
}
function shareURL(){
  if(!/^https?:$/.test(location.protocol)||['localhost','127.0.0.1','[::1]'].includes(location.hostname))return '';
  const ref=shareTarget();
  return location.origin+location.pathname+(ref==='home'?'':'#'+ref);
}
const shareFilename=ref=>'PAP-小灶'+(ref==='home'?'':'-'+ref)+'.html';
function portable(){
  const ref=shareTarget();
  const source=cleanPage.replace(/<meta name="pap-start" content="[^"]*">/,`<meta name="pap-start" content="${ref}">`);
  download(shareFilename(ref),source,'text/html;charset=utf-8');
}

/* 只取题面、选项与样例。两次排版自动适应从短选择到整页程序的高度。 */
async function posterBlob(ref){
  const q=qu(ref),n=num(ref),canvas=document.createElement('canvas');
  const pig=new Image();pig.src=pigURL;await pig.decode();
  const c=canvas.getContext('2d'),blue='#1554db',ink='#142545',muted='#4a607e';
  const sans='"Segoe UI","Microsoft YaHei UI","PingFang SC",sans-serif',mono='Consolas,"Courier New","Microsoft YaHei UI",monospace';
  const text=(s,x,y,color=ink)=>{c.fillStyle=color;c.fillText(s,x,y);};
  const font=(px,bold=false,code=false)=>{c.font=(bold?'700 ':'400 ')+px+'px '+(code?mono:sans);};
  const rect=(x,y,w,height,r,color)=>{
    c.fillStyle=color;c.beginPath();
    if(c.roundRect)c.roundRect(x,y,w,height,r);else c.rect(x,y,w,height);
    c.fill();
  };
  function wrap(s,w){
    const parts=[];
    for(const line of s.split('\n')){
      let acc='';
      for(const piece of line.match(/[a-zA-Z_0-9.]+|./gu)||[]){
        if(acc&&c.measureText(acc+piece).width>w&&!/^[，。？！；、：）]$/.test(piece)){
          parts.push(acc);acc='';
        }
        acc+=piece;
      }
      parts.push(acc);
    }
    return parts;
  }
  function body(){
    let y=326;
    font(49,true);text(q.title,68,y);y+=80;
    const paragraph=(s,size=33,color=ink,offset=0)=>{
      font(size);
      for(const line of wrap(s,917-offset)){text(line,70+offset,y,color);y+=Math.round(size*1.60);}
      y+=10;
    };
    paragraph(q.ask);
    if(q.tasks)for(const [name,parts] of pathRows(q))paragraph(name+'　'+parts.join(''),28,blue);
    if(q.example)paragraph('示例　'+q.example,29,muted);
    if(q.tasks)q.tasks.forEach((item,i)=>{
      font(27,true);text('0'+(i+1),71,y,blue);paragraph(item,30,muted,57);
    });
    if(q.code||q.given){
      let gap=0;
      const rows=(q.code||q.given).replace(/___/g,()=>'{空'+ ++gap +'}').split('\n');
      let px=34;
      font(px,false,true);
      while(px>13&&rows.some(s=>c.measureText(s).width>811))font(--px,false,true);
      const lineH=Math.ceil(px*1.87),height=lineH*rows.length+56;
      rect(61,y,958,height,24,'#f1f5fe');
      y+=27+Math.ceil(lineH*.72);
      rows.forEach((line,i)=>{
        font(22,false,true);
        text(String(i+1).padStart(2,'0'),84,y,'#778aaa');
        let x=142;
        font(px,false,true);
        for(const word of line.split(/(\{空\d\}|#[^]*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:if|else|elif|for|import|from|return|while|def|in|not|True|False|as|and|or)\b|\b\d+\b)/g)){
          const width=c.measureText(word).width;
          if(/^\{空\d\}$/.test(word)){
            rect(x+1,y-px-4,width-2,px+13,9,'#dfd9ff');
            text(word.slice(1,-1),x+px*.55,y,'#5830be');
          }else text(word,x,y,/^['"]/.test(word)?'#087558':word.startsWith('#')?'#687b9b':/^\d+$/.test(word)?'#c34d15':/^[a-zA-Z]+$/.test(word)?blue:ink);
          x+=width;
        }
        y+=lineH;
      });
      y+=63-Math.ceil(lineH*.72);
    }
    if(q.options)q.options.forEach((option,i)=>{
      font(31);
      const lines=wrap(option,805);
      const height=48*lines.length+39;
      rect(62,y,956,height,21,'#f2f6fc');
      rect(84,y+18,52,52,16,'#e0eaff');
      font(29,true);text(ABC[i],99,y+54,blue);
      font(31);
      lines.forEach((s,j)=>text(s,160,y+54+j*48));
      y+=height+13;
    });
    if(q.cases){
      const sample=q.cases[0];
      y+=30;
      paragraph(q.source?'输入文件　'+q.source:'样例操作',28,blue);
      paragraph(sample.input,29,muted);
      paragraph((q.source?'屏幕输出':'预期显示')+'　'+(sample.out||'（无输出）'),28,ink);
      if(q.target)paragraph(q.target+'　'+sample.report,28,ink);
    }
    return y;
  }
  canvas.width=1080;canvas.height=body()+174;
  rect(0,0,1080,canvas.height,0,'white');
  const paint=c.createLinearGradient(0,0,1080,160);paint.addColorStop(0,'#103dc6');paint.addColorStop(1,'#217bfc');
  rect(0,0,1080,231,0,paint);
  for(let i=0;i<32;i++)rect(i*36,0,1,231,0,'#ffffff14');
  for(let i=0;i<7;i++)rect(0,i*36,1080,1,0,'#ffffff14');
  font(44,true);text('Python AC Plan',65,91,'#ffffff');
  font(32,true);text(label(ref)+'　/　'+gradeKind(n)+'　·　'+valueOf(ref[0],n)+' 分',68,165,'#eff6ff');
  c.drawImage(pig,800,5,218,218);
  font(44,true);text('✦',741,85,'#ffe067');text('✦',1002,182,'#ffe067');
  const y=body();
  rect(68,y+26,944,2,0,'#e0e9f9');font(32,true);
  text('PAP 期末小灶',69,y+88,blue);
  font(27); text('打开随附的 HTML，在试卷库搜索右侧题号。',69,y+132,muted);
  font(27,true,true);const id='#'+ref;text(id,1010-c.measureText(id).width,y+86,blue);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('生成题卡失败')),'image/png'));
}
async function questionPoster(){
  const ref=state.ref;
  try{
    const card=await posterBlob(ref);
    if(!box.open||state.ref!==ref||stale)return;
    state.card=card;
    const url=URL.createObjectURL(card);
    modal('分享题卡',`<div class="row between"><span class="small muted">只含题面，未附你的答案。</span>${btn('downloadcard','保存 PNG','download','primary')}</div><img class="poster" alt="${label(ref)}题卡">`);
    const img=$('img.poster');
    img.onload=()=>URL.revokeObjectURL(url);img.src=url;
  }catch{
    modal('题卡未生成',`<p>当前浏览器无法保存图片。可以把离线版发给同学。</p>${btn('portable','保存离线版','download','primary')}`);
  }
}
