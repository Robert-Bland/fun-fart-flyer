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
  expect(difficulty(9999)).toEqual({speed:c.maxSpeed,gap:c.minGap})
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
