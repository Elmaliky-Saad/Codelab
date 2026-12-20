
import { Editor } from "@monaco-editor/react";
import {  useEffect, useRef, useState } from "react";



export default function Editorfile(props){
    const [content,setcontent]=useState("<h1>hello</h1>")
    const [currentfile,setcurrentfile]=useState("index.html")
    const [theme,settheme]=useState(true)
     const [idproject,setidproject]=useState()
     const [switcher,setswitcher]=useState("false")
    const [allvalues,setallvalues]=useState({html:props.tabs["index.html"].value,css:props.tabs["style.css"].value,
      js:props.tabs["script.js"].value})
     
    const file=props.tabs[currentfile]
     const editorreef=useRef(null)
     const [runcount,setruncount]=useState(0)
     const handlemount=(editor,monaco)=>{
        editorreef.current=editor
     }
     useEffect(()=>{
      props.switcher(switcher)
     },[switcher])
     useEffect(()=>{
      props.current&&setidproject(props.current.id)
      props.current?setallvalues(props.current):setallvalues(allvalues)
     },[props.current])
    
    return <div className="p-3 bg-dark bg-light rounded shadow-sm h-100 border">
        <div>
          <div className="d-flex bg-dark flex-wrap gap-2 align-items-center mb-3 p-2  rounded border">
      <button className={currentfile=="index.html"?"btn btn-sm btn-danger":"btn btn-sm btn-outline-danger"} onClick={()=>{
        setcurrentfile("index.html")
      }}>
      switch language to html
      </button>
    <button className={currentfile=="style.css"?"btn btn-sm btn-info":"btn btn-sm btn-outline-info"} onClick={()=>{
        setcurrentfile("style.css")
      }}>
      switch language to css
      </button>
      <button className={currentfile=="script.js"?"btn btn-sm btn-warning":"btn btn-sm btn-outline-warning"} onClick={()=>{
        setcurrentfile("script.js")
      }}>
      switch language to js
      </button>
      <button className="btn btn-success btn-sm px-4 fw-semibold ms-2" onClick={()=>{props.func(allvalues,runcount)
        setruncount(runcount+1)
      }}>Run</button>
      <select onChange={(e)=>{setswitcher(e.target.value)}}>
        <option value={"false"}>JSX</option>
        <option value={"true"}>TSX</option>
      </select>
      <button className="btn btn-outline-light btn-sm" onClick={()=>{setallvalues({html:props.tabs["index.html"].value,css:props.tabs["style.css"].value,
      js:props.tabs["script.js"].value})
      props.setter(true)
      window.location.hash=""
      }}>New project</button>
      <div className="form-check form-switch ms-auto mb-0 d-flex  align-items-center gap-4">
      <label className="form-check-label text-light small me-4">{!theme?"dark-mode":"light-mode"}</label>
      <input type="checkbox" onChange={()=>settheme(!theme)} className="form-check-input" />
      </div>
      </div>
    <div className="rounded overflow-hidden shadow-sm border">
    <Editor height="85vh"
    width={"100%"}
    theme={theme?"vs-dark":"vs"}
    onChange={(e)=>{const values=currentfile=="index.html"?{...allvalues,html:e}:currentfile=="style.css"?
     {...allvalues,css:e}:{...allvalues,js:e}
      props.valuessetter(values)
      setallvalues(values)
    }}
   
    onMount={handlemount}
    path={file.path}
    defaultLanguage={file.language}
    value={allvalues[currentfile.split(".")[1]]} />
    </div>
     </div>
     
    </div>
}
