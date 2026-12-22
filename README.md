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
- [Partie Collaboration en temps reel](#partie-collaboration-en-temps-reel)
    - [Creer ou rejoindre une session](#creer-ou-rejoindre-une-session)
    - [Synchronisation des modifications](#synchronisation-des-modifications)
    - [Arreter une session](#arreter-une-session)
# Introduction
CodeLab est un playground de code directement dans le navigateur, un peu comme CodePen. On peut y ecrire du HTML, du CSS et du JavaScript dans trois onglets, lancer le code avec **Run** et voir le resultat avec la console. J'ai aussi ajoute la sauvegarde des projets, le partage par lien, des exercices avec tests automatiques et un mode de travail a plusieurs.

Tout fonctionne cote navigateur, sans backend pour gerer les projets. Comme le code execute dans l'aperçu vient de l'utilisateur, je ne peux pas le considerer comme fiable. Il peut par exemple provoquer une erreur ou rester bloque dans une boucle. C'est pour cette raison que j'ai separe l'aperçu du reste de l'application avec une iframe sandbox et que j'utilise `postMessage` pour recuperer les messages de la console.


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
Pour l'editeur, j'utilise `@monaco-editor/react`. Je garde un seul composant `Editor` et les boutons servent a passer entre `index.html`, `style.css` et `script.js`. Le contenu des trois fichiers est stocke dans le meme objet. Quand je modifie un fichier, je copie l'objet avec `...` et je change seulement la valeur de l'onglet actif.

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

J'ai garde trois etats pour le contenu, parce qu'ils ne servent pas au meme moment :

- `allvalues` (dans `Editorfile`) : le contenu en cours de saisie dans l’editeur.
- `datasave` (dans `App`) : une copie mise à jour à chaque frappe, utilisee par le bouton de sauvegarde.
- `val` (dans `App`) : une copie prise **au clic sur Run**, utilisee par l’aperçu.

Avec cette separation, l'aperçu ne se recharge pas a chaque frappe. `datasave` suit les modifications pour la sauvegarde, alors que `val` ne change qu'au clic sur **Run**. C'est aussi pour ca que l'aperçu est vide au premier chargement, tant que Run n'a pas ete clique.

**New project** remet les trois fichiers a leur contenu de depart et retire le `#` de l'URL. J'ai aussi ajoute un bouton pour passer du theme sombre au theme clair.

<img width="925" height="105" alt="image" src="https://github.com/user-attachments/assets/d6eec146-08b6-42a5-9e67-b735642b042a" />


## Aperçu dans une iframe securisee
`Fixjs` rassemble le HTML, le CSS et le JavaScript pour construire la page qui sera affichee. `ShowContent` charge ensuite cette page dans l'iframe. Le script de la console est ajoute avant le code utilisateur, qui est insere apres la compilation si le mode JSX/TSX est utilise.

J'ai rencontre un cas particulier avec `</script>`. Si cette chaine apparait dans le code utilisateur, meme a l'interieur d'une chaine JavaScript, le navigateur peut fermer la balise script qui contient le code et casser la page. Pour le moment, je remplace cette sequence par `X` avant de construire la page :

```js
const fixjs=attr.js.replaceAll(/<\/script>|<\/SCRIPT>|<\/script >/g,"X")
```

Cette solution evite la fermeture prematuree de la balise, mais elle a un defaut : elle modifie le code saisi. Il faudra remplacer cette correction par une methode qui conserve exactement le texte d'origine.

La page est affichee dans une iframe avec `sandbox="allow-scripts"` :

```jsx
<iframe key={previewkey} srcDoc={jsxvalue} sandbox="allow-scripts" ref={verify} />
```

J'ai mis uniquement `allow-scripts` dans le sandbox pour permettre l'execution du code. L'iframe garde ainsi une origine opaque (`null`) et le code execute dedans n'a pas acces au DOM ni au stockage de l'application. Je n'ai pas ajoute `allow-same-origin`, car le combiner avec `allow-scripts` reduirait fortement l'isolation recherchee.

La `key` change quand une nouvelle page est prete. React recree alors l'iframe a ce moment-la, et pas a chaque modification dans l'editeur.

<img width="921" height="547" alt="image" src="https://github.com/user-attachments/assets/c7cfc25e-0e3a-49f2-96fb-ce1b10bc1926" />


## Console integree avec postMessage
Comme l'iframe est isolee, elle ne peut pas modifier directement l'etat React de l'application. J'ai donc ajoute un script qui intercepte `console.log`, `console.warn` et `console.error`. Il envoie les informations a la fenetre principale avec `postMessage`, puis appelle aussi la methode console d'origine. Le meme script ecoute `window.onerror` et `onunhandledrejection` pour recuperer les erreurs non interceptees et les promesses rejetees.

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

Avant d'envoyer les valeurs, `format` les convertit en texte. J'ai prevu quelques cas qui peuvent poser probleme, comme `Error`, `undefined`, les fonctions ou les objets qui ne peuvent pas etre convertis en JSON :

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

Dans l'application, je verifie les messages recus avant de les ajouter a la console : ils doivent venir de notre iframe (`event.source`), avoir le type attendu et contenir une methode autorisee ainsi qu'un message texte. Je limite aussi chaque message a 2000 caracteres et je garde seulement les 200 derniers. Ils sont affiches comme du texte, pas comme du HTML.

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

A chaque **Run**, la console est remise a zero. Les nouveaux messages sont ensuite ajoutes et la vue descend automatiquement vers le dernier. Le bouton **Clear console** permet aussi de la vider manuellement. J'affiche les erreurs en rouge avec `Err:` et les avertissements en jaune avec `Warning:`.

<img width="897" height="262" alt="image" src="https://github.com/user-attachments/assets/81c761fd-ce6c-4af9-9694-bcf9075e202a" />


## Panneaux redimensionnables
Pour pouvoir regler la taille des zones, j'utilise `react-resizable-panels`. Dans `App`, le groupe horizontal separe l'editeur de la partie droite. Dans `ShowContent`, un groupe vertical permet de regler la place de l'aperçu et de la console.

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
J'ai utilise IndexedDB pour garder les projets dans le navigateur, meme apres un rechargement. Dans `Db.js`, la base `CodelabDB` est ouverte une seule fois et sa promesse est reutilisee. Le fichier contient les trois fonctions dont j'ai besoin : `addproject`, `getprojects` et `deleteproject`.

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

Chaque projet contient `id`, `name`, `html`, `css` et `js`. J'utilise `put` : si l'identifiant existe deja, le projet est mis a jour, sinon il est ajoute. Je peux donc garder la meme fonction pour **save** et **modify**. Pour un nouveau projet, l'identifiant vient de `Date.now()`.

Dans l'interface, je saisis un nom puis je clique sur **save**. Le projet apparait dans la liste et je peux le selectionner pour recharger son code dans l'editeur. Une fois qu'il est selectionne, le bouton permet de le modifier. **delete project** supprime le projet choisi. Les donnees restent dans IndexedDB apres avoir actualise la page.

<img width="1012" height="542" alt="image" src="https://github.com/user-attachments/assets/10220360-b418-43de-9814-661711dcf248" />
<img width="1322" height="433" alt="image" src="https://github.com/user-attachments/assets/7d9ed40f-d7b1-4fe4-a749-a05bd60ccadd" />


## Partage par lien
Pour le partage, je transforme le projet selectionne en JSON, puis je le compresse avec `lz-string`. Le resultat est ajoute dans le `#` de l'URL. Le contenu du hash n'est pas envoye au serveur, donc cette fonctionnalite ne necessite pas de backend.

```js
const sharelinking=()=>{
  const h=LZString.compressToEncodedURIComponent(JSON.stringify(currentproject))
  navigator.clipboard.writeText(window.location.origin+"/#"+h)
  alert("link copied")
}
```

Quand quelqu'un ouvre le lien, l'application recupere le hash, le decompresse et lit les champs `html`, `css` et `js` pour remettre le code dans l'editeur et preparer l'aperçu.

```js
const decoded=JSON.parse(LZString.decompressFromEncodedURIComponent(window.location.hash.slice(1)))
      const currentproject=decoded?{html:decoded.html,css:decoded.css,js:decoded.js}:projects.find(i=>i.id==selectedproject)
```
 
- Le bouton **share via link** n’apparaît que si un projet est selectionne (ou un lien dejà ouvert). Un code non enregistre ne peut donc pas etre partage.
- Le texte compresse contient aussi l’`id` et le `name` du projet, ignores à la lecture : l’identifiant ne correspond qu’à l’IndexedDB du navigateur d’origine.

<img width="1872" height="647" alt="image" src="https://github.com/user-attachments/assets/798b5c62-fa7b-4157-a427-c0dd65d805bf" />


# Partie Exercices

## Donnees des exercices
Les exercices sont stockes sous forme d'objets. Pour chacun, je definis l'enonce, le code de depart, le nom de la fonction et les tests a executer. Chaque test contient les arguments et le resultat attendu. La liste actuelle contient cinq exercices : somme, inversion d'un tableau, nombre pair, maximum d'un tableau et comptage des voyelles.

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

L'utilisateur doit completer la fonction demandee dans l'onglet JavaScript. Quand il choisit un exercice, l'enonce s'affiche dans une alerte et le code de depart est charge dans l'editeur. Le bouton **read again** permet de revoir l'enonce. Au lancement des tests, l'application appelle la fonction avec les arguments definis dans chaque test.

## Execution des tests dans un Web Worker
J'execute les tests dans un Web Worker separe de l'interface. Il n'a pas acces au DOM et je peux l'arreter avec `terminate()` si le code reste bloque, par exemple avec `while(true)`. Le Worker est lance depuis un `useEffect`. J'ai mis une limite de 2 secondes, puis je le ferme et je nettoie le timer a la fin.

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

Dans `Worker.js`, je construis la fonction a partir du code saisi avec `new Function`. Ensuite, je parcours les tests et j'appelle cette fonction avec les arguments prevus. Pour comparer le resultat obtenu avec celui attendu, j'utilise `JSON.stringify`, ce qui fonctionne aussi pour les tableaux simples.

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

Le resultat apparait dans la console avec le nombre de tests reussis, puis le detail de chaque test. Les tests valides sont en vert et les autres en rouge. Si une erreur se produit pendant l'execution, son message est affiche.

A noter : le Worker recoit directement le JavaScript de l'editeur. Il ne passe pas par esbuild, donc les exercices attendent des fonctions JavaScript classiques, pas des composants JSX.

<img width="1901" height="816" alt="image" src="https://github.com/user-attachments/assets/4eaa7acf-57b5-4693-80fa-b5b2507f93b7" />
<img width="610" height="240" alt="image" src="https://github.com/user-attachments/assets/a7b3306d-07a9-421d-a4af-daaeee3f82b7" />


# Partie JSX/TSX et React

Le navigateur ne peut pas executer directement du JSX comme `<h1>{n}</h1>`. J'ai donc ajoute **esbuild-wasm** pour transformer le code JSX ou TSX en JavaScript avant de l'envoyer dans l'iframe. La compilation se fait directement dans le navigateur.

## Compiler avec esbuild-wasm
Toute cette partie est dans `Esbuild.js`. J'y initialise esbuild une seule fois, puis j'utilise `transform` pour compiler le code :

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
- `jsx: "automatic"` : `import React` n’est pas necessaire pour utiliser du JSX. esbuild ajoute lui-meme `import { jsx } from "react/jsx-runtime"`.
- `esbuild.wasm` est place dans le dossier `public/` (copie depuis `node_modules/esbuild-wasm/`, avec la meme version que le paquet).
- La **promesse** d’initialisation est conservee, et non un simple booleen : deux appels simultanes attendent la meme initialisation au lieu d’appeler `initialize` deux fois.

## Monter le composant App dans l'iframe
Une fois le code compile, `Fixjs` prepare son execution dans l'iframe. Il ajoute un **import map** pour indiquer ou charger React, un script module avec le code de l'utilisateur et le code qui monte le composant `App` dans `<div id="root">`.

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

- React n’est pas installe dans l’iframe : il est charge depuis **esm.sh**. L’iframe a une origine `null`, mais le chargement fonctionne car esm.sh autorise les requetes d’autres origines.
- L’utilisateur ecrit seulement un composant nomme `App`, sans `createRoot(...).render(...)`.
- Si le HTML ne contient pas `<div id="root">`, `Fixjs` l’ajoute automatiquement.

## Afficher les erreurs de compilation
Si le code contient une erreur de syntaxe, par exemple `let x = ;`, esbuild la detecte pendant la compilation. A ce stade, le code n'est pas encore dans l'iframe : `window.onerror` ne peut donc pas recuperer cette erreur. Je la traite directement dans le `useEffect` de `ShowContent` et j'envoie le message dans la console de l'application.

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

Je ne change `counter` que si la compilation reussit. Si elle echoue, l'iframe garde donc son contenu precedent et l'ancien code n'est pas relance.

## Tester le JSX et TSX
Voici un petit test avec un compteur React. Il faut avoir `<div id="root"></div>` dans le HTML ; si cet element manque, `Fixjs` l'ajoute automatiquement. Le composant se met dans l'onglet JavaScript :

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


# Partie Collaboration en temps reel


Pour la collaboration, j'utilise trois bibliotheques :

- **Yjs** garde les documents partages et gere les modifications simultanees.
- **y-webrtc** permet aux participants de se connecter en peer-to-peer a partir d'un identifiant de salle dans l'URL (`?room=`).
- **y-monaco** relie les documents Yjs a Monaco pour synchroniser le texte et les curseurs.

```jsx
import * as Y from "yjs"
import { WebrtcProvider } from "y-webrtc"
import { MonacoBinding } from "y-monaco"
```

## Creer ou rejoindre une session

Avec **Pair Session**, je peux demarrer une session et partager son lien. La salle est creee avec le code actuel dans les documents Yjs. Les autres personnes peuvent rejoindre en ouvrant le lien. Si une salle contient deja du code, je ne le remplace pas par le contenu local du nouvel arrivant.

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

Quand les participants sont dans la meme salle, ils peuvent modifier le code en meme temps. Le contenu de l'onglet actif est synchronise avec Yjs et y-webrtc. Je reporte aussi les trois documents dans l'etat React pour que **Run** utilise la derniere version partagee, et pas une ancienne copie.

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

**Stop Session** ferme la connexion et detruit les objets de la session. L'identifiant de la salle est retire de l'URL et l'editeur repasse en mode individuel. Le nettoyage est aussi lance quand on quitte la page.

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
