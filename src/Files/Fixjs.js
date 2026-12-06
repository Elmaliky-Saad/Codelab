export default function Fixjs(attr){
    const fixjs=attr.script.replaceAll(/<\/script>|<\/SCRIPT>|<\/script >/g,"X")
    const worker = new Worker(
    new URL("./Worker.js", import.meta.url)
);
    worker.postMessage(attr.script)
    worker.onmessage=(message)=>{
    console.log(message.data) 
    }
    return `<style>${attr.css}</style>${attr.html}`
}