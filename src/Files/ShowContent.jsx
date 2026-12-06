import { useEffect, useState } from "react"
import { useFetcher } from "react-router-dom"
import Fixjs from "./Fixjs"

export default function ShowContent(props){
    
    return  <div className="">
    
    <iframe srcDoc={Fixjs(props.content)} className="bg-dark"
     sandbox="allow-scripts"     height={"100%"} width={"800px"}/>
     </div>
}