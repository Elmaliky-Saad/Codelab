import { useState } from "react"
import Editorfile from "./Files/Editorfile"

const tabs={
  "index.html":{
    path:"index.html",
    language:"html",
    value:"<h1>hello to all</h1>"
  },
  "style.css":{
    path:"style.css",
    language:"css",
    value:"body{color:white}"
  },
  "script.js":{
    path:"script.js",
    language:"javascript",
    value:"console.log(`hello to all`)"
  }
}
function App() {
  return <Editorfile tabs={tabs}/>
}

export default App
