"""Loopback-only, in-memory preview of the most recent successful build."""
import json
import secrets
import shutil
import subprocess
import tempfile
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PAGE="""<!doctype html><html lang="zh"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>PAP · 讲义预览</title>
<style>
body{margin:0;background:#edf1f6;color:#172638;font:15px system-ui}
header{position:sticky;top:0;background:white;padding:12px 4%;border-bottom:1px solid #ccd6e2}
b,a{color:#0058c1}a{float:right}span{margin-left:20px}
main{max-width:900px;margin:auto}img,iframe{display:block;width:100%;margin:16px auto;box-shadow:0 2px 10px #22335520;border:0}
img{aspect-ratio:210/297}iframe{height:88vh}pre{white-space:pre-wrap;color:#a02332}
</style><header><a href="book.pdf" target="_blank">打开 PDF ↗</a>
<b>PAP / 2.0</b><span>正在连接…</span></header><main><pre></pre><section></section></main>
<script>
let version=0;
async function update(){
 const label=document.querySelector('span');
 try{
  const s=await (await fetch('state')).json();
  label.textContent=s.status;
  document.querySelector('pre').textContent=s.error;
  if(version!==s.version){
    const nodes=Array.from({length:s.count||1},(_,i)=>{
      let x=document.createElement(s.count?'img':'iframe');
      x.src=(s.count?'p'+i:'book.pdf')+'?v='+s.version;
      x.alt='第 '+(i+1)+' 页';return x;
    });
    document.querySelector('section').replaceChildren(...nodes);
    version=s.version;
  }
 }catch(e){label.textContent='预览已停止，请重新启动本地脚本'}
 setTimeout(update,800);
}
update();
</script></html>"""

def images(pdf):
    if not shutil.which('pdftoppm'):
        return []
    with tempfile.TemporaryDirectory(dir=Path(__file__).resolve().parent.parent/'tmp', prefix='pap-render-') as folder:
        target=Path(folder)/'page'
        subprocess.run(['pdftoppm','-png','-scale-to','1700',str(pdf),str(target)],check=True)
        return [p.read_bytes() for p in sorted(Path(folder).glob('page-*.png'))]

def watch(source,output,build,launch=True,stop=None):
    prefix='/'+secrets.token_urlsafe(16)+'/'
    state=dict(version=0,count=0,status='等待编译',error='')
    assets={}
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass
        def do_GET(self):
            if not self.path.startswith(prefix):
                return self.send_error(404)
            key=self.path[len(prefix):].split('?')[0]
            if key=='':
                mime,data='text/html; charset=utf-8',PAGE.encode()
            elif key=='state':
                mime,data='application/json',json.dumps(state).encode()
            elif key in assets:
                mime,data=assets[key]
            else:
                return self.send_error(404)
            self.send_response(200)
            self.send_header('Content-Type',mime)
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            try:
                self.wfile.write(data)
            except ConnectionError:
                pass
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
        url='http://127.0.0.1:'+str(server.server_port)+prefix
        threading.Thread(target=server.serve_forever,daemon=True).start()
        print(url,flush=True)
        if launch:
            webbrowser.open(url)
        last=None
        root=Path(__file__).parent
        try:
            while stop is None or not stop.is_set():
                files=[source,root/'main.tex',root/'preamble.tex',*sorted((root/'style').glob('*.tex'))]
                files.extend(sorted((source.parent.parent/'assets').glob('*.png')))
                contents = source.name == 'PAP-Contents.md'
                if contents:
                    files.extend(sorted(source.parent.parent.glob('*/*.md')))
                stamp=tuple((p, p.stat().st_mtime_ns if p.exists() else None) for p in files)
                if last!=stamp:
                    last=stamp
                    time.sleep(.35)
                    state.update(status='正在编译…',error='')
                    try:
                        build(source,output)
                        pages=[] if contents else images(output)
                        assets={'book.pdf':('application/pdf',output.read_bytes())}
                        assets.update({'p'+str(i):('image/png',b) for i,b in enumerate(pages)})
                        state.update(version=state['version']+1,count=len(pages),
                                     status='已更新 · '+time.strftime('%H:%M:%S'))
                    except Exception as exc:
                        state.update(status='更新失败，保存后重试',error=str(exc))
                        print(exc,flush=True)
                time.sleep(.4)
        finally:
            server.shutdown()
