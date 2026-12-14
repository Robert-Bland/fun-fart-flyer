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
function drawBalloon(p:Pen,x:number,y:number){
  p.save()
  p.translate(x,y)
  p.globalAlpha=.72
  stroke(p,'M-9 12L-5 28M9 12L5 28','#977687',1.6)
  oval(p,0,-3,18,22,'#ff9193',1.8,'#c3768b')
  oval(p,0,-3,11,22,'#fff3bd')
  oval(p,0,-3,5,22,'#ff9393')
  box(p,-7,24,14,10,3,'#dc9165',1.5,'#a87668')
  box(p,-8,24,16,3,1,'#ffdf91')
  oval(p,-10,-14,2,4,'white')
  p.restore()
}
function drawBird(p:Pen,x:number,y:number,t:number){
  p.save()
  p.translate(x,y)
  p.globalAlpha=.82
  shape(p,'M-8 0L-15 3L-6 5Z','#ffb75c')
  shape(p,'M4 0L16 -4L12 4L5 6Z','#739cc5')
  oval(p,0,2,10,6,'white',1.4,'#7198b4')
  oval(p,-5,0,1.3,1.3,'#4a6690')
  p.translate(2,2)
  p.rotate(Math.sin(t*8)*.85)
  shape(p,'M-3 1Q0 -9 10 -8Q9 5 -3 1','#b7ddfa',1.2,'#7198b4')
  p.restore()
}
function drawVillage(p:Pen,d:number){
  for(let i=-1;i<6;i++){
    const k=i+Math.floor(d*.31/93)
    const x=i*93-(d*.31)%93
    p.save()
    p.translate(x,646+Math.sin(k*9)*15)
    p.globalAlpha=.75
    box(p,-21,-22,42,60,4,'#fff2c6')
    box(p,8,-38,7,16,1,'#cb91a2')
    shape(p,'M-27 -20L0 -43L27 -20Z',k%2?'#fc9494':'#869ee4',2,'#7597b2')
    oval(p,0,-30,4,4,'#fff9c9')
    for(const dx of [-15,5]) box(p,dx,-13,10,12,2,'#78bee1',2,'white')
    box(p,32,-8,5,36,2,'#7ebfa7')
    oval(p,34,-12,12,24,'#64d1aa')
    oval(p,30,-19,4,9,'#a2e68f')
    p.restore()
  }
}
export function drawSky(p:Pen,d:number,t:number){
  const sky=p.createLinearGradient(0,0,0,685)
  sky.addColorStop(0,'#45bbff')
  sky.addColorStop(.56,'#80e4ff')
  sky.addColorStop(1,'#fff8ce')
  p.fillStyle=sky
  p.fillRect(0,0,c.width,c.height)
  oval(p,305,93,55,55,'#fff9bc38')
  oval(p,305,93,43,43,'#fff9bc60')
  oval(p,305,93,32,32,'#fff6b5')
  for(let i=0;i<18;i++) star(p,((i*137+43-d*.04)%420+420)%420,35+i*93%570,3+i%5,'#ffffffab')
  for(const [x,y,s] of [[15,117,.79],[360,207,1.04],[90,271,.37],[10,455,1.2],[360,512,.71],[212,557,.44]]){
    drawCloud(p,((x+110-d*.12)%610+610)%610-110,y,s)
  }
  drawBalloon(p,((d*.075+t*9+445)%560)-65,275+Math.sin(t*.85)*15)
  const bx=475-(t*41+d*.13+355)%630
  for(let i=0;i<3;i++) drawBird(p,bx+i*32,94+i%2*17+Math.sin(t*2+i)*7,t+i*.3)
  for(let i=-1;i<7;i++){
    const x=i*105-(d*.22)%105
    const h=100+35*Math.cos((i+Math.floor(d*.22/105))*4)
    box(p,x-15,708-h,127,h+100,62,'#83ddd4')
    oval(p,x+12,753-h,6,11,'#b7f5db')
    oval(p,x+27,739-h,4,6,'#b7f5db')
  }
  drawVillage(p,d)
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
  // Friendly porcelain faces make the bowl readable even on small screens.
  for(const side of [-1,1]){
    oval(p,side*13,31,3.2,4.4,ink)
    oval(p,side*13-1,29.5,1.1,1.4,'white')
    oval(p,side*20,37,4,2,'#ffafbc')
    oval(p,side*17,75,3,2,'#7698c8',1,'#4c689d')
    oval(p,side*17,74,1.5,.7,'white')
    star(p,side*32,7,4)
  }
  stroke(p,'M-5 36Q0 43 5 36',ink,2.3)
  stroke(p,'M-10 60V67 M-10 71H4','white',3)
  stroke(p,'M-29 24H-20','white',2)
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
    if(y+35<h){
      oval(p,-3,y+24,10,10,'#f2f1fc')
      star(p,-3,y+24,8,'#d6d7f2')
    }
    for(let x=-24;x<24;x+=10) box(p,x,y,6,2,1,'#c6c6e6')
  }
  shape(p,'M8 '+(h-2)+' l19 -17 v13 q0 4 -5 4Z','#d7dcfa')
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

