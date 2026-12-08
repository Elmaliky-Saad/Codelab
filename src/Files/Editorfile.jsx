
import { Editor } from "@monaco-editor/react";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { getprojects } from "./Db";


export default function Editorfile(props){
    const [content,setcontent]=useState("<h1>hello</h1>")
    const [currentfile,setcurrentfile]=useState("index.html")
    const [theme,settheme]=useState(true)
     const [idproject,setidproject]=useState()
     const [projectineditor,setprojectineditor]=useState([])
    const [allvalues,setallvalues]=useState({html:props.tabs["index.html"].value,css:props.tabs["style.css"].value,
      js:props.tabs["script.js"].value})
    const file=props.tabs[currentfile]
     const editorreef=useRef(null)
     const [runcount,setruncount]=useState(0)
     const handlemount=(editor,monaco)=>{
        editorreef.current=editor
     }
     useEffect(()=>{
      props.current&&setidproject(props.current.id)
      props.current?setallvalues(props.current):setallvalues(allvalues)
     },[props.current])
    return <div className=" p-3 bg-dark rounded h-100 ">
        <div>
          <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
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
      <button className="btn btn-success" onClick={()=>{props.func(allvalues,runcount)
        setruncount(runcount+1)
      }}>Run</button>
      <button onClick={()=>{setallvalues({html:props.tabs["index.html"].value,css:props.tabs["style.css"].value,
      js:props.tabs["script.js"].value})
      props.setter(true)
      window.location.hash=""
      }}>New project</button>
      <div className="form-check form-switch ms-2">
      <label className="form-check-label text-light">{!theme?"dark-mode":"light-mode"}</label><input type="checkbox" onChange={()=>settheme(!theme)} className="form-check-input" />
      </div>
      </div>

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
}
