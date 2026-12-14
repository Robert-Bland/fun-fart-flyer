import {el} from '../ui/dom'

const canvas=el<HTMLCanvasElement>('crop')
const p=canvas.getContext('2d')!
const zoom=el<HTMLInputElement>('zoom')
type Point={x:number,y:number}
const touches=new Map<number,Point>()
let photo=new Image()
let scale=1,x=0,y=0,base=1
const size=canvas.width

// Separate layers keep the guide out of both the saved crop and the photo pixels.
const frame=document.createElement('div')
frame.style.cssText='position:relative;margin:auto'
canvas.before(frame)
frame.append(canvas)
const guide=document.createElement('div')
guide.style.cssText='position:absolute;inset:0;pointer-events:none;opacity:.65'
guide.setAttribute('aria-hidden','true')
guide.innerHTML=`<svg viewBox="0 0 44 44" style="width:100%;height:100%;stroke-width:.8;filter:drop-shadow(0 1px 2px #12204e)">
  <g fill="none" stroke="white">
    <ellipse cx="22" cy="22" rx="16.7" ry="20" stroke-dasharray="2 1.5"/>
    <path d="M3 21H41 M22 5V38" opacity=".42" stroke-dasharray="1 1"/>
    <path d="M7 21 Q13 15 19 21 Q13 27 7 21 M25 21 Q31 15 37 21 Q31 27 25 21" fill="#fff3"/>
    <circle cx="13" cy="21" r="1.7"/><circle cx="31" cy="21" r="1.7"/>
    <path d="M14 31 Q22 35 30 31 M19 27 Q22 29 25 27"/>
  </g>
</svg>`
frame.append(guide)
document.querySelector('#editor p')!.textContent='Match your eyes and smile to the guide. Drag to move, pinch or slide to zoom.'
function redraw(){
  // Limit translation so even a very wide photo always covers the circle.
  const w=photo.width*scale,h=photo.height*scale
  x=Math.min(0,Math.max(size-w,x))
  y=Math.min(0,Math.max(size-h,y))
  p.fillStyle='white'
  p.fillRect(0,0,size,size)
  p.drawImage(photo,x,y,w,h)
  zoom.value=String(scale/base)
}
export async function loadCrop(file:File){
  const image=new Image()
  const url=URL.createObjectURL(file)
  try{
    image.src=url
    await image.decode()
    photo=image
    base=size/Math.min(photo.width,photo.height)
    scale=base
    x=(size-photo.width*scale)/2
    y=(size-photo.height*scale)/2
    touches.clear()
    redraw()
  }finally{URL.revokeObjectURL(url)}
}
function point(e:MouseEvent){
  const r=canvas.getBoundingClientRect()
  return {x:(e.clientX-r.left)*size/r.width,y:(e.clientY-r.top)*size/r.height}
}
function gesture(){
  const [a,b=a]=touches.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)}
}
function move(from:Point,to:Point,target:number){
  const next=Math.min(base*6,Math.max(base,target))
  x=to.x-(from.x-x)*next/scale
  y=to.y-(from.y-y)*next/scale
  scale=next
  redraw()
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,point(e))
}
canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId)) return
  const before=gesture()
  touches.set(e.pointerId,point(e))
  const after=gesture()
  move(before,after,before.distance?scale*after.distance/before.distance:scale)
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{touches.delete(e.pointerId)}
canvas.onwheel=e=>{
  e.preventDefault()
  move(point(e),point(e),scale*Math.exp(-e.deltaY*.002))
}
zoom.oninput=()=>{
  const center={x:size/2,y:size/2}
  move(center,center,base*Number(zoom.value))
}
export function cropped(){
  const result=document.createElement('canvas')
  result.width=result.height=256
  const ctx=result.getContext('2d')!
  // Discard the corners so no extra background is saved.
  ctx.beginPath()
  ctx.arc(128,128,128,0,Math.PI*2)
  ctx.clip()
  ctx.drawImage(canvas,0,0,256,256)
  return result.toDataURL('image/png')
}
export function release(){
  photo=new Image()
  p.clearRect(0,0,size,size)
}
