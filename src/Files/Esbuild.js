import * as esbuild from "esbuild-wasm"
let initPromise = null
const packageVersions = {
    lodash: "4.17.21",
    axios: "1.7.9"
}
const reactPeerPackages = new Set()
export function initializeEsbuild() {
    if (!initPromise) {
        initPromise = esbuild.initialize({ wasmURL: "/esbuild.wasm" })
            .catch(e => {
                if (String(e.message).includes("more than once")) return
                initPromise = null
                throw e
            })
    }
    return initPromise
}
export async function compileJSX(code,switcher) {
    await initializeEsbuild()
    const result = await esbuild.transform(code, {
        loader: switcher=="false"?"jsx":"tsx",
        target: "es2020",
        jsx: "automatic",
        jsxImportSource: "react",
        format: "esm"
    })
    return result.code
}
export function getPackages(code) {
    const imports = new Set()
    const patterns = [
        /\b(?:import|export)\s+(?:[\w\*{}\s,$]+\s+from\s*)?["']([^"']+)["']/g,
        /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g
    ]
    patterns.forEach(regex => {
        let match
        while ((match = regex.exec(code)) !== null) {
            const name = match[1]
            if (
                !name.startsWith(".") &&
                !name.startsWith("/") &&
                !name.startsWith("#") &&
                !name.startsWith("http") &&
                !name.startsWith("node:")
            ) {
                imports.add(name)
            }
        }
    })
    return [...imports]
}
function getPackageInfo(specifier) {
    const parts = specifier.split("/")
    const name = specifier.startsWith("@")
        ? parts.slice(0, 2).join("/")
        : parts[0]
    const subpath = parts.slice(name.split("/").length).join("/")
    return { name, subpath }
}
function getPackageUrl(specifier) {
    const { name, subpath } = getPackageInfo(specifier)
    const version = packageVersions[name]
    const packageName = `${name}${version ? `@${version}` : ""}${subpath ? `/${subpath}` : ""}`
    const external = reactPeerPackages.has(name) ? "?external=react" : ""
    return `https://esm.sh/${packageName}${external}`
}
export function generateImportMap(code) {
    const packages = getPackages(code)
    const imports = {
        "react": "https://esm.sh/react@19",
        "react/": "https://esm.sh/react@19/",
        "react-dom/client": "https://esm.sh/react-dom@19/client?external=react"
    }
    packages.forEach(name => {
        if (name !== "react" && !name.startsWith("react/") && name !== "react-dom/client") {
            imports[name] = getPackageUrl(name)
        }
    })
    return JSON.stringify({ imports })
}