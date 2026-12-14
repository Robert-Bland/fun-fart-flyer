import {config as c} from '../game/config'
// Pulse rate, duration, pitch slide, wobble depth, noise mix and wobble rate.
const voices=[
  // Six low rumbles, three rasps and three bubbly splutters.
  [42,.43,-13,8,.32,8],[33,.29,19,6,.19,12],[59,.48,-32,12,.3,7],
  [38,.56,4,10,.39,5],[49,.21,-18,8,.23,18],[63,.37,-25,18,.23,10],
  [93,.26,-49,12,.17,11],[72,.4,31,26,.15,7],[117,.2,-68,19,.1,14],
  [48,.31,-14,19,.38,15],[65,.4,-28,23,.29,9],[39,.29,24,14,.36,19]
]
const big=[72,1.18,-38,17,.24,6]
let context:AudioContext|undefined
let master:GainNode
let last=-1,nextSound=0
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
  if(!long && context.currentTime<nextSound) return
  nextSound=context.currentTime+(long?big[1]:c.soundCooldown)
  if(!long) last=(last+1+Math.floor(Math.random()*(voices.length-(last<0?0:1))))%voices.length
  const [pitch,length,slide,wobble,air,rate]=long?big:voices[last]
  const hz=context.sampleRate
  const buffer=context.createBuffer(1,Math.ceil(length*hz),hz)
  const data=buffer.getChannelData(0)
  let phase=0,noise=0,bubble=0
  for(let i=0;i<data.length;i++){
    const t=i/hz,u=t/length
    noise=noise*.83+.17*(Math.random()*2-1)
    const f=pitch+slide*u+wobble*Math.sin(2*Math.PI*rate*t)+noise*28
    phase+=Math.max(23,f)/hz
    // Brief, uneven bursts of air between vibrating lips.
    const pulse=Math.sin(phase*Math.PI*2)
    const buzz=Math.tanh(3*pulse)+.45*Math.sin(phase*4*Math.PI)
    const wet=long||last>=9||last===3
    const envelope=Math.min(1,t*100,(1-u)*6)*(.75+.24*Math.sin(rate*9*t))
    // Upper harmonics keep the bass pulses audible on small speakers.
    const rasp=.39*buzz+noise*air*3+.17*Math.sin(phase*10*Math.PI)
    // Short downward chirps pop between bass pulses, like a bubbling straw.
    const cycle=(t*rate+.08*Math.sin(t*36))%1
    bubble+=(88+155*Math.exp(-cycle*5))/hz
    const pop=Math.sin(bubble*2*Math.PI)*Math.exp(-cycle*4)
    const sputter=wet ? .5+.5*Math.cos(cycle*Math.PI*2) : 1
    data[i]=envelope*(rasp*(.25+.75*Math.max(0,pulse))*sputter+(wet?.43*pop:0))
  }
  const source=context.createBufferSource()
  source.buffer=buffer
  source.connect(master)
  source.start()
}

// Eight bars of bouncy bass, offbeat chords and a sliding toy whistle.
const tune=[
  [60,76,0,79,81,79,0,76,72], [65,77,0,81,84,0,81,79,77],
  [67,74,0,79,83,86,0,83,79], [60,76,79,72,0,0,0,67,71],
  [60,72,76,79,0,84,83,81,79], [65,81,77,72,77,81,0,84,0],
  [67,83,79,74,0,86,84,83,79], [60,84,0,79,76,72,0,0,0]
]
let musicBus:GainNode|undefined
let beat=0,nextNote=0
function note(ctx:AudioContext,bus:GainNode,start:number,key:number,duration:number,volume:number,wave:OscillatorType){
  const osc=ctx.createOscillator()
  const env=ctx.createGain()
  const freq=440*2**((key-69)/12)
  osc.type=wave
  osc.frequency.setValueAtTime(freq*(key<60?1.17:.92),start)
  osc.frequency.exponentialRampToValueAtTime(freq,start+.032)
  env.gain.setValueAtTime(0,start)
  env.gain.linearRampToValueAtTime(volume,start+.012)
  env.gain.exponentialRampToValueAtTime(.0001,start+duration)
  osc.connect(env).connect(bus)
  osc.start(start)
  osc.stop(start+duration)
}
let turbo=false
function beatDrop(ctx:AudioContext,bus:GainNode,time:number,i:number,root:number){
  // Original double-time break with sliding kick, syncopated bass and ticking hats.
  if([0,3,5].includes(i)){
    const kick=ctx.createOscillator()
    const gain=ctx.createGain()
    kick.frequency.setValueAtTime(158,time)
    kick.frequency.exponentialRampToValueAtTime(46,time+.11)
    gain.gain.setValueAtTime(.22,time)
    gain.gain.exponentialRampToValueAtTime(.001,time+.19)
    kick.connect(gain).connect(bus)
    kick.start(time)
    kick.stop(time+.19)
    note(ctx,bus,time,root-24+(i===5?7:0),.24,.15,'triangle')
  }
  note(ctx,bus,time,99,.032,.018,'square')
  if(i===7) note(ctx,bus,time+.06,103,.028,.012,'square')
  if(i%4===2) note(ctx,bus,time,51,.09,.054,'sawtooth')
  note(ctx,bus,time,root+[0,7,12,3,15,12,7,10][i],.14,.043,'square')
}
export function music(enabled:boolean,shower=false){
  if(!context) return
  const now=context.currentTime
  if(!enabled){
    if(musicBus){
      musicBus.gain.setTargetAtTime(0,now,.012)
      musicBus=undefined
    }
    return
  }
  if(turbo!==shower){
    turbo=shower
    nextNote=now
    beat=0
  }
  if(!musicBus){
    musicBus=context.createGain()
    musicBus.connect(master)
    nextNote=now
  }
  // Schedule slightly ahead on the audio clock so frame timing doesn't set the rhythm.
  nextNote=Math.max(nextNote,now)
  while(nextNote<now+.1){
    const bar=tune[Math.floor(beat/8)]
    const i=beat%8
    const root=bar[0]
    if(shower){
      beatDrop(context,musicBus,nextNote,i,[62,58,65,60][Math.floor(beat/8)%4])
      nextNote+=30/248
      beat=(beat+1)%32
      continue
    }
    if(i%4===0) note(context,musicBus,nextNote,root-24+(i===4?7:0),.39,.18,'triangle')
    if(i%4===2){
      for(const interval of [0,4,7]) note(context,musicBus,nextNote,root+interval,.16,.035,'triangle')
    }
    if(bar[i+1]) note(context,musicBus,nextNote,bar[i+1],.21,.066,'sine')
    nextNote+=(i%2===0?.56:.44)*60/124
    beat=(beat+1)%(8*tune.length)
  }
}
