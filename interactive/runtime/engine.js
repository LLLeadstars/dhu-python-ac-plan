/* PAP 互动练习 • CPython 3.9 via Pyodide 0.19.1
 * Mozilla Public License 2.0. Source: https://github.com/pyodide/pyodide/tree/0.19.1
 * The embedded USTAR archive includes LICENSE. See PAPEngine.downloadRuntime().
 */
(() => {
  "use strict";
  const archive = "@@RUNTIME@@";
  const worker = @@WORKER@@;
  const adapter = @@ADAPTER@@;
  const tkinter = @@TKINTER@@;

  function bytes() {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(archive);
    const binary = atob(archive);
    const data = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) data[i] = binary.charCodeAt(i);
    return data;
  }

  // 沙盒文档只有一个通信端口。仅 Tk 回调与同一个交互窗口复用 Worker。
  function sandbox() {
    "use strict";
    let assets, script, current, generation = 0;
    async function unpack(bytes, driver) {
      if (!self.DecompressionStream) throw Error("此浏览器缺少 gzip 支持，请用较新的 Edge、Chrome 或 Safari 打开");
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      const tar = new Uint8Array(await new Response(stream).arrayBuffer());
      const decoder = new TextDecoder();
      const field = (start, size) => decoder.decode(tar.subarray(start, start + size)).split("\0")[0];
      // 打包脚本只用 USTAR 普通文件与短文件名。各条目按 512 字节对齐。
      assets = {};
      for (let i = 0; i < tar.length && tar[i];) {
        const name = field(i, 100);
        const size = parseInt(field(i + 124, 12), 8);
        if (!Number.isSafeInteger(size) || size < 0) throw Error("运行库损坏");
        i += 512;
        assets[name] = tar.slice(i, i + size);
        i += Math.ceil(size / 512) * 512;
      }
      script = URL.createObjectURL(new Blob(
        [assets["pyodide.js"], "\n", assets["pyodide.asm.js"], "\n", driver],
        {type: "text/javascript"}
      ));
      delete assets["pyodide.js"];
      delete assets["pyodide.asm.js"];
    }

    self.addEventListener("message", ({data, ports}) => {
      const port = ports[0];
      const ready = unpack(data.bytes, data.driver);
      const dispose = () => {
        if (current) current.terminate();
        current = null;
      };
      port.onmessage = async ({data: request}) => {
        const serial = ++generation;
        const {id, kind} = request;
        if (kind === "stop") return dispose();
        const fail = message => {
          dispose();
          port.postMessage({id, phase: "error", message});
        };
        try {
          await ready;
          // 首次解压期间也可能点击停止。过期请求不能再创建一个无人管理的 Worker。
          if (serial !== generation) return;
          if (kind === "run") {
            dispose();
            current = new Worker(script);
            request.assets = assets;
          }
          if (!current) return fail("窗口已关闭，请重新运行程序");
          const active = current;
          active.onerror = e => {
            if (current === active) fail(e.message || "浏览器无法运行此程序");
          };
          active.onmessage = ({data: reply}) => {
            if (current !== active || serial !== generation) return;
            if (reply.phase !== "executing" && !reply.result?.gui && !reply.result?.interactive) dispose();
            port.postMessage({...reply, id});
          };
          active.postMessage(request);
        } catch (e) {
          fail(e.message || String(e));
        }
      };
    }, {once: true});
  }

  let frame, port, pending, next = 0;

  function connect() {
    if (frame?.isConnected) return;
    const channel = new MessageChannel();
    const host = document.createElement("iframe");
    frame = host;
    host.hidden = true;
    host.title = "Python 运行环境";
    host.setAttribute("sandbox", "allow-scripts");
    const policy = "default-src 'none'; frame-src 'none'; connect-src 'none'; " +
      "script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:";
    host.srcdoc = '<!doctype html><meta http-equiv="Content-Security-Policy" content="' +
      policy + '"><script>(' + sandbox.toString() + ')()<' + '/script>';
    port = channel.port1;
    port.onmessage = ({data}) => {
      if (!pending || data.id !== pending.id) return;
      if (data.phase === "executing") {
        clearTimeout(pending.timer);
        pending.timer = setTimeout(() => stop("运行超时，请检查循环能否结束。"), pending.timeout);
      } else if (data.phase === "done") {
        finish(data.result);
      } else {
        stop(data.message || "解释器启动失败。");
      }
    };
    host.onload = () => {
      if (frame !== host) return;
      const buffer = bytes().buffer;
      host.contentWindow.postMessage({bytes: buffer, driver: worker}, "*", [channel.port2, buffer]);
    };
    document.body.append(host);
  }

  function finish(result) {
    if (!pending) return;
    clearTimeout(pending.timer);
    pending.resolve(result);
    pending = null;
  }
  function stop(message = "已停止运行。") {
    port?.postMessage({kind: "stop"});
    finish({stdout: "", stderr: message, files: {}, gui: null, version: "", stopped: true});
  }
  function request(kind, payload = {}) {
    if (pending) stop();
    return new Promise(resolve => {
      const id = ++next;
      const timeout = Math.min(30000, Math.max(100, Number(payload.timeoutMs) || 5000));
      const timer = setTimeout(() => {
        stop("解释器启动超时，请重新运行或换用较新的浏览器。");
        frame?.remove();
        port?.close();
        frame = port = null;
      }, 30000);
      pending = {id, timer, resolve, timeout};
      try {
        connect();
        port.postMessage(kind === "run" ? {id, kind, payload, adapter, tkinter} : {id, kind, payload});
      } catch (e) {
        stop(e.message || String(e));
      }
    });
  }
  function downloadRuntime() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes()], {type: "application/gzip"}));
    a.download = "pyodide-0.19.1.tar.gz";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  window.PAPEngine = Object.freeze({
    run: payload => request("run", payload),
    event: payload => request("event", payload),
    shell: (payload, fresh=false) => request(fresh?"run":"line", {...payload,interactive:true}),
    stop: () => stop(),
    downloadRuntime
  });
})();
