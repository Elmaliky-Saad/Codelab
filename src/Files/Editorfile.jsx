import { Editor } from "@monaco-editor/react";
import { useRef, useState } from "react";

import ShowContent from "./ShowContent";


export default function Editorfile(props){
    const [content,setcontent]=useState("<h1>hello</h1>")
    const [currentfile,setcurrentfile]=useState("index.html")
    const file=props.tabs[currentfile]
     const editorreef=useRef(null)
     const handlemount=(editor,monaco)=>{
        console.log("Hhh")
        editorreef.current=editor
     }
     const showvalue=()=>{
        console.log(editorreef.current.getValue())
     }
    return <div className="d-flex">
        <div>
      <button onClick={()=>{
        setcurrentfile("index.html")
      }}>
      switch language to html
      </button>
    <button onClick={()=>{
        setcurrentfile("style.css")
      }}>
      switch language to css
      </button>
      <button onClick={()=>{
        setcurrentfile("script.js")
      }}>
      switch language to js
      </button>
      <button onClick={()=>{showvalue()
        props.func(currentfile,editorreef.current.getValue())
      }}>get value</button>
    <Editor height="90vh"
    theme="vs-dark"
    onChange={(e)=>{setcontent(e ?? "")
    }}
    onMount={handlemount}
    path={file.path}
    defaultLanguage={file.language}
     defaultValue={file.value} />
     </div>
     
    </div>
}