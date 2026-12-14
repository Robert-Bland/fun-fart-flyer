import {config as c} from '../game/config'
import type {Gate} from '../game/logic'
import {type Pen,oval,box,stroke,shape,star,ink} from './paint'

export function drawCloud(p:Pen,x:number,y:number,s:number){
  p.save()
  p.translate(x,y)
  p.scale(s,s)
  const path='M-70 0 Q-92 -30 -50 -32 C-50 -77 17 -87 24 -40 Q59 -51 65 -21 Q93 -20 80 0 Q0 10 -70 0'
  shape(p,path,'#ccf5ff')
  p.translate(0,-8)
  shape(p,path,'#fff')
  p.restore()
}
export function drawSky(p:Pen,d:number){
  const sky=p.createLinearGradient(0,0,0,685)
  sky.addColorStop(0,'#45bbff')
  sky.addColorStop(.56,'#80e4ff')
  sky.addColorStop(1,'#fff8ce')
  p.fillStyle=sky
  p.fillRect(0,0,c.width,c.height)
  for(let i=0;i<18;i++) star(p,((i*137+43-d*.04)%420+420)%420,35+i*93%570,3+i%5,'#ffffffab')
  for(const [x,y,s] of [[15,117,.79],[360,207,1.04],[90,271,.37],[10,455,1.2],[360,512,.71],[212,557,.44]]){
    drawCloud(p,((x+110-d*.12)%610+610)%610-110,y,s)
  }
  for(let i=-1;i<7;i++){
    const x=i*105-(d*.22)%105
    const h=100+35*Math.cos((i+Math.floor(d*.22/105))*4)
    box(p,x-15,708-h,127,h+100,62,'#83ddd4')
    oval(p,x+12,753-h,6,11,'#b7f5db')
    oval(p,x+27,739-h,4,6,'#b7f5db')
  }
  for(let i=-1;i<12;i++){
    const x=i*47-(d*.4)%47
    oval(p,x,713,47,52+17*Math.cos((i+Math.floor(d*.4/47))*2),'#51c8ad')
    oval(p,x,724,43,45+17*Math.cos((i+Math.floor(d*.4/47))*2),'#30af9d')
  }
}
export function drawGround(p:Pen,d:number){
  box(p,0,c.floor,390,60,0,'#4a87c8')
  for(let i=-1;i<12;i++){
    const x=i*39-d%39
    box(p,x,724,38,36,5,'#a6e9ff',2,'#4885c0')
    box(p,x+4,732,30,23,3,'#d8faff')
  }
  box(p,-4,c.floor,399,17,4,'#49d288',3,ink)
  box(p,0,c.floor+2,390,6,2,'#ccff72')
  for(let i=0;i<12;i++) box(p,i*39-d%39,717,17,4,2,'#1eae90')
}
export function drawToilet(p:Pen,x:number){
  p.save()
  p.translate(x,c.floor-c.toiletHeight)
  shape(p,'M-20 34 L-17 66 Q-29 68 -26 81 H26 Q29 68 17 66 L20 34Z','#d2edff',3)
  box(p,-13,50,17,21,6,'white')
  shape(p,'M-36 14 Q-35 55 0 55 Q35 55 36 14Z','white',3)
  shape(p,'M-30 26 Q19 61 31 20 Q29 51 0 53 Q-22 53 -30 26','#adcefa')
  box(p,-40,0,80,19,9,'white',3)
  box(p,-34,11,68,5,3,'#bed6ff')
  oval(p,0,5,31,4,'#2196ec')
  p.restore()
}
export function drawWater(p:Pen,g:Gate,t:number){
  const y=g.center+g.gap/2,h=c.floor-c.toiletHeight-y+6
  p.save()
  p.translate(g.x,y)
  box(p,-23,0,46,h,10,'#239ff5',3,'#1762ad')
  box(p,-20,2,34,h-3,9,'#4fe4ff')
  for(let i=0;i<h-30;i+=46){
    const a=12+((i-t*96)%(h-30)+h-30)%(h-30)
    box(p,-15,a,5,15,3,'#dfffff')
    box(p,7,a-6,4,10,2,'#b1fbff')
  }
  shape(p,'M-22 22 C-39 28 -36 -4 -16 3 Q0 -12 14 2 C38 -4 39 30 21 21 L19 16 Q11 29 4 15 Q-6 30 -13 14Z','#94f8ff',2.5,'#1762ad')
  stroke(p,'M-27 12 Q-25 6 -16 8 M-10 7 Q0 0 8 6','white',4)
  for(const side of [-1,1]) oval(p,side*36,4+10*Math.sin(t*6+side),3,5,'#48dfff',1.5,'#1762ad')
  p.restore()
}
export function drawPaper(p:Pen,g:Gate,t:number){
  p.save()
  p.translate(g.x,0)
  const h=g.center-g.gap/2
  box(p,-29,-10,58,h+10,5,'#fffdf6',3)
  box(p,18,10,9,h-14,3,'#e1def6')
  for(let y=44+(t*30)%51;y<h-6;y+=51){
    for(let x=-24;x<24;x+=10) box(p,x,y,6,2,1,'#c6c6e6')
  }
  box(p,-36,-9,62,56,16,'#f5f5ff',3)
  box(p,-32,28,52,15,7,'#d7dcfa')
  oval(p,23,18,14,29,'#f6faff',3)
  oval(p,23,18,6,14,'#ae693e',2)
  stroke(p,'M-25 11 H1','white',7)
  p.restore()
}
export function drawBean(p:Pen,x:number,y:number,gold:boolean,t:number){
  p.save()
  p.translate(x,y)
  p.rotate(.3*Math.sin(t*4))
  if(gold){
    oval(p,0,0,24,24,'#fff9a57d')
    star(p,-16,-14,7)
    star(p,15,10,8)
  }
  shape(p,'M-15 1 C-14 -15 5 -23 13 -12 Q20 -3 9 3 Q5 4 4 10 C0 24 -18 16 -15 1Z',gold?'#ffb000':'#e24758',3)
  shape(p,'M-13 1 C-12 -12 5 -20 12 -11 Q16 -6 6 -1 C0 1 5 12 -6 12 Q-14 10 -13 1',gold?'#ffe746':'#ff8763')
  stroke(p,'M-8 -2 Q-6 -8 1 -10','#fffad7',4)
  if(gold) star(p,4,-3,7)
  p.restore()
}

