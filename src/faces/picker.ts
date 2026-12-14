import {el,show} from '../ui/dom'
import {all,put,remove,type Face} from '../storage/photos'
import {read,save} from '../storage/local'
import {drawFace} from '../render/flyer'
import {loadCrop,cropped,release} from './crop'

export let active:Face|undefined
export let portrait:HTMLImageElement|null=null
let faces:Face[]=[]
let available=false
const nickname=el<HTMLInputElement>('name')
function choose(face?:Face){
  active=face
  portrait=null
  if(face){
    const img=new Image()
    img.onload=()=>{if(active===face) portrait=img}
    img.src=face.data
  }
  save('active',face?.id??'')
  render()
}
function render(){
  const grid=el('grid')
  grid.replaceChildren()
  for(const face of [undefined,...faces]){
    const button=document.createElement('button')
    button.setAttribute('aria-pressed',String(face===active))
    if(face){
      const image=new Image()
      image.src=face.data
      image.alt=''
      button.append(image)
    }else{
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=132
      const p=canvas.getContext('2d')!
      p.translate(66,66)
      p.scale(3,3)
      drawFace(p,null,false)
      button.append(canvas)
    }
    const name=document.createElement('span')
    name.textContent=face?.name??'Player'
    button.append(name)
    button.onclick=()=>choose(face)
    grid.append(button)
  }
  show('remove',!!active)
  for(const id of ['selfie','gallery']) el<HTMLButtonElement>(id).disabled=!available||faces.length>=8
}
export async function initFaces(){
  render()
  try{
    faces=await all()
    available=true
    choose(faces.find(f=>f.id===read('active')))
  }catch{
    el('picker').querySelector('p')!.textContent='Photo storage is unavailable. You can still fly with the cartoon face!'
  }
}
function closeEditor(){
  release()
  show('editor',false)
  show('picker',true)
}
el('cancel').onclick=closeEditor
for(const [id,input] of [['selfie','camera'],['gallery','photo']]){
  const picker=el<HTMLInputElement>(input)
  el(id).onclick=()=>picker.click()
  picker.onchange=async()=>{
    const file=picker.files?.[0]
    picker.value=''
    if(!file) return
    try{
      await loadCrop(file)
      nickname.value=''
      show('picker',false)
      show('editor',true)
    }catch{alert('Try another photo. This one could not be opened.')}
  }
}
el('save').onclick=async()=>{
  const name=nickname.value.trim()
  if(!name){nickname.focus();return}
  const button=el<HTMLButtonElement>('save')
  button.disabled=true
  try{
    const face={id:String(Date.now()),name,data:cropped()}
    if(faces.length>=8) return
    await put(face)
    faces.push(face)
    choose(face)
    closeEditor()
  }catch{alert('Could not save. Check the free space on your phone.')}
  finally{button.disabled=false}
}
el('remove').onclick=async()=>{
  if(!active || !confirm('Delete '+active.name+' from this game? Scores will stay.')) return
  const id=active.id
  try{
    await remove(id)
    faces=faces.filter(f=>f.id!==id)
    choose()
  }catch{alert('Could not delete this face. Please try again.')}
}
