import {initWardrobe,openWardrobe,trackUnlock,unlockMessage} from './ui/wardrobe'
import './ui/style.css'
import {el,show} from './ui/dom'
import {board} from './ui/board'
import {read,save,record} from './storage/local'
import {active,portrait,initFaces} from './faces/picker'
import {unlock,fart,music} from './audio/sound'
import {config as c} from './game/config'
import {newRun,flap,tick,difficulty} from './game/logic'
import {drawHome,drawRun,resetEffects,burst,reward} from './render/frame'
import {register} from './ui/update'

const canvas=el<HTMLCanvasElement>('game')
const p=canvas.getContext('2d',{alpha:false})!
function resize(){
  const ratio=window.devicePixelRatio||1
  canvas.width=Math.round(canvas.clientWidth*ratio)
  canvas.height=Math.round(canvas.clientHeight*ratio)
  p.setTransform(canvas.width/c.width,0,0,canvas.height/c.height,0,0)
  p.lineJoin=p.lineCap='round'
}
new ResizeObserver(resize).observe(canvas)
resize()
const debug=new URLSearchParams(location.search).get('debug')==='1'
const god=el<HTMLInputElement>('god')
const points=el('points')
let muted=read('mute')==='1'
let musicOn=read('music')!=='0'
const musicButton=document.createElement('button')
musicButton.className='round'
musicButton.style.cssText='position:absolute;left:14cqw;pointer-events:auto'
el('hud').append(musicButton)
function musicIcon(){
  musicButton.setAttribute('aria-label',musicOn?'Turn music off':'Turn music on')
  musicButton.setAttribute('aria-pressed',String(musicOn))
  musicButton.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 17V6L20 3V14M9 9L20 6"/><g fill="#222050"><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="14" rx="3" ry="2.5"/></g>'+(musicOn?'':'<path stroke="#ef3856" d="M3 3L21 21"/>')+'</svg>'
}
musicButton.onclick=()=>{
  musicOn=!musicOn
  save('music',musicOn?'1':'0')
  unlock(muted)
  musicIcon()
  musicButton.blur()
}
musicIcon()
let first=!read('hint')
let run=newRun()
let clock=0,squeezeUntil=0,accumulator=0
let previous=performance.now(),fps=60
type Screen='home'|'ready'|'flying'|'paused'|'picker'|'wardrobe'|'leaderboard'
let screen:Screen='home'
let resumeTo:Screen='ready'

function display(next:Screen){
  screen=next
  if(next!=='flying') music(false)
  for(const id of ['home','ready','paused','picker','wardrobe','leaderboard']) show(id,id===screen)
  const play=next==='ready'||next==='flying'
  show('outfits',next==='home')
  show('points',play)
  show('pause',play)
  show('hud',play||next==='home')
  show('hint',first)
  show('debug',debug&&play)
  if(document.activeElement instanceof HTMLElement) document.activeElement.blur()
}
function muteIcon(){
  const icon=muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14'
  el('mute').innerHTML='<svg viewBox="0 0 24 24"><path fill="#222050" d="M2 9h4l6-5v16l-6-5H2z"/><path d="'+icon+'"/></svg>'
  el('mute').setAttribute('aria-label',muted?'Sound on':'Mute')
}
el('mute').onclick=()=>{
  muted=!muted
  save('mute',muted?'1':'0')
  unlock(muted)
  muteIcon()
  el('mute').blur()
}
function start(){
  unlock(muted)
  first=false
  save('hint','1')
  run=newRun()
  if(debug) run.score=Math.min(59,Math.max(0,Math.floor(Number(new URLSearchParams(location.search).get("score"))||0)))
  points.textContent=String(run.score)
  resetEffects()
  squeezeUntil=clock=accumulator=0
  unlockMessage(true)
  display('ready')
}
function action(){
  if(screen==='home') return start()
  if(screen==='paused') return resume()
  if(screen!=='flying'&&screen!=='ready') return
  unlock(muted)
  if(screen==='ready') display('flying')
  flap(run)
  squeezeUntil=clock+c.squeeze
  burst(run.y,clock)
  fart()
}
function pause(){
  if(screen!=='flying'&&screen!=='ready') return
  resumeTo=screen
  display('paused')
}
function resume(){
  unlock(muted)
  previous=performance.now()
  display(resumeTo)
}
function finish(){
  fart(true)
  display('leaderboard')
  if(debug) return board(run.score,'Practice • scores off')
  const result=record(active?.name??'Player',run.score)
  board(run.score,unlockMessage(false)+(result.high?'★ NEW HIGH SCORE! ★ ':'')+(result.saved?'':'Session only'))
}
initWardrobe(()=>{
  display('wardrobe')
  openWardrobe()
},()=>display('home'))
el('pause').onclick=pause
el('resume').onclick=resume
el('faces').onclick=()=>display('picker')
el('scores').onclick=()=>{display('leaderboard');board()}
el('again').onclick=el('start').onclick=start
for(const b of document.querySelectorAll<HTMLButtonElement>('.back')) b.onclick=()=>display('home')
canvas.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary) return
  e.preventDefault()
  action()
}
canvas.onpointerup=()=>{if(screen==='ready'||screen==='flying') unlock(muted)}
window.onkeydown=e=>{
  if(e.target instanceof HTMLInputElement||e.target instanceof HTMLButtonElement) return
  if(e.code==='Escape') pause()
  if(e.code!=='Space') return
  e.preventDefault()
  if(!e.repeat) action()
}
document.oncontextmenu=e=>e.preventDefault()
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause()})
window.addEventListener('pagehide',pause)
window.addEventListener('blur',pause)

function frame(now:number){
  const elapsed=(now-previous)/1000
  previous=now
  if(elapsed>0) fps=.94*fps+.06/elapsed
  if(screen==='paused'||screen==='leaderboard'||screen==='picker'||screen==='wardrobe'){
    requestAnimationFrame(frame)
    return
  }
  music(screen==='flying'&&musicOn&&!muted,run.shower)
  accumulator+=Math.min(c.maxFrame,Math.max(0,elapsed))
  while(accumulator>=c.step){
    accumulator-=c.step
    clock+=c.step
    if(screen==='ready') run.y=c.startY+Math.sin(clock*c.bobRate)*c.bob
    if(screen!=='flying') continue
    for(const a of tick(run,debug&&god.checked)){
      trackUnlock(run.score,debug)
      reward(a,clock)
      points.textContent=String(run.score)
      if(a.gold) fart(true)
    }
    if(run.dead){finish();break}
  }
  if(screen==='home') drawHome(p,clock,portrait)
  else drawRun(p,run,clock,portrait,clock<squeezeUntil,debug)
  if(debug){
    const d=difficulty(run.score)
    document.querySelector('output')!.textContent=Math.round(fps)+' FPS • speed '+d.speed.toFixed(1)+' • gap '+d.gap.toFixed(1)
  }
  requestAnimationFrame(frame)
}
muteIcon()
display('home')
void initFaces()
register()
requestAnimationFrame(frame)

