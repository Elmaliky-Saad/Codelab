import { useEffect, useRef, useState } from "react"
import { useFetcher } from "react-router-dom"
import Fixjs from "./Fixjs"

export default function ShowContent(props){
    const [logs, setLogs] = useState([])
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
    if (!event.data || event.data.type !== "console") return;
    if (event.data.type === "console") {
      setLogs(prev => [...prev, event.data]);
    }
  }
  window.addEventListener("message", receiveMessage)
  return () =>{
  window.removeEventListener("message", receiveMessage)
  }
}, [])
    return  <div className="">
    <iframe key={props.key} srcDoc={Fixjs(props.content)} className="bg-dark"
     sandbox="allow-scripts" ref={verify}    height={"70%"} width={"800px"}/>
     <div>
        <button onClick={() => setLogs([])}>
  Clear console
</button>
<div
  ref={consoleRef}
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