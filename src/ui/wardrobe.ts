import {earned,equipped,outfits,type Outfit} from '../game/outfits'
import {drawFlyer,wear,worn} from '../render/flyer'
import {portrait} from '../faces/picker'
import {scores,read,save} from '../storage/local'
import {el} from './dom'

// Keep rewards if the leaderboard is cleared, and credit scores from older versions.
let best=Math.max(Number(read('wardrobeBest'))||0,scores[0]?.score??0)
let unlocked:Outfit[]=[]

export function initWardrobe(open:()=>void,close:()=>void){
  save('wardrobeBest',String(best))
  wear(equipped(read('outfit'),best))
  const button=document.createElement('button')
  button.id='outfits'
  button.innerHTML='<svg viewBox="0 0 24 24"><path fill="#ba9aff" d="M8 3q4 6 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5Z"/></svg>Outfits'
  button.onclick=open
  el('hud').append(button)
  const panel=document.createElement('section')
  panel.id='wardrobe'
  panel.hidden=true
  panel.className='panel'
  panel.innerHTML='<h1>Outfits</h1><p id="progress"></p><div id="costumes"></div><button class="go">Done</button>'
  panel.querySelector('button')!.onclick=close
  document.querySelector('main')!.append(panel)
}
export function trackUnlock(score:number,practice:boolean){
  if(practice||score<=best) return
  const newItems=earned(best,score,practice)
  best=score
  if(newItems.length){
    unlocked.push(...newItems.map(o=>o.name))
    save('wardrobeBest',String(best))
  }
}
export function unlockMessage(reset:boolean){
  if(reset) unlocked=[]
  return unlocked.length?'Unlocked '+unlocked.join(', ')+'! ':''
}
export function openWardrobe(){
  const grid=el('costumes')
  grid.replaceChildren()
  const next=outfits.find(o=>o.points>best)
  el('progress').textContent=next?'Score '+next.points+' in one flight to unlock '+next.name+'!':'All outfits unlocked!'
  for(const item of outfits){
    const locked=best<item.points
    const button=document.createElement('button')
    button.disabled=locked
    button.setAttribute('aria-pressed',String(worn===item.name))
    const canvas=document.createElement('canvas')
    canvas.width=240
    canvas.height=170
    const p=canvas.getContext('2d')!
    p.lineCap=p.lineJoin='round'
    drawFlyer(p,130,106,1.92,0,-.03,portrait,false,0,item.name)
    const title=document.createElement('strong')
    title.textContent=item.name
    const status=document.createElement('small')
    status.textContent=locked?item.points+' pts':worn===item.name?'Wearing':'Wear'
    button.append(canvas,title,status)
    button.onclick=()=>{
      if(locked) return
      wear(item.name)
      save('outfit',item.name)
      openWardrobe()
    }
    if(item.name==='Dragon'){
      const count=document.createElement('div')
      count.className='collection'
      count.textContent=outfits.filter(o=>o.points<=best).length+' / '+outfits.length+' owned'
      grid.append(count)
    }
    grid.append(button)
  }
}
