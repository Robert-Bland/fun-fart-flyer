import {type Pen,oval,box,stroke,shape,star,ink} from './paint'

export function drawFace(p:Pen,photo:HTMLImageElement|null,strain:boolean){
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
      stroke(p,'M4 1 L14 -3 M4 1 L13 3','white',4.5)
      stroke(p,'M4 1 L14 -3 M4 1 L13 3',ink,2.5)
      stroke(p,'M4 -5 L15 -10',ink,4)
      p.restore()
    }
    shape(p,'M-11 14 Q-10 5 0 6 Q11 5 11 14 Q1 12 -11 14','white',2)
    stroke(p,'M-9 10 H9 M-4 7 V13 M3 7 V13',ink,.9)
  }else if(!photo){
    for(const x of [-7,11]){
      oval(p,x,-2,3.2,5,ink)
      oval(p,x+1,-4,1.2,1.6,'white')
      oval(p,x,6,4,2,'#ff886f')
    }
    shape(p,'M-6 6 Q3 9 11 4 Q10 16 3 16 Q-4 15 -6 6',ink,1.5)
    shape(p,'M-1 13 Q3 9 8 12 Q5 17 -1 13','#ff6c85')
    stroke(p,'M-13 -9 Q-10 -13 -6 -12 M9 -12 Q13 -14 15 -10',ink,2)
  }
  p.restore()
}
export function drawFlyer(p:Pen,x:number,y:number,s:number,t:number,angle:number,photo:HTMLImageElement|null,strain:boolean){
  p.save()
  p.translate(x,y+(strain?Math.sin(t*85)*1.6:0))
  p.scale(s,s)
  p.rotate(angle)
  p.save()
  p.translate(-13,-4)
  p.rotate(Math.sin(t*7)*.12)
  shape(p,'M0 3 C-12 -14 -30 6 -46 -11 L-38 3 L-49 9 Q-28 20 0 11Z','#ff4855',3)
  stroke(p,'M-37 -3 Q-31 1 -19 -1','#ff9c76',3)
  p.restore()
  box(p,-40,9,27,12,6,'#5534bc',2.7)
  box(p,-45,6,13,17,5,'#ff5360',2.7)
  oval(p,-14,9,20,15,'#00c6c4',3)
  stroke(p,'M-23 0 L-28 17','#ffdf38',5)
  box(p,5,9,33,12,6,'#2ddcc5',3)
  box(p,28,5,15,17,6,'#ff6856',3)
  oval(p,9,-1,29,30,'#fc465b',3.3)
  shape(p,'M-16 -11 Q-6 -36 20 -25 Q4 -27 -7 -10Z','#ff9d77')
  stroke(p,'M-10 -15 Q-5 -23 5 -25','#fff2c7',3)
  oval(p,11,0,24,24,'#ffe848',2)
  p.save()
  p.translate(11,0)
  drawFace(p,photo,strain)
  p.restore()
  oval(p,-15,1,8,9,'#ffc026',2.5)
  star(p,-15,1,6)
  box(p,-26,14,23,10,5,'#51e5d2',2.4)
  oval(p,-25,20,8,7,'#ff5963',2.4)
  p.restore()
}
export function drawPuff(p:Pen,x:number,y:number,r:number,alpha:number){
  p.save()
  p.globalAlpha=alpha
  oval(p,x,y,r,r*.85,'#e1ff89',1.6,'#76c376')
  oval(p,x-r*.18,y-r*.24,r*.61,r*.44,'#f8ffcb')
  p.restore()
}
