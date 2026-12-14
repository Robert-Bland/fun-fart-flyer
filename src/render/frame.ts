import {type Pen,star,ink,stroke,label} from './paint'
import {drawSky,drawGround,drawWater,drawPaper,drawBean,drawToilet} from './scene'
import {drawFlyer,drawPuff} from './flyer'
import {config as c} from '../game/config'
import {boxes,circles,type Run,type Award} from '../game/logic'

function drawTitle(p:Pen){
  p.save()
  p.translate(195,156)
  p.rotate(-.085)
  function line(text:string,y:number,width:number,size:number,color:string,depth:string){
    p.save()
    p.font='1000 '+size+'px "Arial Black",Arial,sans-serif'
    p.textAlign='center'
    p.textBaseline='middle'
    p.scale(width/p.measureText(text).width,1)
    for(const [offset,edge,paint] of [[8,17,ink],[1,15,ink],[6,6,depth],[0,4,color]] as const){
      p.lineWidth=edge
      p.strokeStyle=p.fillStyle=paint
      p.strokeText(text,0,y+offset)
      p.fillText(text,0,y+offset)
    }
    p.restore()
  }
  line('FUN FART',-31,309,62,'#ffea49','#ff8b2f')
  line('FLYER',42,290,94,'#fffdf0','#ff5886')
  star(p,162,16,16,'#fff675')
  star(p,-166,32,12)
  star(p,113,-83,9)
  p.restore()
}
export function drawHome(p:Pen,t:number,photo:HTMLImageElement|null){
  drawSky(p,0,t)
  drawGround(p,0)
  drawTitle(p)
  const y=348+Math.sin(t*3)*7
  for(const [x,dy,r] of [[19,53,8],[42,27,16],[48,64,22],[84,49,30],[113,32,20],[141,17,13]]){
    drawPuff(p,x,y+dy,r+Math.sin(t*6+x)*2,1)
  }
  stroke(p,'M66 316 L109 312 M82 330 L102 328','white',4)
  drawBean(p,330,y-24,true,t)
  star(p,305,y+37,12)
  star(p,117,y-67,9)
  drawFlyer(p,192,y,2.22,t,-.16,photo,false)
}

type Puff={x:number,y:number,vx:number,vy:number,r:number,born:number}
let puffs:Puff[]=[]
let rewards:(Award & {born:number})[]=[]
export function resetEffects(){
  puffs=[]
  rewards=[]
}
export function burst(y:number,t:number){
  for(let i=0;i<c.puffCount;i++){
    puffs.push({x:c.x-31,y:y+16,vx:-40-Math.random()*112,vy:40+Math.random()*119,
      r:4+Math.random()*10,born:t})
  }
}
export function reward(award:Award,t:number){
  rewards.push({...award,born:t})
}
export function drawRun(p:Pen,run:Run,t:number,photo:HTMLImageElement|null,strain:boolean,debug:boolean){
  drawSky(p,run.distance,t)
  for(const g of run.gates){
    drawPaper(p,g,t)
    drawToilet(p,g.x)
    drawWater(p,g,t)
    if(!g.taken) drawBean(p,g.x,g.center+g.offset,g.gold,t)
  }
  drawGround(p,run.distance)
  puffs=puffs.filter(f=>t-f.born<c.puffTime)
  for(const f of puffs){
    const dt=t-f.born
    drawPuff(p,f.x+dt*f.vx,f.y+dt*f.vy,f.r*(.6+dt),1-dt/c.puffTime)
  }
  drawFlyer(p,c.x,run.y,1,t,Math.max(-.27,Math.min(.35,run.vy*.0008)),photo,strain)
  rewards=rewards.filter(a=>t-a.born<.65)
  for(const a of rewards) label(p,'+'+a.points,a.x,a.y-38-(t-a.born)*80,24,a.gold?'#ffef3d':'white')
  if(!debug) return
  p.strokeStyle='#dc005e'
  p.lineWidth=1.6
  for(const g of run.gates){
    for(const b of boxes(g)) p.strokeRect(b.x,b.y,b.w,b.h)
  }
  for(const b of circles(run.y)){
    p.beginPath()
    p.arc(b.x,b.y,b.r,0,Math.PI*2)
    p.stroke()
  }
}
