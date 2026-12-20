# Table des Matieres
- [Introduction](#introduction)
- [Architecture technique du projet](#architecture-technique-du-projet)
- [Prerequis](#prerequis)
- [Partie Editeur et aperçu](#partie-editeur-et-aperçu)
  - [Editeur Monaco avec onglets](#editeur-monaco-avec-onglets)
  - [Aperçu dans une iframe securisee](#aperçu-dans-une-iframe-securisee)
  - [Console integree avec postMessage](#console-integree-avec-postmessage)
  - [Panneaux redimensionnables](#panneaux-redimensionnables)
- [Partie Projets](#partie-projets)
  - [Sauvegarde locale avec IndexedDB](#sauvegarde-locale-avec-indexeddb)
  - [Partage par lien](#partage-par-lien)
- [Partie Exercices](#partie-exercices)
  - [Donnees des exercices](#donnees-des-exercices)
  - [Execution des tests dans un Web Worker](#execution-des-tests-dans-un-web-worker)
- [Partie JSX/TSX et React](#partie-jsxtsx-et-react)
  - [Compiler avec esbuild-wasm](#compiler-avec-esbuild-wasm)
  - [Monter le composant App dans l'iframe](#monter-le-composant-app-dans-liframe)
  - [Afficher les erreurs de compilation](#afficher-les-erreurs-de-compilation)
  - [Tester le JSX et TSX](#tester-le-jsx-et-tsx)
- [Partie Collaboration en temps réel](#partie-collaboration-en-temps-réel)
    - [Créer ou rejoindre une session](#créer-ou-rejoindre-une-session)
    - [Synchronisation des modifications](#synchronisation-des-modifications)
    - [Arrêter une session](#arrêter-une-session)
# Introduction
**CodeLab** est un mini-playground de code qui tourne dans le navigateur, un peu comme CodePen. On ecrit du HTML, du CSS et du JavaScript (ou du JSX avec React) dans trois onglets, on clique sur **Run**, et le resultat s'affiche dans un aperçu avec une console juste en dessous. On peut aussi enregistrer ses projets dans le navigateur, les partager avec un lien, et s'entraîner avec quelques exercices corriges automatiquement.

Tout se passe cote client, il n'y a pas de serveur. Le code tape par l'utilisateur ne doit jamais etre considere comme sûr : il peut planter, boucler à l'infini ou essayer de lire des choses qu'il ne devrait pas. C'est pour ça que la securite de l'aperçu (iframe `sandbox`, communication par `postMessage`) est au centre du projet.


# Architecture technique du projet

<img width="1415" height="704" alt="code lab arch" src="https://github.com/user-attachments/assets/a45b5fa2-d4eb-495a-a64d-813024260d24" />

# Prerequis
[![React](https://img.shields.io/badge/React-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-purple?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Monaco](https://img.shields.io/badge/Monaco%20Editor-blueviolet?style=for-the-badge&logo=visualstudiocode)](https://microsoft.github.io/monaco-editor/)
[![JavaScript](https://img.shields.io/badge/JavaScript-yellow?style=for-the-badge&logo=javascript)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-purple?style=for-the-badge&logo=bootstrap)](https://getbootstrap.com/)
[![esbuild](https://img.shields.io/badge/esbuild--wasm-orange?style=for-the-badge&logo=esbuild)](https://esbuild.github.io/)
[![Yjs](https://img.shields.io/badge/Yjs-00C2FF?style=for-the-badge)](https://yjs.dev/)
[![y-webrtc](https://img.shields.io/badge/y--webrtc-red?style=for-the-badge&logo=webrtc)](https://github.com/yjs/y-webrtc)
[![y-monaco](https://img.shields.io/badge/y--monaco-blueviolet?style=for-the-badge)](https://github.com/yjs/y-monaco)
![IndexedDB](https://img.shields.io/badge/IndexedDB-orange?style=for-the-badge)
![Web Workers](https://img.shields.io/badge/Web%20Workers-green?style=for-the-badge)
![lz-string](https://img.shields.io/badge/lz--string-lightgrey?style=for-the-badge)
[![react-resizable-panels](https://img.shields.io/badge/react--resizable--panels-3178C6?style=for-the-badge)](https://github.com/bvaughn/react-resizable-panels)
[![esm.sh](https://img.shields.io/badge/esm.sh-black?style=for-the-badge)](https://esm.sh/)
![Node](https://img.shields.io/badge/Node.js-brightgreen?style=for-the-badge&logo=node.js)
![Git](https://img.shields.io/badge/Git-black?style=for-the-badge&logo=git)



# Partie Editeur et aperçu

## Editeur Monaco avec onglets
J'utilise `@monaco-editor/react`. Il n'y a qu'un seul composant `Editor` à l'ecran, et trois boutons qui changent le fichier affiche (`index.html`, `style.css`, `script.js`). Les trois textes sont ranges dans un seul objet d'etat, et à chaque frappe je ne remplace que la cle de l'onglet actif, avec la decomposition (`...`) pour que React voie bien un nouvel objet.

```jsx
const [allvalues,setallvalues]=useState({html:props.tabs["index.html"].value,css:props.tabs["style.css"].value,
  js:props.tabs["script.js"].value})

onChange={(e)=>{
  const values=currentfile=="index.html"?{...allvalues,html:e}:currentfile=="style.css"?
   {...allvalues,css:e}:{...allvalues,js:e}
  props.valuessetter(values)
  setallvalues(values)
}}
```

Le code existe en plusieurs exemplaires, et c'est volontaire :

- `allvalues` (dans `Editorfile`) : ce qui est tape en ce moment dans l'editeur.
- `datasave` (dans `App`) : une copie mise à jour à chaque frappe, utilisee par le bouton de sauvegarde.
- `val` (dans `App`) : une copie prise **au clic sur Run**, utilisee par l'aperçu.

Grâce à ça, l'iframe ne se recharge pas à chaque touche, et la sauvegarde enregistre toujours ce qui est reellement dans l'editeur. Au demarrage, `val` est vide : l'aperçu reste donc vide jusqu'au premier clic sur **Run**.

Il y a aussi un bouton **New project**, qui remet les trois onglets à leur contenu de depart et vide le `#` de l'URL, et un interrupteur pour passer du theme sombre au theme clair.

<img width="925" height="105" alt="image" src="https://github.com/user-attachments/assets/d6eec146-08b6-42a5-9e67-b735642b042a" />


## Aperçu dans une iframe securisee
La fonction `Fixjs` fabrique une page complete à partir des trois textes, puis `ShowContent` l'affiche dans une iframe. La page contient, dans l'ordre : le HTML, le CSS, un premier script qui s'occupe de la console, puis le code de l'utilisateur apres compilation.

Si l'utilisateur ecrit `</script>` dans son code (dans une chaîne par exemple), le navigateur ferme la balise trop tot et la page casse. Pour l'instant, je remplace simplement ce texte par un `X` avant de compiler :

```js
const fixjs=attr.js.replaceAll(/<\/script>|<\/SCRIPT>|<\/script >/g,"X")
```

Ça protege la page, mais ça modifie le texte de l'utilisateur. Une meilleure solution serait de le remplacer par `<\/script>`, qui ne ferme pas la balise mais garde le meme texte.

La page est affichee dans une iframe avec `sandbox="allow-scripts"` :

```jsx
<iframe key={previewkey} srcDoc={jsxvalue} sandbox="allow-scripts" ref={verify} />
```

Le `sandbox` laisse le JavaScript s'executer, mais donne à l'iframe une origine `null`. Le code de l'utilisateur ne peut donc pas lire le DOM, le `localStorage` ou l'IndexedDB de l'application. Je n'ai volontairement **pas** mis `allow-same-origin` : combine à `allow-scripts`, il annulerait toute la protection.

La cle `key={previewkey}` force React à recreer l'iframe, mais seulement quand une **nouvelle page est prete**.

<img width="921" height="547" alt="image" src="https://github.com/user-attachments/assets/c7cfc25e-0e3a-49f2-96fb-ce1b10bc1926" />


## Console integree avec postMessage
L'iframe est isolee, elle ne peut pas appeler l'application directement. Le premier script de la page remplace donc `console.log`, `console.warn` et `console.error` : chaque appel envoie un message à l'application avec `postMessage`, puis appelle quand meme la vraie methode. Il capte aussi `window.onerror` (erreurs d'execution non interceptees) et `onunhandledrejection` (promesses rejetees).

```js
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
```

La fonction `format` transforme n'importe quelle valeur en texte sans jamais lancer d'exception (objets circulaires, erreurs, fonctions, `undefined`) :

```js
function format(arg) {
  try {
    if (arg instanceof Error) return arg.name + ": " + arg.message
    if (arg === undefined) return "undefined"
    if (typeof arg === "function") return "[Function " + (arg.name || "anonymous") + "]"
    if (typeof arg === "object" && arg !== null) return JSON.stringify(arg)
    return String(arg)
  } catch (e) {
    return "[not convertable value]"
  }
}
```

Cote application, je considere que ce qui vient de l'iframe n'est pas fiable. Un message n'est accepte que s'il vient bien de **notre** iframe (`event.source`), s'il a la bonne forme, et il est tronque à 2000 caracteres. Je ne garde que les 200 derniers messages, et le texte est affiche comme du texte, jamais comme du HTML.

```jsx
useEffect(() => {
  const receiveMessage = (event) => {
    if (!event.data) return
    if(!["log","warn","error"].includes(event.data.method))return
    if(event.source !== verify.current.contentWindow)return
    if (!event.data || event.data.type !== "console") return
    if (typeof event.data.message !== "string") return
    const log = { method: event.data.method, message: event.data.message.slice(0, 2000)}
    setLogs(prev => [...prev, log].slice(-200))
  }
  window.addEventListener("message", receiveMessage)
  return () =>{
    window.removeEventListener("message", receiveMessage)
  }
},[])
```

La console est videe à chaque **Run** (un `useEffect` qui depend de `props.run`), elle defile automatiquement vers le bas, et un bouton **Clear console** permet de la vider à la main. Les erreurs s'affichent en rouge avec le prefixe `Err:`, les avertissements en jaune avec `Warning:`.

<img width="897" height="262" alt="image" src="https://github.com/user-attachments/assets/81c761fd-ce6c-4af9-9694-bcf9075e202a" />


## Panneaux redimensionnables
La mise en page utilise `react-resizable-panels`. Un groupe horizontal (dans `App`) separe l'editeur de la partie droite, et un groupe vertical (dans `ShowContent`) separe l'aperçu de la console.

```jsx

 <Group orientation="horizontal" style={{ height: "100vh" }}>
  <Panel defaultSize="100%" minSize="20%">
   <Editorfile extest={extest} setextest={setextest} tabs={tabs} valuessetter={setdatasave} setter={setvalidation} func={getvalues} current={currentproject}/>
  </Panel>
  <Separator style={{ width:6, background: "#444" }} />
  <Panel defaultSize="100%" minSize="20%">
      <ShowContent extest={extest} setextest={setextest} exstart={tabs} content={val}  saving={datasave} run={allthing} affsetter={setvalidation} aff={validation} setter={setcurrentproject}/>

  </Panel>
</Group>
```

# Partie Projets

## Sauvegarde locale avec IndexedDB
Les projets sont enregistres dans le navigateur avec IndexedDB. Le fichier `Db.js` ouvre la base `CodelabDB` une seule fois (dans une promesse reutilisee par toutes les fonctions) et expose trois fonctions asynchrones : `addproject`, `getprojects` et `deleteproject`.

```js
const request = indexedDB.open("CodelabDB", 1)
request.onupgradeneeded = (event)=>{
    const db = event.target.result
    db.createObjectStore("projects", { keyPath: "id" })
}
```

```js
export async function addproject(project){
  const db=await dbpromise
  const transaction=db.transaction("projects","readwrite")
  const store=transaction.objectStore("projects")
  store.put(project)
}
export  async function getprojects(){
    const db=await dbpromise
   const transaction=db.transaction("projects","readonly")
   const store=transaction.objectStore("projects")
    const request = store.getAll()
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
    })
}
export  async function deleteproject(id){
    const db=await dbpromise
    const transaction=db.transaction("projects","readwrite")
    const store=transaction.objectStore("projects")
   const request= store.delete(id)
   return new Promise((resolve,reject)=>{
    request.onsuccess=()=>resolve()
    request.onerror=()=>reject(request.error)
   })
}
```

Un projet contient `id`, `name`, `html`, `css` et `js`. `put` cree le projet s'il n'existe pas et le met à jour sinon, ce qui me permet d'utiliser la meme fonction pour « save » et « modify ». Un nouveau projet reçoit `Date.now()` comme identifiant.

Dans l'interface, on tape un nom, on clique sur **save**, et le projet apparaît dans la liste deroulante. En choisissant un projet dans la liste, son contenu est charge dans l'editeur ; le bouton devient alors **modify**. Le bouton **delete project** supprime celui qui est selectionne. Les projets sont toujours là apres un rechargement de la page.

<img width="1012" height="542" alt="image" src="https://github.com/user-attachments/assets/10220360-b418-43de-9814-661711dcf248" />
<img width="1322" height="433" alt="image" src="https://github.com/user-attachments/assets/7d9ed40f-d7b1-4fe4-a749-a05bd60ccadd" />


## Partage par lien
Le projet selectionne est transforme en texte JSON, compresse avec `lz-string`, et place dans la partie `#` de l'URL. Cette partie n'est jamais envoyee à un serveur, donc pas besoin de backend.

```js
const sharelinking=()=>{
  const h=LZString.compressToEncodedURIComponent(JSON.stringify(currentproject))
  navigator.clipboard.writeText(window.location.origin+"/#"+h)
  alert("link copied")
}
```

Au chargement, l'application lit le `#`, le decompresse, et ne garde que `html`, `css` et `js` pour remplir l'editeur et l'aperçu. Deux choses à savoir :

```js
const decoded=JSON.parse(LZString.decompressFromEncodedURIComponent(window.location.hash.slice(1)))
      const currentproject=decoded?{html:decoded.html,css:decoded.css,js:decoded.js}:projects.find(i=>i.id==selectedproject)
```
 
- Le bouton **share via link** n'apparaît que s'il y a un projet selectionne (ou un lien dejà ouvert). On ne peut donc pas partager du code qui n'a pas ete enregistre.
- Le texte compresse contient aussi l'`id` et le `name` du projet, mais à la lecture ils sont ignores : l'identifiant ne sert à rien chez quelqu'un d'autre, puisqu'il ne correspond qu'à l'IndexedDB du navigateur qui l'a cree.

<img width="1872" height="647" alt="image" src="https://github.com/user-attachments/assets/798b5c62-fa7b-4157-a427-c0dd65d805bf" />


# Partie Exercices

## Donnees des exercices
Un exercice est un objet qui contient l'enonce, le code de depart, le nom de la fonction à tester et une liste de tests. Un test ne contient pas de code : seulement les arguments à passer et le resultat attendu.Il y a deux exercices (`Somme` et `Reverse`).

```js
{
  id:1,
  title:"ex1",
  enonce:"faire une fonction en js qui permet de faire une somme de 2 chiffres et qui retourne le resultat",
  instruction:`function Somme(a,b){\n //write your code here \n}`,
  fnname:"Somme",
  tests:[{name:"all positif",arg:[1,2],result:3},
         {name:"nnegative",arg:[-1,-2],result:-3},
         {name:"zero",arg:[0,2],result:2}]
}
{
    id:2,
    title:"ex2",
    enonce:"cree une fonction qui permet de reverser un tableau",
    instruction:`function Reverse(array){\n //your code here \n}`,
    fnname:"Reverse",
    tests:[{name:"simple array",arg:[1,2,3,4,5],result:[5,4,3,2,1]},
{name:"empty",arg:[],result:[]},
{name:"one thing",arg:[1],result:[1]}]
},
{
    id:3,
    title:"ex3",
    enonce:"cree une fonction IsEven(n) qui retourne true si le nombre est pair et false sinon",
    instruction:`function IsEven(n){\n //your code here \n}`,
    fnname:"IsEven",
    tests:[{name:"pair",arg:[4],result:true},
{name:"impair",arg:[7],result:false},
{name:"zero",arg:[0],result:true},
{name:"negatif pair",arg:[-2],result:true}]
},
{
    id:4,
    title:"ex4",
    enonce:"cree une fonction Max(array) qui retourne le plus grand nombre d'un tableau",
    instruction:`function Max(array){\n //your code here \n}`,
    fnname:"Max",
    tests:[{name:"simple array",arg:[[1,5,3]],result:5},
{name:"negative numbers",arg:[[-4,-2,-9]],result:-2},
{name:"one thing",arg:[[7]],result:7}]
},
{
    id:5,
    title:"ex5",
    enonce:"cree une fonction CountVowels(text) qui retourne le nombre de voyelles (a e i o u) d'un texte, majuscules comprises",
    instruction:`function CountVowels(text){\n //your code here \n}`,
    fnname:"CountVowels",
    tests:[{name:"simple word",arg:["hello"],result:2},
{name:"no vowel",arg:["xyz"],result:0},
{name:"uppercase",arg:["AEIOU"],result:5},
{name:"empty",arg:[""],result:0}]
}]

```

L'utilisateur n'ecrit que la definition de la fonction. Quand on choisit un exercice dans la liste, l'enonce s'affiche dans une alerte (le bouton **read again** permet de le relire) et le code de depart (`instruction`) est charge dans l'onglet JavaScript. C'est ensuite l'application qui appelle la fonction avec les valeurs des tests.

## Execution des tests dans un Web Worker
Les tests tournent dans un Web Worker, pas dans l'iframe. Un Worker n'a acces ni au DOM ni au stockage de l'application, et je peux l'arreter avec `terminate()` si le code de l'utilisateur ne se termine jamais (un `while(true)` par exemple). Le Worker est cree dans un `useEffect` qui depend de `props.run`, avec un delai maximum de 2 secondes et un nettoyage à la fin.

```jsx
useEffect(()=>{
  if(!props.extest) return
  const worker = new Worker(new URL("./Worker.js", import.meta.url),{type:"module"})
  const timer = setTimeout(()=>{
    worker.terminate()
    setLogs([...logs,{method:"error",message:"Timeout: tests took too long"}].slice(-200))
  },2000)
  worker.onmessage=(e)=>{
    clearTimeout(timer)
    worker.terminate()
    setLogs([...logs,{method:e.data.error?"error":"test",
      message:e.data.error?e.data.error:e.data.results}].slice(-200))
  }
  worker.postMessage({code:props.content.js,tests:props.extest,fnname:JSON.parse(exselected).fnname})
  return ()=>{
    clearTimeout(timer)
    worker.terminate()
  }
},[props.run,props.content])
```

Dans le Worker, le code de l'utilisateur est transforme en vraie fonction avec `new Function`, puis appelee avec les arguments de chaque test. Les resultats sont compares avec `JSON.stringify`, ce qui permet de tester aussi des tableaux.

```js
self.onmessage = (e) => {
    const { code, tests,fnname } = e.data
    try {
        const fn = new Function(`${code}; return ${fnname}`)()
        const results = tests.map(test=>{
            const actual = fnname=="Reverse"?fn(test.arg):fn(...test.arg)
            return {
                expected: test.result,
                actual:actual,
                passed: JSON.stringify(actual) === JSON.stringify(test.result)
            }
        })
        self.postMessage({ results })
    } catch (error) {
        self.postMessage({ error: error.message })
    }
}
```

La console affiche `test result: X/3`, suivi d'une ligne par test, en vert si le test passe et en rouge sinon. Si le code ne compile pas ou plante, c'est le message d'erreur qui s'affiche à la place.

Le Worker reçoit le code **tel que l'utilisateur l'a ecrit**, sans passer par esbuild : les exercices sont donc faits pour du JavaScript simple, pas du JSX.

<img width="1901" height="816" alt="image" src="https://github.com/user-attachments/assets/4eaa7acf-57b5-4693-80fa-b5b2507f93b7" />
<img width="610" height="240" alt="image" src="https://github.com/user-attachments/assets/a7b3306d-07a9-421d-a4af-daaeee3f82b7" />


# Partie JSX/TSX et React

Le navigateur ne comprend pas le JSX (`<h1>{n}</h1>` dans du JavaScript). Pour pouvoir ecrire des composants React dans l'onglet JavaScript, je le transforme en JavaScript normal avant de l'envoyer à l'iframe, avec **esbuild-wasm**, une version d'esbuild qui tourne dans le navigateur.

## Compiler avec esbuild-wasm
Le fichier `Esbuild.js` fait deux choses : initialiser esbuild une seule fois, puis transformer le code.

```js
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
```



- `esbuild.transform` convertit **un seul fichier** (JSX vers JS).
- `jsx: "automatic"` : pas besoin d'ecrire `import React` pour utiliser du JSX. esbuild ajoute lui-meme `import { jsx } from "react/jsx-runtime"`.
- `esbuild.wasm` doit etre dans le dossier `public/` (copie depuis `node_modules/esbuild-wasm/`, avec la meme version que le paquet).
- Je garde la **promesse** d'initialisation, pas un simple booleen : si deux appels arrivent en meme temps, ils attendent tous la meme initialisation au lieu d'appeler `initialize` deux fois.

## Monter le composant App dans l'iframe
Apres compilation, `Fixjs` ajoute à la page trois choses : un **import map**, qui dit au navigateur où trouver `react`, un `<script type="module">` avec le code de l'utilisateur, et un petit morceau de code qui affiche le composant `App` dans `<div id="root">`.

```html
----const importMap = generateImportMap(fixjs)
<script type="importmap">
  ${importMap}
</script>
<script type="module">
    import React from "react"
    import { createRoot } from "react-dom/client"
    ${neewjs}
    const container = document.getElementById("root")
    if (container) {
       if (typeof App !== "undefined") {
    const reactRoot = createRoot(container)
    reactRoot.render(React.createElement(App))
}
    }
</script>
```

- React n'est pas installe dans l'iframe : il est charge depuis **esm.sh**. L'iframe a une origine `null`, mais le chargement fonctionne parce que esm.sh autorise les requetes d'autres origines.
- L'utilisateur ecrit seulement un composant nomme `App`, il n'a pas besoin d'ecrire `createRoot(...).render(...)` lui-meme.
- Si le HTML ne contient pas `<div id="root">`, `Fixjs` en ajoute un automatiquement .

## Afficher les erreurs de compilation
Quand le code est invalide (`let x = ;`), esbuild lance une erreur **dans l'application**, pas dans l'iframe. Le navigateur ne la voit donc jamais et `window.onerror` ne se declenche pas : il faut l'attraper moi-meme, dans le `useEffect` de `ShowContent`.

```jsx
useEffect(()=>{
  const newvalues=async()=>{try{const abx=await Fixjs(props.content,props.extest&&props.extest,props.switcher)
    setjsxvalue(abx)
    setcounter(counter+1)
  }
    catch(err){
       const first=err.errors?.[0]
      const message=first?first.text:err.message
      setLogs([...logs,{method:"error",message}].slice(-200))
    }}
    newvalues()
   },[props.content,props.extest,props.run])
```

`counter` ne change que quand la compilation **reussit** : en cas d'erreur, l'iframe n'est pas recreee, et l'ancien code ne se relance pas.

## Tester le JSX et TSX
Pour tester, mettre `<div id="root"></div>` dans l'onglet HTML (ou laisser `Fixjs` l'ajouter), puis ce code dans l'onglet JavaScript :

```jsx
import { useState } from "react"

function App() {
  const [n, setN] = useState(0)
  console.log("render, n =", n)
  return (
    <div>
      <h1>Counter: {n}</h1>
      <button onClick={() => setN(n + 1)}>+1</button>
      <button onClick={() => setN(0)}>reset</button>
    </div>
  )
}
```
<img width="1882" height="913" alt="image" src="https://github.com/user-attachments/assets/8702ab80-23d9-4898-9bf9-b5718e2081de" />
<img width="1881" height="907" alt="Screenshot 2026-12-20 160413" src="https://github.com/user-attachments/assets/395e1208-13ca-41c3-8cfc-6dea04a1db17" />


# Partie Collaboration en temps réel


- **Yjs :** gere la synchronisation des modifications entre les utilisateurs. Il permet aussi de resoudre les conflits lorsque plusieurs personnes modifient le code au meme moment.
- **y-webrtc :** permet aux utilisateurs de se connecter directement entre eux (peer-to-peer) en utilisant un identifiant de salle partage dans l'URL (`?room=`).
- **y-monaco :** fait le lien entre les documents Yjs et l'editeur Monaco pour synchroniser le contenu et les curseurs en temps reel.

```jsx
import * as Y from "yjs"
import { WebrtcProvider } from "y-webrtc"
import { MonacoBinding } from "y-monaco"
```

## Creer ou rejoindre une session

L'utilisateur clique sur **Pair Session** pour demarrer une session collaborative. L'application cree une salle, initialise les documents partages avec le code actuel et genere un lien contenant l'identifiant de la salle. Les autres utilisateurs peuvent rejoindre la meme session en ouvrant ce lien. Si une salle existe deja, le code present est conserve au lieu d'etre remplace par le contenu local.

```jsx
export function startSession(roomId, initial) {
  const ydoc = new Y.Doc()
  const provider = new WebrtcProvider("codelab-" + roomId, ydoc)
  const texts = {
    html: ydoc.getText("html"),
    css: ydoc.getText("css"),
    js: ydoc.getText("js"),
  }
  if (initial) {
    ydoc.transact(() => {
      for (const k of ["html", "css", "js"]) {
        if (texts[k].length === 0) texts[k].insert(0, initial[k] ?? "")
      }
    })
  }
  return { ydoc, provider, texts }
}
---------------
useEffect(()=>{
  const room=new URLSearchParams(window.location.search).get("room")
  if(!room) return
  const s=startSession(room,null)
  setsession(s)
  return ()=>stopSession(s)
},[])
```
<img width="961" height="181" alt="image" src="https://github.com/user-attachments/assets/5b88ef79-1ca2-4dd7-ab67-802054f20362" />


## Synchronisation des modifications

Une fois connectes, les utilisateurs peuvent modifier le code simultanement. Chaque modification effectuee dans l'onglet actif (HTML, CSS ou JavaScript) est synchronisee automatiquement avec les autres utilisateurs grace à Yjs et y-webrtc. Les trois documents partages sont egalement repercutes dans l'etat React de l'application, ce qui permet au bouton **Run** d'utiliser toujours la derniere version du code.

```jsx
export function bindEditor(session, key, editor) {
  return new MonacoBinding(
    session.texts[key],
    editor.getModel(),
    new Set([editor]),
    session.provider.awareness
  )
}
---------------
useEffect(()=>{
  if(!session||!editorready) return
  const key=currentfile.split(".")[1]         
  const binding=bindEditor(session,key,editorreef.current)
  return ()=>binding.destroy()
},[session,editorready,currentfile])

```

## Arreter une session

Le bouton **Stop Session** permet de quitter la salle collaborative et de fermer la connexion. L'identifiant de la salle est ensuite retire de l'URL, et l'utilisateur retrouve le mode d'edition individuel. La deconnexion est egalement effectuee lorsque l'utilisateur quitte la page.

```jsx
export function stopSession(session) {
  session.provider.destroy()
  session.ydoc.destroy()
}
---------------
useEffect(()=>{
  if(!session||!editorready) return
  const key=currentfile.split(".")[1]         
  const binding=bindEditor(session,key,editorreef.current)
  return ()=>binding.destroy()
},[session,editorready,currentfile])
```
<img width="1917" height="1015" alt="image" src="https://github.com/user-attachments/assets/0812eddc-d5bf-48fe-bc90-42c1ac18c5ce" />
