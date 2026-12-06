export default function Fixjs(attr){
    const fixjs=attr.script.replaceAll("</script>"|"</SCRIPT>"|"</script >","<\\/script>")
    return `<style> ${attr.css}</style>${attr.html}<script>${fixjs}</script>`
}