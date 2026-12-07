import { Editor } from "@monaco-editor/react";
import { useDeferredValue, useEffect, useEffectEvent, useRef, useState } from "react";

import ShowContent from "./ShowContent";


export default function Editorfile(props){
    const [content,setcontent]=useState("<h1>hello</h1>")
    const [currentfile,setcurrentfile]=useState("index.html")
    const [theme,settheme]=useState(true)
    const [allvalues,setallvalues]=useState({html:props.tabs["index.html"].value,css:props.tabs["style.css"].value,
      script:props.tabs["script.js"].value})
    const file=props.tabs[currentfile]
     const editorreef=useRef(null)
     const [runcount,setruncount]=useState(0)
     const handlemount=(editor,monaco)=>{
        editorreef.current=editor
     }
     
    return <div className="w-50">
        <div>
          <div>
      <button className={currentfile=="index.html"?"btn btn-danger":"btn btn-outline-danger"} onClick={()=>{
        setcurrentfile("index.html")
      }}>
      switch language to html
      </button>
    <button className={currentfile=="style.css"?"btn btn-info":"btn btn-outline-info"} onClick={()=>{
        setcurrentfile("style.css")
      }}>
      switch language to css
      </button>
      <button className={currentfile=="script.js"?"btn btn-warning":"btn btn-outline-warning"} onClick={()=>{
        setcurrentfile("script.js")
      }}>
      switch language to js
      </button>
      <button onClick={()=>{props.func(allvalues,runcount)
        setruncount(runcount+1)
      }
      }>run</button>
      <div className="form-check form-switch">
      <label>{!theme?"dark-mode":"light-mode"}</label><input type="checkbox" onChange={()=>settheme(!theme)} className="form-check-input" />
      </div>
      </div>
    <Editor height="90vh"
    theme={theme?"vs-dark":"vs-light"}
    onChange={(e)=>{setallvalues(currentfile=="index.html"?{...allvalues,html:e}:currentfile=="style.css"?
     {...allvalues,css:e}:{...allvalues,script:e})
    }}
    onMount={handlemount}
    path={file.path}
    defaultLanguage={file.language}
     defaultValue={file.value} />
     </div>
     
    </div>
}