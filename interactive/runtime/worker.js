/* 此文件只作为 Web Worker 的尾部运行。前面依次为 Pyodide 入口和 Emscripten 模块。 */
(() => {
  "use strict";
  const respond = self.postMessage.bind(self);
  let python;

  async function start({assets, adapter, tkinter}) {
    const prefix = "/pap/";
    // 所有字节都来自校验过的离线包，不调用浏览器的网络接口。
    self.fetch = async url => {
      const name = String(url).slice(prefix.length);
      if (url !== prefix + name || !["pyodide_py.tar", "packages.json"].includes(name)) {
        throw Error("离线解释器不加载外部资源");
      }
      return new Response(assets[name]);
    };
    self.importScripts = url => {
      if (url !== prefix + "pyodide.asm.js") throw Error("不支持额外模块");
      // 模块源码已由 Blob 一并装入。仅在这个时点交给 Emscripten 预加载的数据。
      const module = self.__pyodide_module;
      module.wasmBinary = assets["pyodide.asm.wasm"];
      module.getPreloadedPackage = () => assets["pyodide.asm.data"].buffer;
    };
    python = await self.loadPyodide({
      indexURL: prefix,
      fullStdLib: false,
      jsglobals: {setTimeout: self.setTimeout.bind(self)},
      stdout: () => {},
      stderr: () => {},
    });
    python.globals.set("_tk_source", tkinter);
    python.runPython(adapter);
  }

  self.onmessage = async ({data}) => {
    try {
      if (data.kind === "run") await start(data);
      respond({phase: "executing"});
      python.globals.set("_request_text", JSON.stringify(data.payload));
      const output = python.runPython(data.kind === "event"
        ? "_dispatch(_request_text, True)" : "_dispatch(_request_text, False)");
      respond({phase: "done", result: JSON.parse(output)});
    } catch (err) {
      respond({phase: "error", message: String(err.message || err)});
    }
  };
})();
