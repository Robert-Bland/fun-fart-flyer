export type Face={id:string,name:string,data:string}
function open(){
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('fun-fart-flyer',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('faces',{keyPath:'id'})
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
async function transaction<T>(action:(store:IDBObjectStore)=>IDBRequest<T>){
  const db=await open()
  try{
    return await new Promise<T>((resolve,reject)=>{
      const tx=db.transaction('faces','readwrite')
      const req=action(tx.objectStore('faces'))
      // Wait for commit, since quota errors can arrive after request success.
      tx.oncomplete=()=>resolve(req.result)
      tx.onabort=()=>reject(tx.error)
    })
  }finally{db.close()}
}
export const all=()=>transaction<Face[]>(store=>store.getAll())
export const put=(face:Face)=>transaction(store=>store.put(face))
export const remove=(id:string)=>transaction(store=>store.delete(id))
