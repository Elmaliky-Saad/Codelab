let db

const dbpromise= new Promise((resolve,reject)=>{
const request = indexedDB.open("CodelabDB", 1)
request.onupgradeneeded = (event)=>{
    const db = event.target.result
    db.createObjectStore("projects", { keyPath: "id" })
}
request.onsuccess = (event) => {
     db = event.target.result
    resolve(db)
}

request.onerror = (event) => {
    reject(event.target.result)
}})
export async function addproject(project){
   const db=await dbpromise
    const transaction=await db.transaction("projects","readwrite")
    const store=await transaction.objectStore("projects")
  store.put(project)
}
export  async function getprojects(){
    const db=await dbpromise
   const transaction=db.transaction("projects","readonly")
   const store=transaction.objectStore("projects")
    const request = store.getAll()
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
    })
}
export  async function deleteproject(id){
    const db=await dbpromise
    const transaction=db.transaction("projects","readwrite")
    const store=transaction.objectStore("projects")
   const request= store.delete(id)
   return new Promise((resolve,reject)=>{
    request.onsuccess=()=>resolve()
    request.onerror=()=>reject(request.error)
   })
}
