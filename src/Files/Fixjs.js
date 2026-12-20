
import { compileJSX,generateImportMap } from "./Esbuild"

export default async function Fixjs(attr, ex = "empty",switcher) {
    const fixjs = attr.js.replaceAll(/<\/script>|<\/SCRIPT>|<\/script >/g, "X")
    const neewjs = await compileJSX(fixjs,switcher)
const html = /id=["']root["']/.test(attr.html)?attr.html:attr.html+'<div id="root"></div>'
const importMap = generateImportMap(fixjs)
    return `${html}
<style>${attr.css}</style>

<script>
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

    function callmethod(methode, oldmethode) {
        console[methode] = (...args) => {
            window.parent.postMessage({
                type: "console",
                method: methode,
                message: args.map(format).join(" ")
            }, "*")
            oldmethode(...args)
        }
    }

    callmethod("log", console.log)
    callmethod("warn", console.warn)
    callmethod("error", console.error)

    window.onerror = (message) => {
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
    }
</script>

<script type="importmap">
  ${importMap}
</script>
<script type="module">
    import React  from "react"
    import { createRoot as __createRoot } from "react-dom/client"
    ${neewjs}
    const container = document.getElementById("root")
    if (container) {
       if (typeof App !== "undefined") {
    const reactRoot = __createRoot(container)
    reactRoot.render(React.createElement(App))
}
    }
</script>`
}
