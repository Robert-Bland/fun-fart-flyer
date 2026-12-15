import {earned,equipped,outfits} from './outfits'
import {it,expect} from 'vitest'
import {config as c} from './config'
import {newRun,collision,tick,difficulty,flap} from './logic'

function level(){
  const r=newRun(()=>0.5)
  r.gates[0].x=c.x
  return r
}
it.each([[false,2],[true,5]] as const)('scores a bean once, then one clear (gold %s)',(gold,value)=>{
  const r=level()
  r.gates[0].gold=gold
  tick(r)
  tick(r)
  expect(r.score).toBe(value)
  r.gates[0].x=0
  tick(r)
  tick(r)
  expect(r.score).toBe(value+1)
})
it('leaves a near miss safe inside the opening',()=>{
  const r=level()
  r.y-=c.gap/2-c.head+2
  expect(collision(r)).toBe(false)
  r.y-=4
  expect(collision(r)).toBe(true)
})
it.each([0,c.floor,c.startY-120,c.startY+120,c.floor-30])('ends at hazard y=%i',y=>{
  const r=level()
  r.y=y
  tick(r)
  expect(r.dead).toBe(true)
})
it('caps speed and gap',()=>{
  expect(difficulty(0)).toEqual({speed:c.speed,gap:c.gap})
  expect(difficulty(40).gap).toBeGreaterThan(c.minGap)
  expect(difficulty(40).speed).toBeGreaterThan(c.speed)
  expect(difficulty(c.capScore)).toEqual({speed:c.maxSpeed,gap:c.minGap})
})
it('keeps spawning and limits height changes',()=>{
  const r=newRun(()=>0)
  let center=r.gates[0].center
  for(let i=0;i<3200;i++){
    if(i%70===0) flap(r)
    tick(r,true,()=>1)
    const next=r.gates[0].center
    expect(Math.abs(next-center)).toBeLessThanOrEqual(c.maxJump)
    center=next
  }
  expect(r.score).toBeGreaterThan(10)
  expect(r.dead).toBe(false)
})

it('ramps for 50 points every 150 and stays bounded',()=>{
  for(const start of [150,300,450,600]){
    expect(difficulty(start).speed).toBe(difficulty(start-1).speed)
    expect(difficulty(start+25).speed).toBeGreaterThan(difficulty(start).speed)
    expect(difficulty(start+50).speed).toBeGreaterThan(difficulty(start+25).speed)
    expect(difficulty(start+51).speed).toBeCloseTo(difficulty(start+50).speed)
  }
  expect(difficulty(99999).speed).toBeLessThan(375)
})
it.each([58,59])('requires exactly 20 dodges after crossing from %i',score=>{
  const r=level()
  r.score=score
  tick(r)
  expect(r.shower).toBe(true)
  expect(r.gates).toHaveLength(0)
  for(let i=0;i<8000&&r.shower;i++) tick(r,true,()=>.5)
  expect(r.score).toBe(score+2+20)
  expect(r.drops).toHaveLength(0)
  expect(r.gates).toHaveLength(1)
  tick(r,true)
  expect(r.shower).toBe(false)
})
it('hits a drop before giving dodge credit',()=>{
  const r=level()
  r.shower=true
  r.gates=[]
  r.drops=[{x:c.x,y:r.y,vx:-150,vy:180,passed:false}]
  tick(r)
  expect(r.dead).toBe(true)
  expect(r.score).toBe(0)
})

it('randomizes once per block and resets the timer and counter on repeat showers',()=>{
  const r=level()
  r.score=58
  for(const [roll,target,goal] of [[0,145,20],[.999,275,50],[.5,360,30],[0,445,10]]){
    tick(r,true,()=>roll)
    expect(r.shower).toBe(true)
    expect(r.nextDrop).toBe(0)
    expect(r.dodged).toBe(0)
    const start=r.score
    for(let i=0;i<8500&&r.shower;i++) tick(r,true,()=>roll)
    expect(r.showerGoal).toBe(goal)
    expect(r.score).toBe(start+goal)
    expect(r.nextShower).toBe(target)
    expect(r.shower).toBe(false)
    r.score=target-1
    tick(r,true)
    expect(r.shower).toBe(false)
    Object.assign(r.gates[0],{x:c.x,center:r.y,offset:0,gold:true})
  }
})
it('spaces drops by 1125 milliseconds',()=>{
  const r=level()
  r.score=58
  tick(r,true)
  tick(r,true)
  for(let i=0;i<130;i++) tick(r,true)
  expect(r.drops).toHaveLength(1)
  for(let i=0;i<10;i++) tick(r,true)
  expect(r.drops).toHaveLength(2)
})

it('keeps the chosen length even when the next random samples change',()=>{
  const r=level()
  r.showerNumber=1
  r.nextShower=160
  r.score=158
  tick(r,true,()=>.25)
  expect(r.showerGoal).toBe(20)
  for(let i=0;i<3600&&r.shower;i++) tick(r,true,()=>.98)
  expect(r.shower).toBe(false)
  expect(r.score).toBe(180)
})

it('travels 20 percent slower over the same trajectory',()=>{
  const r=level()
  r.score=58
  tick(r,true)
  tick(r,true,()=>.5)
  const d=r.drops[0]
  expect(d.vx).toBeCloseTo(.8*(c.x-(c.width-45))/1.25)
  expect(d.vy).toBeCloseTo(.8*(r.y+24)/1.25)
})
it('awards each outfit once, including when a golden bean skips the threshold',()=>{
  expect(outfits.slice(1).map(o=>o.points)).toEqual([10,25,50,80,100,150,200,250,300,350])
  for(const o of outfits.slice(1)){
    expect(earned(o.points-1,o.points+4,false)).toEqual([o])
    expect(earned(o.points,o.points+4,false)).toEqual([])
    expect(equipped(o.name,o.points-1)).toBe('Hero')
    expect(equipped(o.name,o.points)).toBe(o.name)
  }
  expect(earned(0,400,true)).toEqual([])
  expect(equipped('missing',400)).toBe('Hero')
})
