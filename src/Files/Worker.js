self.onmessage=(message)=>{
    console.log(message.data)
    self.postMessage("saad data")
}