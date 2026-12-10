import * as esbuild from "esbuild-wasm"
let initPromise = null

export function initializeEsbuild() {
  if (!initPromise) {
    initPromise = esbuild.initialize({ wasmURL: "/esbuild.wasm" })
      .catch((e) => {
        if (String(e.message).includes("more than once")) return
        initPromise = null 
        throw e
      })
  }
  return initPromise
}
export async function compileJSX(code) {
    await initializeEsbuild()

    const result = await esbuild.transform(code, {
        loader: "jsx",
        target: "es2020",
        jsx: "automatic",
        jsxImportSource: "react",
        format: "esm"
    })

    return result.code
}