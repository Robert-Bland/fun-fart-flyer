import type {Outfit} from '../game/outfits'
import {type Pen,oval,box,shape,stroke,star,ink} from './paint'

// Cape, suit, boots and gloves, helmet, trim, leggings.
export const colors:Record<Outfit,string[]>={
  Hero:['#ff4855','#00c6c4','#ff5360','#fc465b','#ffe848','#5534bc'],
  Racer:['#fafaff','#146ae8','#ff3e50','#0865dc','#fffbe8','#102b66'],
  Firefighter:['#ffcd37','#343952','#ffae17','#ec3636','#ffe137','#222050'],
  Pirate:['#dc273d','#a92c48','#502e44','#35264e','#ffc858','#fbe5b5'],
  Knight:['#3283f4','#a7bce1','#7589b3','#8497bc','#f1faff','#445382'],
  Zombie:['#ab69ed','#835399','#88d567','#74ce72','#c8f77d','#634384'],
  Astronaut:['#4599ff','#fafbff','#ff7a2a','#f1f8ff','#76e6ff','#bbcff7'],
  Wizard:['#53249f','#8444e7','#ffcb35','#6331b5','#47dffd','#401f86'],
  Dino:['#46bd66','#65ce69','#ffb838','#54c676','#dbff8b','#209173'],
  King:['#d82453','#9c31d5','#ffcc32','#c73862','#fff2cf','#6c237c'],
  Dragon:['#632785','#c33c87','#ff932b','#7a3bae','#ffcc45','#451584']
}

export function drawCape(p:Pen,id:Outfit,color:string,t:number){
  if(id==='Dragon'){
    p.rotate(.15*Math.sin(t*9))
    shape(p,'M0 5 Q-18 -29 -51 -29 Q-39 -16 -52 -4 Q-34 -9 -31 6 Q-17 0 -13 14Z',color,3)
    stroke(p,'M-49 -27Q-23 -18 -14 5 M-30 4Q-27 -13 -48 -27','#ff83bc',2)
    return
  }
  if(id==='Astronaut'){
    box(p,-31,-8,26,25,5,'#bacced',3)
    for(const y of [-4,7]){
      box(p,-36,y,13,8,2,'#6772a3',2)
      shape(p,'M-36 '+y+' l-15 4 15 4Z','#ff9b35',1.5)
    }
    return
  }
  if(id==='Dino'){
    shape(p,'M0 2L-15 -10L-18 -2L-29 -11L-31 -3L-42 -9L-40 2Z','#ff9d28',2)
    shape(p,'M0 3Q-29 0 -51 -6Q-37 17 0 14Z',color,3)
    for(const x of [-31,-21,-11]) oval(p,x,5,2.5,2.5,'#18876e')
    return
  }
  shape(p,'M0 3 C-12 -14 -30 6 -46 -11 L-38 3 L-49 9 Q-28 20 0 11Z',color,3)
  if(id==='Racer'){
    for(let i=0;i<5;i++) for(let j=0;j<2;j++)
      if((i+j)%2===0) box(p,-37+i*6,-1+j*6,6,6,0,ink)
  }else if(id==='King'){
    for(let i=0;i<4;i++) oval(p,-39+i*3,10-i*5,4,4,'white',1)
  }else if(id==='Wizard'){
    for(const x of [-35,-22,-12]) star(p,x,4+Math.sin(x)*3,4,'#ffec68')
  }else stroke(p,'M-37 -3 Q-31 1 -19 -1',id==='Hero'?'#ff9c76':'#fff5ac',3)
}

// Decorations stay outside the facial features. They never affect collisions.
export function drawHeadgear(p:Pen,id:Outfit,t:number){
  p.save()
  p.translate(11,0)
  switch(id){
    case 'Racer':
      shape(p,'M-28 -7Q-18 -37 11 -28L31 -19L23 -12Q4 -26 -28 -7Z','#1471f5',2.5)
      stroke(p,'M-21 -16Q-9 -30 10 -25L23 -20','white',4)
      shape(p,'M-24 6L-12 19L19 18L12 26L-9 27L-23 19Z','#156ad9',2)
      for(const x of [-8,-2,4]) stroke(p,'M'+x+' 21l-1 3',ink,2)
      break
    case 'Firefighter':
      shape(p,'M-28 -14Q-24 -35 -6 -35L-4 -39H5L8 -35Q23 -32 25 -16L35 -13Q31 -8 -6 -14L-35 -9Z','#f34238',2.7)
      stroke(p,'M-22 -18Q-12 -22 24 -17','#ffe049',4)
      shape(p,'M-9 -30L0 -34L9 -30L7 -20L0 -15L-7 -20Z','#ffda3c',2)
      star(p,0,-25,5,ink)
      break
    case 'Pirate':
      shape(p,'M-30 -14L-35 -30Q-20 -21 -13 -34Q0 -47 13 -34Q20 -21 35 -30L29 -14Q0 -20 -30 -14Z','#312045',2.8)
      stroke(p,'M-29 -16Q0 -22 29 -16','#ffbc53',2.6)
      oval(p,0,-29,7,6,'white')
      for(const x of [-2.7,2.7]) oval(p,x,-29,1.7,2,ink)
      box(p,-4,-26,8,4,1,'white')
      oval(p,-26,10,4,6,'#ffce35',1.8)
      break
    case 'Knight':
      shape(p,'M-7 -28Q-7 -46 -30 -45Q-42 -44 -41 -26Q-31 -38 -15 -24Z','#ff335e',2.5)
      shape(p,'M-28 -5Q-26 -33 0 -34Q24 -32 26 -9L0 -17Z','#b7cef0',2.6)
      stroke(p,'M-24 -11L0 -23L22 -13','white',3)
      shape(p,'M-21 11Q0 26 22 11L18 23L1 30L-17 23Z','#9caccc',2)
      for(const x of [-10,-5,0,5,10]) box(p,x-1,20-Math.abs(x)*.2,2,5,1,ink)
      break
    case 'Zombie':
      shape(p,'M-24 -12L-31 -28L-17 -24L-18 -36L-8 -29L2 -38L5 -27L20 -32L16 -24L28 -22L19 -12L9 -19L2 -13L-8 -20Z','#433555',2.5)
      stroke(p,'M-22 -12L-8 -18M-19 -16l3 5M-14 -19l3 5','#e7ff94',2)
      for(const x of [-30,29]) box(p,x-4,-5,8,10,2,'#b3c3d8',2)
      break
    case 'Astronaut':
      oval(p,0,0,28,28,'#85ffff15',2.5,'#3975ae')
      stroke(p,'M-18 -13Q-13 -22 -2 -22','white',3)
      for(const x of [-28,27]) box(p,x-4,-7,8,16,3,'white',2)
      stroke(p,'M-26 -8L-31 -28',ink,2)
      oval(p,-31,-28,4,4,'#ff5b4a',2)
      box(p,-11,21,22,7,3,'white',2)
      for(const x of [-5,0,5]) oval(p,x,24,1.6,1.6,x===0?'#fd6546':'#2dd1d1')
      break
    case 'Wizard':
      shape(p,'M-24 -20Q-20 -36 -29 -47Q-3 -50 20 -20Z','#6430bc',2.5)
      stroke(p,'M-21 -23L16 -23','#ffb837',5)
      box(p,-34,-21,66,8,4,'#974ff2',2.3)
      star(p,-10,-33,6,'#ffef64')
      star(p,-29,-47+Math.sin(t*5),6,'#fff67a')
      break
    case 'Dino':
      shape(p,'M-29 -7L-39 -19L-26 -20L-28 -32L-15 -28L-11 -40L-3 -27Z','#ff9c3b',2.3)
      shape(p,'M-27 -10Q-13 -38 4 -29Q30 -32 30 -17Q30 -9 13 -14Q0 -20 -27 -10Z','#6cdc72',2.4)
      oval(p,18,-22,2.5,2,'#267355')
      oval(p,-7,-26,6,7,'white',2)
      oval(p,-5,-26,2.6,4,ink)
      for(const x of [-14,10,19]) shape(p,'M'+x+' -14l6 0 -3 6Z','white',1.4)
      break
    case 'King':
      shape(p,'M-22 -16L-26 -38L-11 -28L0 -44L11 -28L26 -38L22 -16Z','#ffc428',2.6)
      for(const x of [-26,0,26]) oval(p,x,x===0?-44:-38,3.7,3.7,'#ffe96c',2)
      box(p,-24,-22,48,9,4,'#ffdc4f',2.4)
      for(const x of [-14,0,14]) oval(p,x,-18,3.3,3.3,x===0?'#f22565':'#43d9ff',1)
      break
    case 'Dragon':
      for(const side of [-1,1]){
        p.save()
        p.scale(side,1)
        shape(p,'M17 -17Q29 -26 29 -41Q13 -32 7 -22Z','#ffbd42',2.5)
        shape(p,'M22 -10L38 -16L33 -5L39 1L24 7Z','#ff788d',2.4)
        stroke(p,'M26 -5L33 -9','#ab3658',2)
        p.restore()
      }
      shape(p,'M-16 -22L-8 -37L0 -31L9 -39L16 -21L0 -14Z','#ce42a6',2)
      star(p,0,-24,6,'#ffe97b')
      break
  }
  p.restore()
}
