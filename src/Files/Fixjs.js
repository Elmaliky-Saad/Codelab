export default function Fixjs(attr,ex="empty"){

    const fixjs=attr.js.replaceAll(/<\/script>|<\/SCRIPT>|<\/script >/g,"X")
  

    return `<style>${attr.css}</style>${attr.html} <script>
      const oldLog = console.log
      function format(arg) {
  try {
    if (arg instanceof Error) return arg.name + ": " + arg.message
    if (arg === undefined) return "undefined"
    if (typeof arg === "function") return "[Function " + (arg.name || "anonymous") + "]"
    if (typeof arg === "object" && arg !== null) return JSON.stringify(arg)
    return String(arg)
  } catch (e) {
    return "[Unserializable value]"
  }
}
     function callmethod(methode,oldmethode){ console[methode] = (...args) => {
        window.parent.postMessage({
          type: "console",
          method: methode,
          message: args.map(format).join(" ")
        },"*");
        oldmethode(...args)
}}
callmethod("log",console.log)
callmethod("warn",console.warn)
callmethod("error",console.error)
window.onerror = (message, source, lineno, colno, error) => {
  window.parent.postMessage({
    type: "console",
    method: "error",
    message: message 
  }, "*")
}
  window.onunhandledrejection = (event) => {
  window.parent.postMessage({
    type: "console",
    method: "error",
    message: String(event.reason)
  }, "*")
}</script><script>
${fixjs}</script>`
}