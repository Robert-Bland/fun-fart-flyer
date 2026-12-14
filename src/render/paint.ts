export type Pen=CanvasRenderingContext2D
export const ink='#222050'
export function finish(p:Pen,color:string|CanvasGradient,edge=0,line=ink){
  p.fillStyle=color
  p.fill()
  if(edge) {
    p.strokeStyle=line
    p.lineWidth=edge
    p.stroke()
  }
}
export function oval(p:Pen,x:number,y:number,w:number,h:number,color:string,edge=0,line=ink){
  p.beginPath()
  p.ellipse(x,y,w,h,0,0,Math.PI*2)
  finish(p,color,edge,line)
}
export function box(p:Pen,x:number,y:number,w:number,h:number,r:number,color:string,edge=0,line=ink){
  p.beginPath()
  p.roundRect(x,y,w,h,r)
  finish(p,color,edge,line)
}
export function shape(p:Pen,path:string,color:string,edge=0,line=ink){
  const form=new Path2D(path)
  p.fillStyle=color
  p.fill(form)
  if(edge){
    p.lineWidth=edge
    p.strokeStyle=line
    p.stroke(form)
  }
}
export function stroke(p:Pen,path:string,color=ink,width=2){
  p.strokeStyle=color
  p.lineWidth=width
  p.stroke(new Path2D(path))
}
export function star(p:Pen,x:number,y:number,size:number,color='#fff'){
  p.save()
  p.translate(x,y)
  p.scale(size,size)
  shape(p,'M0 -1 Q.12 -.1 .85 0 Q.12 .1 0 1 Q-.12 .1 -.85 0 Q-.12 -.1 0 -1',color)
  p.restore()
}
export function label(p:Pen,s:string,x:number,y:number,size:number,color='white',edge=5){
  p.font='1000 '+size+'px "Arial Black", Arial, sans-serif'
  p.textAlign='center'
  p.textBaseline='middle'
  p.lineWidth=edge
  p.strokeStyle=ink
  p.strokeText(s,x,y)
  p.fillStyle=color
  p.fillText(s,x,y)
}
