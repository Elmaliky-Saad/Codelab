import { useEffect, useEffectEvent, useRef, useState } from "react"
import Fixjs from "./Fixjs"
import  { getprojects,addproject, deleteproject } from "./Db"
import { useParams } from "react-router-dom"
import LZString from "lz-string"
import { Group, Panel, Separator } from "react-resizable-panels"
import { exercises } from "./Exercises"
export default function ShowContent(props){
    
    const [logs, setLogs] = useState([])
    const [projects,setproject]=useState([])
    const [selectedproject,setselectedproject]=useState()
    const [projectname,setprojectname]=useState("")
    const [exselected,setexselected]=useState("false")
   
    useEffect(()=>{
      setLogs([])
    },[props.run])
      const decoded=JSON.parse(LZString.decompressFromEncodedURIComponent(window.location.hash.slice(1)))
      if(decoded){
        
      }
      const currentproject=decoded?{html:decoded.html,css:decoded.css,js:decoded.js}:projects.find(i=>i.id==selectedproject)
       useEffect(()=>{
        
     if(exselected!="false"){
       alert(JSON.parse(exselected).enonce)
       props.setextest(JSON.parse(exselected))
       props.setextest(JSON.parse(exselected).tests)
       props.setter({html:props.exstart["index.html"].value,css:props.exstart["style.css"].value,js:JSON.parse(exselected).instruction})
     }
    },[exselected])
      useEffect(()=>{
        props.setter(currentproject)
    },[currentproject])
    useEffect(()=>{
      getprojects().then(data=>setproject(data))
    },[])
    useEffect(()=>{
      document.getElementById("select").defaultValue=false
      setselectedproject(false)
    },[props.aff])
    useEffect(()=>{
      props.setter(currentproject)
    },[selectedproject])
    const consoleRef = useRef(null)
    const verify=useRef()
    useEffect(() => {
  consoleRef.current?.scrollTo({
    top: consoleRef.current.scrollHeight,
    behavior: "smooth"
  });
}, [logs])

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
      message:e.data.error?e.data.error:e.data.results
    }].slice(-200))
  }
  worker.postMessage({code:props.content.js,tests:props.extest,fnname:JSON.parse(exselected).fnname})
  return ()=>{
    clearTimeout(timer)
    worker.terminate()
  }
},[props.run,props.content])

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

const sharelinking=()=>{
  const h=LZString.compressToEncodedURIComponent(JSON.stringify(currentproject))
  navigator.clipboard.writeText(window.location.origin+"/#"+h)

  alert("link copied")
}
    return  <Group orientation="vertical" style={{ height: "100%" }}>
      <Panel defaultSize="70%">{<div><input id="name" defaultValue={currentproject?currentproject.name:""} className="form-control d-inline-block w-auto me-2" type="text" placeholder="project name" onChange={(e)=>{setprojectname(e.target.value)}} required/>
<button className="btn btn-primary me-2" onClick={()=>{
   if(!selectedproject && !projectname){
    alert("project name required")
    return
  }
  const project={id:selectedproject?currentproject.id:Date.now(),name:selectedproject&&!projectname?currentproject.name:projectname,...props.saving}
  addproject(project)
    setproject(selectedproject?projects.map(i=>i.id==selectedproject?project:i):[...projects,project])
    setprojectname("")
    setselectedproject()
    document.getElementById("name").value=""
    document.getElementById("select").defaultValue=false
    }}>{!selectedproject||props.aff?"save":"modify"}</button>
  <select id="select" className="form-select d-inline-block w-auto me-2" onChange={(e)=>{props.affsetter(false)
  window.location.hash=""
    setselectedproject(e.target.value?e.target.value:false)}}>
    <option value={false}>--choisir un projet--</option>
    {projects.map(i=><option value={i.id}>{i.name}</option>)}
  </select>
  {currentproject&&<button onClick={()=>{sharelinking()}}>share via link</button>}
  <button className="btn btn-danger" onClick={()=>{deleteproject(Number(selectedproject)).then(()=>setproject(projects.filter(i=>i.id!=selectedproject)))
  }}>delete project</button>
  <select onChange={(e)=>{
     setexselected(e.target.value)
  }}>
    <option value={false}>--choisir un exercice--</option>
    {exercises.map(i=><option value={JSON.stringify(i)}>{i.title}</option>)}
  </select>
  {exselected!="false"&&<button onClick={()=>alert(JSON.parse(exselected).enonce)}>read again</button>}
    <iframe key={props.run} srcDoc={Fixjs(props.content,props.extest&&props.extest)} className="bg-dark rounded"
     sandbox="allow-scripts" ref={verify} height={"800px"} width={"100%"}/> 
     </div>}</Panel>
      <Separator style={{ height: 6, background: "#444" }} />
      <Panel defaultSize="30%">{  <div className="mt-3">
        <button className="btn btn-outline-secondary me-2" onClick={() => setLogs([])}>
  Clear console
</button>
<div
  ref={consoleRef}
  className="rounded mt-3"
  style={{
    height: "500px",
    overflowY: "auto",
    background: "#171717",
    padding: "10px"
  }}>
  {logs.map((log, index) => (
    <p key={index} className={log.method=="error"?"text-danger ":log.method=="warn"?"text-warning":"text-light"}>
        {log.method=="error"&&"Err: "}
        {log.method=="warn"&&"Warning: "}
        {log.method=="test"&&`test result: ${log.message.filter(l=>l.passed).length}/3`}
        {log.method!="test"?log.message:log.message.map(i=><p className={i.passed?"text-success":"text-danger"}>
          {`test ${log.message.indexOf(i)+1} : ${JSON.stringify(i)} ${i.passed?"✓":"X"}`}
        </p>)}</p>
  ))}
</div>
  
</div>}</Panel>
    </Group>
}