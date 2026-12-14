// A small raster drawing routine keeps PNG generation dependency-free.
import {deflateSync,crc32} from 'node:zlib'
import {writeFileSync,mkdirSync} from 'node:fs'
mkdirSync('public',{recursive:true})
function word(n){
  const b=Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(name,data){
  const body=Buffer.concat([Buffer.from(name),data])
  return Buffer.concat([word(data.length),body,word(crc32(body))])
}
function pixel(x,y){
  const inside=(cx,cy,w,h=w)=>((x-cx)/w)**2+((y-cy)/h)**2<1
  const navy=0x222050
  let color=y<0?0x4acbff:0x6fdfff
  if(inside(-34,16,10)||inside(-27,21,11)||inside(-39,25,6)) color=0xeaff94
  if(inside(0,0,37)) color=navy
  if(inside(0,0,34)) color=0xff4659
  if(inside(3,2,29)) color=navy
  if(inside(3,2,27)) color=0xffdf36
  if(inside(3,2,24)) color=0xffd692
  if(inside(-24,2,9)) color=navy
  if(inside(-24,2,6)) color=0xffc526
  if(inside(-6,0,3.5,5)||inside(13,0,3.5,5)) color=navy
  if(inside(-5,-2,1.5)||inside(14,-2,1.5)) color=0xffffff
  if(inside(4,8,10,11)&&y>9-.12*x) color=navy
  if(inside(5,15,5,2.5)) color=0xff6677
  if(inside(-10,9,4,2)||inside(18,8,4,2)) color=0xff8c75
  if(Math.abs(x-28)+Math.abs(y+27)*.75<8) color=0xfffcda
  return color
}
for(const size of [180,192,512]){
  const stride=1+size*3
  const data=Buffer.alloc(stride*size)
  for(let j=0;j<size;j++) for(let i=0;i<size;i++){
    const color=pixel(100*(i+.5)/size-50,100*(j+.5)/size-50)
    data.writeUIntBE(color,j*stride+1+i*3,3)
  }
  const header=Buffer.concat([word(size),word(size),Buffer.from([8,2,0,0,0])])
  const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))])
  writeFileSync('public/'+(size===180?'apple-touch-icon':'icon-'+size)+'.png',png)
}

