import { useState } from "react"
import Editorfile from "./Files/Editorfile"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import ShowContent from "./Files/ShowContent"

const tabs={
  "index.html":{
    path:"index.html",
    language:"html",
    value:`<!DOCTYPE html>
   <html lang='en'>
   <head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Document</title>
   </head>
  <body>
  <h1>hello to html</h1>
 </body>
   </html>`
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
  const [val,setval]=useState({html:"",css:"",js:""})
  const  [allthing,setallthing]=useState(0)
  const [currentproject,setcurrentproject]=useState()
  const getvalues=(i,e)=>{
    setval(i)
    setallthing(e)
}

  
return <div className="d-flex w-100 vh-100">
    <Editorfile tabs={tabs} func={getvalues} current={currentproject}/>
   <ShowContent content={val} run={allthing}  setter={setcurrentproject}/>

  </div>
  
}

export default App
