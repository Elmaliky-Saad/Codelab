import { useState } from "react"
import Editorfile from "./Files/Editorfile"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import ShowContent from "./Files/ShowContent"
import { Group, Panel, Separator } from "react-resizable-panels"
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
  <div id="root">
  <h1>hello to html</h1></div>
  
 </body>
   </html>`
  },
  "style.css":{
    path:"style.css",
    language:"css",
    value:"body{color:white}"
  },
  "script.js":{
    path:"script.tsx",
    language:"javascript",
    value:"console.log(`hello to all`)"
  }
}

function App() {
  const [val,setval]=useState({html:"",css:"",js:""})
  const [datasave,setdatasave]=useState({html:tabs["index.html"].value,css:tabs["style.css"].value,js:tabs["script.js"].value})
  const  [allthing,setallthing]=useState(0)
  const [validation,setvalidation]=useState(false)
  const [extest,setextest]=useState()
  const [jsxtsx,setjsxtsx]=useState("false")
  const [currentproject,setcurrentproject]=useState()
  const getvalues=(i,e)=>{
    setval(i)
    setdatasave(i)
    setallthing(e)
}
return <Group orientation="horizontal" style={{ height: "100vh" }}>
  <Panel defaultSize="100%" minSize="20%">
   <Editorfile switcher={setjsxtsx} extest={extest} setextest={setextest} tabs={tabs} valuessetter={setdatasave} setter={setvalidation} func={getvalues} current={currentproject}/>
  </Panel>
  <Separator style={{ width:6, background: "#444" }} />
  <Panel defaultSize="100%" minSize="20%">
      <ShowContent switcher={jsxtsx} extest={extest} setextest={setextest} exstart={tabs} content={val}  saving={datasave} run={allthing} affsetter={setvalidation} aff={validation} setter={setcurrentproject}/>

  </Panel>
</Group>

}
export default App
