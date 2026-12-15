import {config as c} from '../game/config'
// Pulse rate, duration, pitch slide, wobble depth, noise mix and wobble rate.
const voices=[
  // Six low rumbles, three rasps and three bubbly splutters.
  [42,.43,-13,8,.32,8],[33,.29,19,6,.19,12],[59,.48,-32,12,.3,7],
  [38,.56,4,10,.39,5],[49,.21,-18,8,.23,18],[63,.37,-25,18,.23,10],
  [93,.26,-49,12,.17,11],[72,.4,31,26,.15,7],[117,.2,-68,19,.1,14],
  [48,.31,-14,19,.38,15],[65,.4,-28,23,.29,9],[39,.29,24,14,.36,19],
  // Short dry rip, two-part splutter, and a loose flutter that runs out of air.
  [94,.225,-49,9,.42,13],[66,.39,-22,14,.58,8],[77,.52,-47,11,.49,6]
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
// Model individual irregular puffs of air. The moving opening gates the
// turbulence, without the synthesized bass or pitched layers of the other voices.
function flutter(data:Float32Array,hz:number,index:number){
  const [pitch,,slide,wobble,air,rate]=voices[index]
  let phase=0,jitter=1,pressure=1,opening=.4
  let breath=0,smooth=0,average=0
  const cutoff=index===12?1650:index===13?1260:930
  const filter=1-Math.exp(-2*Math.PI*cutoff/hz)
  for(let i=0;i<data.length;i++){
    const t=i/hz,u=i/data.length
    const speed=pitch+slide*u+wobble*Math.sin(2*Math.PI*rate*t)
    phase+=Math.max(24,speed*jitter)/hz
    if(phase>=1){
      phase-=1
      jitter=.78+.44*Math.random()
      pressure=.6+.4*Math.random()
      opening=.25+.29*Math.random()
    }
    const puff=Math.max(0,Math.min(1,phase*36,(opening-phase)*9))
    const noise=Math.random()*2-1
    breath+=(noise-breath)*filter
    const rush=puff*pressure*(.88+air*breath*3.6)+.15*breath
    smooth+=(rush-smooth)*filter
    average+=(smooth-average)*(1-Math.exp(-210/hz))
    let envelope=Math.min(1,t/.005,(1-u)*7)
    if(index===13) envelope*=Math.min(1,Math.max(0,(Math.abs(t-.15)-.023)*80))
    if(index===14) envelope*=Math.pow(1-u,.52)*(.82+.18*Math.sin(44*t))
    data[i]=.75*envelope*Math.tanh(1.7*(smooth-average))
  }
}
export function fart(long=false){
  if(!context || !master.gain.value) return
  if(!long && context.currentTime<nextSound) return
  nextSound=context.currentTime+(long?big[1]:c.soundCooldown)
  if(!long) last=(last+1+Math.floor(Math.random()*(voices.length-(last<0?0:1))))%voices.length
  const params=long?big:voices[last]
  const hz=context.sampleRate
  const buffer=context.createBuffer(1,Math.ceil(params[1]*hz),hz)
  const data=buffer.getChannelData(0)
  if(!long && last>=12) flutter(data,hz,last)
  else classic(data,hz,params,long)
  const source=context.createBufferSource()
  source.buffer=buffer
  source.connect(master)
  source.start()
}
function classic(data:Float32Array,hz:number,params:number[],long:boolean){
  const [pitch,,slide,wobble,air,rate]=params
  let phase=0,noise=0,bubble=0,bass=0
  for(let i=0;i<data.length;i++){
    const t=i/hz,u=t/length
    noise=noise*.83+.17*(Math.random()*2-1)
    const f=pitch+slide*u+wobble*Math.sin(2*Math.PI*rate*t)+noise*28
    phase+=Math.max(25,f*.87)/hz
    // Reinforce the low end without losing the pulse on a small phone speaker.
    bass+=(Math.max(48,Math.min(86,43+f*.36))+43*Math.exp(-t*32))/hz
    const angle=bass*2*Math.PI
    const body=.42*Math.sin(angle)+.21*Math.sin(2*angle)+.14*Math.sin(3*angle)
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
    const texture=rasp*(.25+.75*Math.max(0,pulse))*sputter+(wet ? .43*pop : 0)
    data[i]=.91*envelope*Math.tanh(body+.88*texture)
  }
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
// A short octave layer gives the bass definition on small speakers.
// The fundamental sustains underneath instead of disappearing after the attack.
function bass(ctx:AudioContext,bus:GainNode,time:number,key:number,length:number,level:number){
  const osc=ctx.createOscillator()
  const amp=ctx.createGain()
  const hz=440*2**((key-69)/12)
  osc.frequency.setValueAtTime(hz*1.07,time)
  osc.frequency.exponentialRampToValueAtTime(hz,time+.035)
  amp.gain.setValueAtTime(0,time)
  amp.gain.linearRampToValueAtTime(level,time+.012)
  amp.gain.linearRampToValueAtTime(level*.64,time+length*.58)
  amp.gain.exponentialRampToValueAtTime(.0001,time+length)
  osc.connect(amp).connect(bus)
  osc.start(time)
  osc.stop(time+length)
  note(ctx,bus,time,key+12,length*1.15,level*.52,'triangle')
  note(ctx,bus,time,key+19,length*.65,level*.18,'triangle')
}
function kickDrum(ctx:AudioContext,bus:GainNode,time:number,level:number){
  const kick=ctx.createOscillator()
  const gain=ctx.createGain()
  kick.frequency.setValueAtTime(190,time)
  kick.frequency.exponentialRampToValueAtTime(60,time+.045)
  kick.frequency.exponentialRampToValueAtTime(43,time+.24)
  gain.gain.setValueAtTime(level,time)
  gain.gain.exponentialRampToValueAtTime(level*.45,time+.08)
  gain.gain.exponentialRampToValueAtTime(.001,time+.3)
  kick.connect(gain).connect(bus)
  kick.start(time)
  kick.stop(time+.3)
  note(ctx,bus,time,47,.18,level*.35,'triangle')
}
let turbo=false
function beatDrop(ctx:AudioContext,bus:GainNode,time:number,i:number,root:number){
  // Four-on-the-floor kick. The rolling bass answers in the spaces between kicks.
  if(i%4===0){
    kickDrum(ctx,bus,time,.47)
    if(i===12&&beat>=48) kickDrum(ctx,bus,time+.315,.22)
  }else{
    const key=root-24+(i===15?7:i===7?12:0)
    const accent=i%4===2
    bass(ctx,bus,time,key,accent ? .15 : .103,accent ? .32 : .21)
    if(accent) note(ctx,bus,time,key+24,.1,.033,'sawtooth')
  }
  // Filtered noise for crisp hats and paired claps on beats two and four.
  const clap=i%8===4
  const duration=clap ? .125 : i%4===2 ? .085 : .028
  const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate)
  const data=buf.getChannelData(0)
  let prev=0
  for(let j=0;j<data.length;j++){
    const noise=Math.random()*2-1
    const t=j/ctx.sampleRate
    const envelope=Math.exp(-5*t/duration)
    const echo=clap&&t>.016 ? Math.exp(-65*(t-.016)) : 0
    data[j]=clap ? noise*.12*(envelope+echo) : (noise-prev)*.048*envelope
    prev=noise
  }
  const drum=ctx.createBufferSource()
  drum.buffer=buf
  drum.connect(bus)
  drum.start(time)
  const riff=[0,7,12,3,15,12,7,10]
  if(i%2===0||i>=13){
    const key=root+riff[i%8]
    note(ctx,bus,time,key,.16,.037,'square')
    if(i%4===2) note(ctx,bus,time,key+7,.18,.026,'sawtooth')
  }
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
      beatDrop(context,musicBus,nextNote,beat%16,[62,58,65,60][Math.floor(beat/16)%4])
      nextNote+=15/140 // sixteenth notes at 140 BPM
      beat=(beat+1)%64
      continue
    }
    // Leave the swinging melody in place and answer it with a syncopated bass line.
    if(i%2===0) kickDrum(context,musicBus,nextNote,i%4===0 ? .34 : .2)
    if(i%4===0) bass(context,musicBus,nextNote+.048,root-24+(i===4?7:0),.32,.235)
    if(i===3||i===7) bass(context,musicBus,nextNote,root-24+(i===3?7:12),.155,.18)
    if(i%2===1) note(context,musicBus,nextNote,91,.043,.012,'square')
    if(i%4===2){
      note(context,musicBus,nextNote,54,.094,.055,'triangle')
      for(const interval of [0,4,7]) note(context,musicBus,nextNote,root+interval,.16,.035,'triangle')
    }
    if(bar[i+1]) note(context,musicBus,nextNote,bar[i+1],.21,.066,'sine')
    nextNote+=(i%2===0?.56:.44)*60/124
    beat=(beat+1)%(8*tune.length)
  }
}
