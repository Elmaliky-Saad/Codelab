export default function Fixjs(attr){
    const fixjs=attr.script.replaceAll(/<\/script>|<\/SCRIPT>|<\/script >/g,"X")
//     const worker = new Worker(
//     new URL("./Worker.js", import.meta.url)
// );

//     worker.postMessage(attr.script)
//     worker.onmessage=(message)=>{
   
//     }
    
    return `<style>${attr.css}</style>${attr.html} <script>
      const oldLog = console.log;
     function callmethod(methode,oldmethode){ console[methode] = (...args) => {
        window.parent.postMessage({
          type: "console",
          method: methode,
          message: args.map(arg =>typeof(arg)=="object" ?JSON.stringify(arg):String(arg)).join(" ")
        },"*");
        oldmethode(...args);
}}
callmethod("log",console.log)
callmethod("warn",console.warn)
callmethod("error",console.error)
window.onerror = (message, source, lineno, colno, error) => {
  window.parent.postMessage({
    type: "console",
    method: "error",
    message: message + " (Line: " + lineno + ")"
  }, "*")
}
  window.onunhandledrejection = (event) => {
  window.parent.postMessage({
    type: "console",
    method: "error",
    message: String(event.reason)
  }, "*")
}
${fixjs}</script>`
}