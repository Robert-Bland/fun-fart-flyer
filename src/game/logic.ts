import {config as c} from './config'

export type Gate = {x:number, center:number, gap:number, gold:boolean, offset:number, taken:boolean, passed:boolean}
type Drop={x:number,y:number,vx:number,vy:number,passed:boolean}
export type Run = {drops:Drop[],nextShower:number,showerGoal:number,showerNumber:number,shower:boolean,dodged:number,nextDrop:number,y:number, vy:number, score:number, distance:number, gates:Gate[], dead:boolean}
export type Box = {x:number,y:number,w:number,h:number}
export function difficulty(score:number) {
  const fraction = Math.min(1, Math.max(0, score / c.capScore))
  // Each ramp keeps its gain. Geometric decay bounds the fastest possible flight.
  const phase=Math.max(0,score-c.rampEvery)
  const completed=Math.floor(phase/c.rampEvery)
  const progress=Math.min(1,(phase%c.rampEvery)/c.rampLength)
  const factor=c.rampDecay**completed
  const boost=c.rampGain*((1-factor)/(1-c.rampDecay)+progress*factor)
  return {
    speed:c.speed + fraction*(c.maxSpeed-c.speed)+boost,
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
  return {drops:[],nextShower:c.showerAt,showerGoal:c.firstShower,showerNumber:0,shower:false,dodged:0,nextDrop:0,y:c.startY,vy:0,score:0,distance:0,dead:false,gates:[spawn(c.firstX,c.startY,0,random)]}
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
    for(const d of run.drops){
      if(Math.hypot(p.x-d.x,p.y-d.y)<=p.r+c.dropRadius) return true
    }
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
function advanceShower(run:Run,random:()=>number){
  run.nextDrop-=c.step
  if(run.nextDrop<=0 && run.dodged+run.drops.filter(d=>!d.passed).length<run.showerGoal){
    // Lock the target at launch. Nothing tracks the player after leaving the sky.
    const x=c.width-90*random()
    const y=-24
    const aim=run.dodged%3===2 ? c.minAim+random()*(c.maxAim-c.minAim)
      : Math.max(c.minAim,Math.min(c.maxAim,run.y+(random()*2-1)*c.aimSpread))
    run.drops.push({x,y,vx:(c.x-x)/c.flightTime,vy:(aim-y)/c.flightTime,passed:false})
    run.nextDrop+=c.dropInterval
  }
  for(const d of run.drops){
    d.x+=d.vx*c.step
    d.y+=d.vy*c.step
  }
}
function countDodges(run:Run,awards:Award[],random:()=>number){
  for(const d of run.drops){
    if(d.passed) continue
    if(d.x+c.dropRadius<c.x+c.bodyX-c.body || d.y-c.dropRadius>c.floor){
      d.passed=true
      run.score++
      run.dodged++
      awards.push({x:c.x,y:run.y,points:1,gold:false})
    }
  }
  run.drops=run.drops.filter(d=>d.x>-30 && d.y<c.floor+30)
  if(run.dodged===run.showerGoal){
    run.shower=false
    // Anchor each draw to its score block to prevent drift and back-to-back showers.
    const centerScore=c.showerAt+run.showerNumber*c.showerEvery
    const jitter=Math.floor(random()*(2*c.showerJitter+1))-c.showerJitter
    run.nextShower=centerScore+jitter
    run.drops=[]
    const center=Math.max(c.minCenter,Math.min(c.maxCenter,run.y))
    run.gates=[spawn(c.firstX,center,run.score,random)]
  }
}
export function tick(run:Run,invincible=false,random=Math.random):Award[] {
  const awards:Award[]=[]
  if(run.dead) return awards
  run.vy=Math.min(c.maxFall,run.vy+c.gravity*c.step)
  run.y+=run.vy*c.step
  const scroll=difficulty(run.score).speed*c.step
  run.distance+=scroll
  if(run.shower) advanceShower(run,random)
  for(const g of run.gates) g.x-=scroll
  if(invincible) run.y=Math.max(c.head,Math.min(run.y,c.floor-c.head))
  else if(collision(run)) {
    run.dead=true
    return awards
  }
  if(run.shower){
    countDodges(run,awards,random)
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
  // Keep the full value of a bean that crosses 60 and still require a full shower.
  if(run.score>=run.nextShower){
    run.dodged=0
    run.nextDrop=0
    // Roll once on entry so the score counter and the last spawn agree.
    if(run.showerNumber>0){
      const choices=c.maxShower-c.minShower+1
      run.showerGoal=c.minShower+Math.min(choices-1,Math.floor(random()*choices))
    }
    run.showerNumber++
    run.shower=true
    run.gates=[]
    return awards
  }
  const last=run.gates[run.gates.length-1]
  // Freeze the opening at spawn so a pickup can't shrink it around the player.
  if(last.x+c.spacing<=c.width+c.toiletHalf)
    run.gates.push(spawn(last.x+c.spacing,last.center,run.score,random))
  if(run.gates[0].x < -c.toiletHalf) run.gates.shift()
  return awards
}
