
import { useEffect, useRef, useState } from "react"
import Fixjs from "./Fixjs"
import  { getprojects,addproject, deleteproject } from "./Db"

export default function ShowContent(props){
    const [logs, setLogs] = useState([])
    const [projects,setproject]=useState([])
    const [selectedproject,setselectedproject]=useState()
    const [projectname,setprojectname]=useState("")
   
   const currentproject=projects.find(i=>i.id==selectedproject)
    useEffect(()=>{
      getprojects().then(data=>setproject(data))
    },[])
    useEffect(()=>{
      document.getElementById("select").defaultValue=false
      setselectedproject()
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
useEffect(() => {
  const receiveMessage = (event) => {
    if(event.source !== verify.current.contentWindow)return
    if (!event.data || event.data.type !== "console") return
    if (typeof event.data.message !== "string") return
    setLogs(prev => [...prev, event.data]);
  }
  window.addEventListener("message", receiveMessage)
  return () =>{
  window.removeEventListener("message", receiveMessage)
  }
},[])

    return  <div className="container-fluid h-100 w-50">
    <iframe key={props.run} srcDoc={Fixjs(props.content)} className="bg-dark rounded"
     sandbox="allow-scripts" ref={verify}    height={"70%"} width={"800px"}/>
     <div className="mt-3">
        <button className="btn btn-outline-secondary me-2" onClick={() => setLogs([])}>
  Clear console
</button>
<input id="name" defaultValue={selectedproject&&currentproject.name} className="form-control d-inline-block w-auto me-2" type="text" placeholder="project name" onChange={(e)=>{setprojectname(e.target.value)}} required/>
<button className="btn btn-primary me-2" onClick={()=>{if(projectname=="" && !selectedproject)return
  const project={id:selectedproject?currentproject.id:Date.now(),name:selectedproject&&!projectname?currentproject.name:projectname,...props.saving}
  addproject(project)
    setproject(selectedproject?projects.map(i=>i.id==selectedproject?project:i):[...projects,project])
    setprojectname("")
    setselectedproject()
    document.getElementById("name").defaultValue=""
    document.getElementById("select").defaultValue=false
    }}>{!selectedproject||props.aff?"save":"modify" }</button>
  <select id="select" className="form-select d-inline-block w-auto me-2" onChange={(e)=>{props.affsetter(false)
    setselectedproject(e.target.value)}}>
    <option value={false}>--choisir un projet--</option>
    {projects.map(i=><option value={i.id}>{i.name}</option>)}
  </select>
  <button className="btn btn-danger" onClick={()=>{deleteproject(Number(selectedproject)).then(()=>setproject(projects.filter(i=>i.id!=selectedproject)))
  }}>delete project</button>
<div
  ref={consoleRef}
  className="rounded mt-3"
  style={{
    height: "200px",
    overflowY: "auto",
    background: "#171717",
    padding: "10px"
  }}>
  {logs.map((log, index) => (
    <p key={index} className={log.method=="error"?"text-danger ":log.method=="warn"?"text-warning":"text-light"}>
        {log.method=="error"&&"Err: "}
        {log.method=="warn"&&"Warning: "}
        {log.message}</p>
  ))}
</div>
  
</div>
     </div>
}
