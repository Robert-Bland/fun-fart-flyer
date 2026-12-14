import {config as c} from './config'

export type Gate = {x:number, center:number, gap:number, gold:boolean, offset:number, taken:boolean, passed:boolean}
export type Run = {y:number, vy:number, score:number, distance:number, gates:Gate[], dead:boolean}
export type Box = {x:number,y:number,w:number,h:number}
export function difficulty(score:number) {
  const fraction = Math.min(1, Math.max(0, score / c.capScore))
  return {
    speed:c.speed + fraction*(c.maxSpeed-c.speed),
    gap:c.gap - fraction*(c.gap-c.minGap)
  }
}
function spawn(x:number, previous:number, score:number, random:()=>number):Gate {
  const delta = (random()*2-1)*c.maxJump
  return {x,center:Math.max(c.minCenter,Math.min(c.maxCenter,previous+delta)),
    gap:difficulty(score).gap,gold:random()<c.goldChance,offset:(random()*2-1)*c.beanOffset,
    taken:false,passed:false}
}
export function newRun(random=Math.random):Run {
  return {y:c.startY,vy:0,score:0,distance:0,dead:false,gates:[spawn(c.firstX,c.startY,0,random)]}
}
export function flap(run:Run) {
  // Reset velocity so even a late rescue gets a full jump.
  run.vy = -c.thrust
}
export function circles(y:number) {
  return [{x:c.x+c.headX,y,r:c.head},{x:c.x+c.bodyX,y:y+c.bodyY,r:c.body}]
}
export function boxes(g:Gate):Box[] {
  const top=g.center-g.gap/2, bottom=g.center+g.gap/2
  const rim=c.floor-c.toiletHeight
  function rect(half:number,y:number,end:number) {
    return {x:g.x-half+c.inset, y, w:2*(half-c.inset), h:end-y}
  }
  return [rect(c.paperHalf,0,top-c.inset),rect(c.rollHalf,0,c.rollHeight-c.inset),
    rect(c.jetHalf,bottom+c.inset,rim+12),rect(c.toiletHalf,rim+c.inset,rim+21),
    rect(31,rim+21,rim+43),rect(20,rim+43,c.floor)]
}
export function collision(run:Run) {
  for(const p of circles(run.y)) {
    if(p.y<=p.r || p.y+p.r>=c.floor) return true
    for(const gate of run.gates) {
      for(const b of boxes(gate)) {
        const dx=Math.max(b.x-p.x,0,p.x-b.x-b.w)
        const dy=Math.max(b.y-p.y,0,p.y-b.y-b.h)
        if(dx*dx+dy*dy<=p.r*p.r) return true
      }
    }
  }
  return false
}
export type Award={points:number,x:number,y:number,gold:boolean}
export function tick(run:Run,invincible=false,random=Math.random):Award[] {
  const awards:Award[]=[]
  if(run.dead) return awards
  run.vy=Math.min(c.maxFall,run.vy+c.gravity*c.step)
  run.y+=run.vy*c.step
  const scroll=difficulty(run.score).speed*c.step
  run.distance+=scroll
  for(const g of run.gates) g.x-=scroll
  if(invincible) run.y=Math.max(c.head,Math.min(run.y,c.floor-c.head))
  else if(collision(run)) {
    run.dead=true
    return awards
  }
  for(const g of run.gates) {
    const y=g.center+g.offset
    if(!g.taken && Math.hypot(g.x-c.x-c.headX,y-run.y)<=c.pickup) {
      g.taken=true
      awards.push({points:g.gold?c.golden:c.regular,x:g.x,y,gold:g.gold})
    }
    if(!g.passed && g.x+c.toiletHalf<c.x+c.bodyX-c.body) {
      g.passed=true
      awards.push({points:c.clear,x:c.x,y:run.y,gold:false})
    }
  }
  for(const a of awards) run.score+=a.points
  const last=run.gates[run.gates.length-1]
  // Freeze the opening at spawn so a pickup can't shrink it around the player.
  if(last.x+c.spacing<=c.width+c.toiletHalf)
    run.gates.push(spawn(last.x+c.spacing,last.center,run.score,random))
  if(run.gates[0].x < -c.toiletHalf) run.gates.shift()
  return awards
}
