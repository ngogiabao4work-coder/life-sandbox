// Eight seconds of low-pass filtered surf. Audio starts only after a user gesture.
export function ambience(){
  let audio:AudioContext|undefined
  const key='life-sandbox.surf'
  function toggle(){
    try{localStorage.setItem(key,audio?'off':'on')}catch{/* Audio also works in temporary mode. */}
    if(audio){
      void audio.close()
      audio=undefined
      return
    }
    const ctx=new AudioContext()
    audio=ctx
    const wave=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate)
    const data=wave.getChannelData(0)
    let prior=0
    for(let i=0;i<data.length;i++){
      prior=.97*prior+.03*(Math.random()*2-1)
      data[i]=prior*.21*Math.sin(Math.PI*i/data.length)**2
    }
    const surf=ctx.createBufferSource()
    surf.buffer=wave
    surf.loop=true
    surf.connect(ctx.destination)
    surf.start()
  }
  const resume=()=>{if(!audio)toggle()}
  try{
    if(localStorage.getItem(key)==='on')window.addEventListener('click',resume,{once:true,capture:true})
  }catch{/* Storage is optional. */}
  return {toggle,on:()=>!!audio,dispose:()=>{
    window.removeEventListener('click',resume,true)
    if(audio)void audio.close()
  }}
}
