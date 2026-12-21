import * as T from 'three'
import {group,vec,type Kit} from './shapes.ts'

export function harbor(parent:T.Group,k:Kit){
  const {ball,box,tube,line,glow}=k
  const coast=group(parent)
  const tower=group(coast,7.39,-.88,-3.28)
  const rocks=group(tower)
  const cream='#fff0c8',red='#e6533b',iron='#233e56'
  for(let i=0;i<15;i++){
    const a=i*2.4,r=1.36*Math.sqrt(i/15)
    ball(rocks,['#657d89','#537380','#92a8a2'][i%3],Math.cos(a)*r,.12,Math.sin(a)*r,.61,.72-.225*r,.5)
  }
  tube(rocks,'#59a572',0,.609,0,1.17,.21,.87)
  for(let i=0;i<4;i++)tube(rocks,i%2?red:cream,0,1.03+.63*i,0,.71-i*.073,.636,1-.073/(.71-i*.073))
  box(rocks,iron,0,1.117,.685,.418,.77,.071,.035)
  box(rocks,'#a96037',0,1.125,.727,.318,.66,.058,.024)
  ball(rocks,cream,.102,1.069,.76,.036)
  for(let i=1;i<=3;i++){
    const h=.98+i*.64
    const x=i%2?.443:0,z=i%2?.176:.55
    const frame=group(rocks,x,h,z)
    frame.rotation.y=i%2?1.21:0
    ball(frame,iron,0,0,0,.184,.199,.1)
    ball(frame,'!#ffcf73',0,0,.072,.102,.123,.049)
  }
  tube(rocks,iron,0,3.303,0,.69,.122)
  tube(rocks,'!#ffe2a0',0,3.704,0,.322,.711)
  tube(rocks,red,0,4.199,0,.58,.436,.092)
  ball(rocks,iron,0,4.475,0,.105)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    const at=(angle:number)=>vec(.634*Math.cos(angle),3.644,.634*Math.sin(angle))
    line(rocks,iron,at(a),at(a+Math.PI/6),.021)
    tube(rocks,iron,.633*Math.cos(a),3.49,.633*Math.sin(a),.019,.311)
    if(i%3===0)tube(rocks,iron,.35*Math.cos(a),3.726,.35*Math.sin(a),.037,.799)
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    ball(rocks,i%2?'#68a54a':'#8bc85e',.83*Math.sin(a),.768,.77*Math.cos(a),.233,.274,.213)
  }
  k.batch(rocks)
  const lantern=glow(tower,'#ffd177',0,3.71,.33,2.83)
  const sweep=group(tower,0,3.77,0)
  const beam=new T.Mesh(new T.ConeGeometry(.88,5.27,24,1,true),new T.MeshBasicMaterial({
    color:'#fff6ae',transparent:true,opacity:.1,depthWrite:false,side:T.DoubleSide
  }))
  beam.rotation.x=-Math.PI/2
  beam.position.z=2.63
  sweep.add(beam)

  const school=Array.from({length:6},(_,i)=>{
    const fish=group(coast)
    const c=i%2?'#14788d':'#126f81'
    ball(fish,c,0,0,0,.197,.046,.075)
    for(const side of [-1,1])ball(fish,c,-.199,0,.046*side,.089,.018,.031).rotation.y=side*.6
    k.batch(fish)
    return fish
  })
  const gulls=[0,1,2].map(i=>{
    const gull=group(coast)
    const base=group(gull)
    ball(base,cream,0,0,0,.08,.077,.194)
    ball(base,cream,0,.059,.136,.078)
    ball(base,'#ffb343',0,.057,.227,.048,.028,.069)
    k.batch(base)
    const wings=[-1,1].map(s=>{
      const shoulder=group(gull,.048*s,.038)
      const tip=group(shoulder,.233*s,.014)
      ball(shoulder,cream,.117*s,0,0,.157,.025,.087)
      ball(tip,cream,.103*s,0,-.022,.144,.022,.061)
      ball(tip,iron,.206*s,0,-.043,.061,.02,.043)
      return {shoulder,tip,s}
    })
    gull.scale.setScalar(1-.107*i)
    return {gull,wings}
  })
  return (seconds:number,day:number,rain:boolean,eco:boolean)=>{
    lantern.material.opacity=.92-.7*day
    sweep.rotation.y=seconds*.54
    beam.material.opacity=.076*(1-day)
    school.forEach((fish,i)=>{
      fish.visible=!eco
      const angle=seconds*.125+i*.108
      const radius=7.9+.39*Math.sin(5*i)
      fish.position.set(radius*Math.cos(angle),-.867,radius*.829*Math.sin(angle))
      fish.rotation.y=-angle-Math.PI/2+.149*Math.sin(6*seconds+i)
    })
    gulls.forEach(({gull,wings},i)=>{
      gull.visible=!rain&&day>.12&&(!eco||!i)
      const a=seconds*.19+i*.095
      const r=7.46+i*.42
      gull.position.set(r*Math.cos(a),2.2+.413*Math.sin(a*4+i),r*Math.sin(a))
      gull.rotation.y=-a
      gull.rotation.z=-.2
      for(const {shoulder,tip,s} of wings){
        const phase=seconds*6.24+i*3.7
        shoulder.rotation.z=s*(.19+.43*Math.sin(phase))
        tip.rotation.z=s*(-.14+.333*Math.sin(phase-.97))
      }
    })
  }
}

export function showers(parent:T.Group){
  // One draw call for the shower. Keep the cutaway interior dry.
  const vertices=new Float32Array(360*6)
  const geometry=new T.BufferGeometry()
  const coords=new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',coords)
  const drops=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xdffaff,transparent:true,opacity:.56,depthWrite:false}))
  drops.frustumCulled=false
  parent.add(drops)
  return (seconds:number,wet:boolean,outdoor:boolean)=>{
    drops.visible=wet
    if(!wet)return
    for(let i=0;i<360;i++){
      const y=8.5-((seconds*7.14+i*1.617)%9.3)
      const x=i*5.413%26-13+y*.157,z=i*8.173%19-9.5
      const len=!outdoor&&Math.abs(x)<4&&Math.abs(z)<3.12?0:.224
      coords.setXYZ(2*i,x,y,z)
      coords.setXYZ(2*i+1,x+len*.157,y+len,z)
    }
    coords.needsUpdate=true
  }
}
