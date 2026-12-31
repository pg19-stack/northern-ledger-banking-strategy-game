let ctx
const sequences={pick:[440,660],open:[523],success:[392,493.88,587.33,783.99],close:[329.6,493.88,659.25],miss:[330,294,247]}
export function playSound(key='pick'){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  if(!ctx)ctx=new Audio()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const t=ctx.currentTime
  for(const [i,f] of sequences[key].entries()){
    const wave=ctx.createOscillator()
    const gain=ctx.createGain(), at=t+i*(key==='pick'?.045:.105)
    wave.type='sine'
    wave.frequency.value=f
    gain.gain.setValueAtTime(.0001,at)
    gain.gain.exponentialRampToValueAtTime(.065,at+.012)
    gain.gain.exponentialRampToValueAtTime(.0001,at+.37)
    wave.connect(gain).connect(ctx.destination)
    wave.start(at);wave.stop(at+.39)
  }
 }catch{}
}
