import {colors,drawCape,drawHeadgear} from './outfits'
import type {Outfit} from '../game/outfits'
export let worn:Outfit='Hero'
export function wear(id:Outfit){worn=id}
import {type Pen,oval,box,stroke,shape,star,ink} from './paint'

export function drawFace(p:Pen,photo:HTMLImageElement|null,strain:boolean,expression=0,blink=false){
  p.save()
  oval(p,0,0,22,22,'#ffb067')
  p.clip()
  if(photo) p.drawImage(photo,-22,-22,44,44)
  else {
    oval(p,-1,-3,22,21,'#ffda91')
    shape(p,'M-22 -2 L-9 -14 Q-11 -9 -14 -7 Q-2 -8 3 -16 Q8 -10 15 -13 L19 -22 L-21 -27Z','#883842')
  }
  if(strain){
    for(const side of [-1,1]){
      p.save()
      p.scale(side,1)
      const blush=p.createRadialGradient(14,6,1,14,6,9)
      blush.addColorStop(0,'#ff3434ec')
      blush.addColorStop(1,'#ff343400')
      p.fillStyle=blush
      p.fillRect(5,-3,18,18)
      const eye=['M4 1 L14 -3 M4 1 L13 3','M4 1 Q9 6 15 -1',
        'M4 2 Q9 -5 15 2','M5 -3 L14 3 M14 -3 L5 3'][expression]
      stroke(p,eye,'white',4.7)
      stroke(p,eye,ink,2.6)
      stroke(p,expression===1?'M4 -8 Q11 -13 15 -6':'M4 -5 L15 -10',ink,3.5)
      p.restore()
    }
    if(expression===1){
      oval(p,0,11,6,7,ink,1.5,'#fff9de')
      oval(p,0,14,3.7,2.1,'#ff7295')
    }else if(expression===2){
      shape(p,'M-11 6 Q0 9 11 6 Q9 16 0 17 Q-9 16 -11 6',ink,2)
      stroke(p,'M-8 8 Q0 10 8 8','white',2.3)
      oval(p,1,15,5,3,'#ff708a')
    }else if(expression===3){
      stroke(p,'M-10 12 Q-6 6 -2 11 T5 11 T11 10','white',5)
      stroke(p,'M-10 12 Q-6 6 -2 11 T5 11 T11 10',ink,2.7)
    }else{
    shape(p,'M-11 14 Q-10 5 0 6 Q11 5 11 14 Q1 12 -11 14','white',2)
    stroke(p,'M-9 10 H9 M-4 7 V13 M3 7 V13',ink,.9)
    }
  }else if(!photo){
    for(const x of [-7,11]){
      if(blink) oval(p,x,-2,4,1.2,ink)
      else{
        oval(p,x,-2,3.2,5,ink)
        oval(p,x+1,-4,1.2,1.6,'white')
      }
      oval(p,x,6,4,2,'#ff886f')
    }
    shape(p,'M-6 6 Q3 9 11 4 Q10 16 3 16 Q-4 15 -6 6',ink,1.5)
    shape(p,'M-1 13 Q3 9 8 12 Q5 17 -1 13','#ff6c85')
    stroke(p,'M-13 -9 Q-10 -13 -6 -12 M9 -12 Q13 -14 15 -10',ink,2)
  }
  p.restore()
}
export function drawFlyer(p:Pen,x:number,y:number,s:number,t:number,angle:number,photo:HTMLImageElement|null,strain:boolean,expression=0,id:Outfit=worn){
  const [cape,suit,glove,helmet,trim,leggings]=colors[id]
  p.save()
  p.translate(x,y+(strain?Math.sin(t*85)*1.6:0))
  p.scale(s,s)
  p.rotate(angle+.035*Math.sin(t*5))
  p.save()
  p.translate(-13,-4)
  p.rotate(Math.sin(t*9)*(strain ? .24 : .15))
  drawCape(p,id,cape,t)
  p.restore()
  p.save()
  p.translate(-18,10)
  p.rotate(Math.sin(t*10)*.21+(strain ? .17 : 0))
  p.translate(18,-10)
  box(p,-40,9,27,12,6,leggings,2.7)
  box(p,-45,6,13,17,5,glove,2.7)
  p.restore()
  oval(p,-14,9,20,15,suit,3)
  stroke(p,'M-23 0 L-28 17',trim,5)
  p.save()
  p.translate(0,Math.sin(t*7)*2)
  box(p,5,9,33,12,6,suit,3)
  box(p,28,5,15,17,6,glove,3)
  p.restore()
  p.save()
  p.translate(0,Math.sin(t*5)*1.3)
  oval(p,9,-1,28,28.5,helmet,3.3)
  shape(p,'M-16 -11 Q-6 -36 20 -25 Q4 -27 -7 -10Z','#ffffff52')
  stroke(p,'M-10 -15 Q-5 -23 5 -25','#fff2c7',3)
  oval(p,11,0,25.5,25.5,trim,2)
  p.save()
  p.translate(11,0)
  p.scale(1.09,1.09)
  drawFace(p,photo,strain,expression,t%3.1<.12)
  p.restore()
  oval(p,-16,1,6.5,7.5,trim,2.5)
  star(p,-16,1,5)
  drawHeadgear(p,id,t)
  p.restore()
  p.translate(0,Math.sin(t*8)*2)
  box(p,-26,14,23,10,5,suit,2.4)
  oval(p,-25,20,8,7,glove,2.4)
  p.restore()
}
export function drawPuff(p:Pen,x:number,y:number,r:number,alpha:number){
  p.save()
  p.globalAlpha=alpha
  oval(p,x,y,r,r*.85,'#e1ff89',1.6,'#76c376')
  oval(p,x-r*.18,y-r*.24,r*.61,r*.44,'#f8ffcb')
  p.restore()
}
