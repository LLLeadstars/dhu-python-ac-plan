/* 讲义页码都按纸面标号保存，打开 PDF 时跳过封面。 */
const {chef,exercises,reading,warmups,postscript}=JSON.parse($('#lessons').textContent);
function exercise(id){
  const p=exercises[id];
  modal('Practice '+id+'　'+h(p.title),`<div class="row between wrapline">${btn('book','讲义目录','back','link')}${btn('doc:book:'+(p.page+1),'原题 p.'+p.page,'open','soft')}</div>
    <p>${h(p.prompt)}</p>${codeBlock(p.code)}
    <p class="muted small">带入实验室后，先补上空位或按题意修改程序。${p.stdin?'已备好示例输入。':''}${Object.keys(p.files).length?'已附 '+h(Object.keys(p.files).join('、'))+'。':''}</p>
    <div class="row wrapline">${btn('courselab:'+id,'带入实验室','term','primary')}${btn('doc:book:'+(p.answerPage+1),'附录解析 p.'+p.answerPage,'open','border')}</div>
    <details><summary>展开参考程序</summary>${codeBlock(p.solution)}
      ${btn('courselab:'+id+':answer','在实验室打开参考程序','term','soft')}</details>`,'wide exercise');
}
function courseLab(id,answer=false){
  const e=exercises[id];
  const ready={label:`Practice ${id} · ${answer?'参考程序':e.title}`,code:answer?e.solution:e.code,stdin:e.stdin,files:e.files,lesson:id};
  if(db.lab&&(db.lab.code.trim()||db.lab.stdin||Object.keys(db.lab.files).length)){
    state.nextLab=ready;
    return modal('在实验室打开练习？',`<p>将替换实验室的代码、标准输入和输入文件。需要保留的草稿可先下载。</p>
      <div class="row end wrapline">${btn('exercise:'+id,'返回')}${btn('savedraft','下载现有代码','download','border')}${btn('loadlesson','替换草稿','term','primary')}</div>`);
  }
  setLab(ready);
}
function chefCells(){
  return chef.flatMap((row,i)=>row.slice(1).map((v,j)=>({v,i,j,key:i+'-'+j}))).filter(c=>c.i>=2&&c.v!=null);
}
function chefValue(v){return Array.isArray(v)?'['+v.join(', ')+']':String(v);}
function chefCorrect(value,expected){
  if(!String(value??'').trim())return false;
  const input=String(value).trim().replaceAll('，',',').replaceAll('［','[').replaceAll('］',']').replace(/,\s*]$/,']');
  try{return JSON.stringify(JSON.parse(input))===JSON.stringify(expected);}catch{return false;}
}
function chefContent(){
  const values=db.chef||{};
  const rows=chef.map(([line,...vars],i)=>`<tr><th scope="row"><code>${paint(line)}</code></th>${vars.map((v,j)=>{
    const key=i+'-'+j;
    if(i<2||v==null)return `<td>${v==null?'—':chefValue(v)}</td>`;
    return `<td><input type="text" data-cell="${key}" aria-label="第 ${i+1} 行变量 ${'abc'[j]}" maxlength="55" autocomplete="off" autocorrect="off" spellcheck="false" value="${h(values[key])}"></td>`;
  }).join('')}</tr>`).join('');
  return `<p>每执行完左边的一条语句，就在右边填上变量的值。前两行已经填好，破折号表示变量还没有创建。</p>
    <div class="chef-wrap"><table class="chef-table"><thead><tr><th>执行完毕的语句</th><th>a</th><th>b</th><th>c</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    <div class="row wrapline chef-controls">${btn('chefmark','逐格核对','checkCircle','primary')}${btn('chefshow','查看答案','hint','soft')}${btn('chefreset','清空重填','retry','ghost')}
    ${btn('doc:book:62','附录 A.1','book','link push')}</div>
    <div id="chef-result" role="status"></div>`;
}
function chefMark(reveal=false){
  let correct=0,missing=0,first;
  const cells=chefCells();
  for(const {v,i,j,key} of cells){
    const el=$('[data-cell="'+key+'"]'),ok=chefCorrect(el.value,v);
    if(ok)correct++;else if(!el.value.trim())missing++;
    el.className=ok?'ok':el.value.trim()||reveal?'bad':'';
    el.setAttribute('aria-invalid',el.className==='bad'?'true':'false');
    el.parentElement.querySelector('.correction')?.remove();
    if(!ok&&reveal)el.insertAdjacentHTML('afterend',`<div class="correction">${chefValue(v)}</div>`);
    if(!ok&&!first)first={i,j};
  }
  const tips=['','','append 把 2 放到列表末尾。','先前 b 指向整数 3。替换列表第一项，会改变这个整数吗？','pop 取出并删除列表最后一项。','sort 原地排序。b 和 c 都没参与排序。','只给 b 重新赋值。a 和 c 都保持上一步的值。'];
  const tip=first?`第 ${first.i+1} 行的 ${'abc'[first.j]} 先看看。${tips[first.i]}`:'你是一名合格的厨师长！b 记录的是取值时的那个整数，后来改 a[0] 时 b 没有跟着变。';
  $('#chef-result').innerHTML=`<div class="row chef-summary">${pigSticker(first?'think':'yay')}<div><h3>${correct} / ${cells.length} 格正确${missing?'　'+missing+' 格未填':''}</h3>
    <p>${tip}</p></div></div>`;
  $('#chef-result').scrollIntoView({block:'nearest'});
}
function chefEdit(el){
  db.chef??={};db.chef[el.dataset.cell]=el.value;el.className='';
  el.removeAttribute('aria-invalid');el.parentElement.querySelector('.correction')?.remove();
  $('#chef-result').textContent='';save();
}
