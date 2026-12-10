import * as esbuild from "esbuild-wasm"
let initialized = false
export async function initializeEsbuild() {
    if (initialized) return
    await esbuild.initialize({
        wasmURL: "/esbuild.wasm"
    })
    initialized = true
}
export async function compileJSX(code) {
    await initializeEsbuild()
    const result = await esbuild.transform(code, {
    loader: "jsx",
    target: "es2020",
    jsx: "transform",
    jsxFactory: "React.createElement",
    jsxFragment: "React.Fragment"
})
    return result.code
}