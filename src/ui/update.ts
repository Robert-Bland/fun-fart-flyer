import {el,show} from './dom'
export function register(){
  if(!import.meta.env.PROD || !('serviceWorker' in navigator) || location.protocol==='file:') return
  const base=import.meta.env.BASE_URL
  navigator.serviceWorker.register(base+'sw.js',{scope:base}).then(reg=>{
    function promptUpdate(){
      if(!navigator.serviceWorker.controller||!reg.waiting) return
      show('update',true)
      el('update').onclick=()=>{
        navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})
        reg.waiting?.postMessage({type:'SKIP_WAITING'})
      }
    }
    promptUpdate()
    reg.addEventListener('updatefound',()=>{
      const worker=reg.installing
      worker?.addEventListener('statechange',()=>{
        if(worker.state==='installed') setTimeout(promptUpdate,0)
      })
    })
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden) void reg.update().catch(()=>{})
    })
  }).catch(()=>console.warn('Offline mode unavailable'))
}
