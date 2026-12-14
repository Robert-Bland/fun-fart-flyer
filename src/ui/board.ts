import {scores,clear} from '../storage/local'
import {el,show} from './dom'
function list(){
  const rows=el('list')
  rows.replaceChildren()
  if(!scores.length) rows.textContent='Your first flight goes here!'
  scores.forEach((entry,index)=>{
    const li=document.createElement('li')
    const date=new Date(entry.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})
    const cells=[String(index+1),entry.name,date,String(entry.score)]
    ;['strong','span','time','b'].forEach((tag,i)=>{
      const cell=document.createElement(tag)
      cell.textContent=cells[i]
      if(tag==='time') cell.title=new Date(entry.date).toLocaleString()
      li.append(cell)
    })
    rows.append(li)
  })
  show('clear',scores.length>0)
}
export function board(score?:number,message=''){
  const over=score!==undefined
  el('result').textContent=over?'Game over':'Top scores'
  el('final').textContent=String(score)+' pts'
  el('best').textContent=message
  for(const id of ['final','again','top']) show(id,over)
  show('best',!!message)
  list()
  el('leaderboard').scrollTop=0
}
el('clear').onclick=()=>{
  if(!confirm('Clear all scores on this device?')) return
  if(!clear()) alert('Could not clear saved scores.')
  show('best',false)
  list()
}
