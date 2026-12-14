type Entry={name:string,score:number,date:string}
const key=(s:string)=>'fun-fart-flyer:'+s
export function read(s:string){
  try{return localStorage.getItem(key(s))} catch{return null}
}
export function save(s:string,value:string){
  try{localStorage.setItem(key(s),value);return true} catch{return false}
}
function load():Entry[]{
  try{return JSON.parse(read('scores')??'[]').slice(0,10)} catch{return []}
}
export let scores=load()
export function record(name:string,score:number){
  const high=score>(scores[0]?.score??0)
  scores=[{name,score,date:new Date().toISOString()},...scores]
    .sort((a,b)=>b.score-a.score).slice(0,10)
  return {high,saved:save('scores',JSON.stringify(scores))}
}
export function clear(){
  scores=[]
  return save('scores','[]')
}
