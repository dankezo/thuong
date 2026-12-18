function signal(){window.postMessage({source:'thuong-installed'},location.origin)}
window.addEventListener('message',e=>{
 if(e.source!==window||e.origin!==location.origin||!chrome.runtime.id)return
 if(e.data?.source==='thuong-check')signal()
 if(e.data?.source==='thuong-plan')chrome.runtime.sendMessage(e.data)
})
signal()
