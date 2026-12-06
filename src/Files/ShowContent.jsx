import { useEffect, useState } from "react"
import { useFetcher } from "react-router-dom"

export default function ShowContent(props){
    
    return  <div className="">
    {<iframe srcDoc={`<style>${props.content.css}</style>${props.content.html}<script>${props.content.script}</script>`}
     sandbox="allow-scripts"     height={"100%"} width={"700px"}/>}
     </div>
}