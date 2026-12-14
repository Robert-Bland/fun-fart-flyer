// Pulse rate, duration, pitch slide, wobble depth, noise mix and wobble rate.
const voices=[
  [91,.24,-45,12,.17,11],[56,.39,30,9,.26,8],[132,.16,-61,18,.07,15],
  [65,.43,-20,24,.14,7],[108,.31,35,12,.06,14],[43,.36,17,8,.37,12],
  [84,.29,-18,34,.26,6],[146,.22,-78,11,.11,21],[70,.45,16,26,.08,9],
  [52,.21,-14,5,.34,18]
]
const big=[72,1.18,-38,17,.24,6]
let context:AudioContext|undefined
let master:GainNode
let last=-1
export function unlock(muted:boolean){
  if(!window.AudioContext) return
  if(!context){
    context=new AudioContext()
    master=context.createGain()
    master.connect(context.destination)
    // A silent frame inside the gesture also unlocks older mobile Safari.
    const source=context.createBufferSource()
    source.buffer=context.createBuffer(1,1,context.sampleRate)
    source.connect(master)
    source.start()
  }
  master.gain.value=muted?0:.65
  if(context.state!=='running') void context.resume().catch(()=>{})
}
export function fart(long=false){
  if(!context || !master.gain.value) return
  if(!long) last=(last+1+Math.floor(Math.random()*(voices.length-(last<0?0:1))))%voices.length
  const [pitch,length,slide,wobble,air,rate]=long?big:voices[last]
  const hz=context.sampleRate
  const buffer=context.createBuffer(1,Math.ceil(length*hz),hz)
  const data=buffer.getChannelData(0)
  let phase=0,noise=0
  for(let i=0;i<data.length;i++){
    const t=i/hz,u=t/length
    noise=noise*.83+.17*(Math.random()*2-1)
    const f=pitch+slide*u+wobble*Math.sin(2*Math.PI*rate*t)+noise*28
    phase+=Math.max(23,f)/hz
    // Brief, uneven bursts of air between vibrating lips.
    const pulse=Math.sin(phase*Math.PI*2)
    const buzz=Math.tanh(3*pulse)+.45*Math.sin(phase*4*Math.PI)
    const envelope=Math.min(1,t*100,(1-u)*6)*(.75+.24*Math.sin(rate*9*t))
    data[i]=envelope*(.39*buzz+noise*air*3)*(.25+.75*Math.max(0,pulse))
  }
  const source=context.createBufferSource()
  source.buffer=buffer
  source.connect(master)
  source.start()
}
