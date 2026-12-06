import { useState } from "react"
import Editorfile from "./Files/Editorfile"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import ShowContent from "./Files/ShowContent"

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
  const [val,setval]=useState({html:"",css:"",script:""})
  const getvalues=(e,i)=>{
    e=="index.html"?setval({...val,html:i}):e=="style.css"?setval({...val,css:i}):setval({...val,script:i})
}
  
  return <div className="d-flex">
    <Editorfile tabs={tabs} func={getvalues}/>
   <ShowContent content={val}/>

  </div>
  
}

export default App
