export function el<T extends HTMLElement=HTMLElement>(id:string){
  return document.getElementById(id) as T
}
export function show(id:string,visible:boolean){
  el(id).hidden=!visible
}
