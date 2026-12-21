import * as T from 'three'
import {group,vec,type Kit} from './shapes.ts'
import {harbor} from './harbor.ts'

// World-space ripples keep their position when the camera follows the actor.
function seaSurface(){
  const shader=new T.ShaderMaterial({
    uniforms:{seconds:{value:0},day:{value:1},street:{value:0},rain:{value:0}},
    vertexShader:`varying vec2 point;
    void main(){
      point=(modelMatrix*vec4(position,1.)).xz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    varying vec2 point;
    uniform float seconds,day,street,rain;
    float hash(vec2 q){
      vec3 u=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));
      u+=dot(u,u.yzx+33.33);
      return fract((u.x+u.y)*u.z);
    }
    float noise(vec2 p){
      vec2 q=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),
                 mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
    }
    void main(){
      float t=seconds*.28;
      vec2 p=point;
      vec2 halfSize=mix(vec2(3.57,2.6),vec2(7.,2.4),street);
      vec2 box=abs(p)-halfSize;
      float distanceToShore=length(max(vec2(0.),box))+min(max(box.x,box.y),0.)-1.26;
      vec2 uv=mat2(.806,.592,-.592,.806)*p;
      vec2 warp=vec2(noise(p*.8+t*.36),noise(p*1.18-t*.32));
      float depth=distanceToShore+.44*warp.x+.28*warp.y-.35;
      float light=clamp(day*1.55+.14,0.,1.);
      vec3 rim=mix(vec3(.1,.38,.49),vec3(.77,.967,.897),light);
      vec3 lagoon=mix(vec3(.067,.21,.36),vec3(.327,.839,.848),light);
      vec3 deep=mix(vec3(.067,.127,.298),vec3(.242,.662,.803),light);
      vec3 sea=mix(rim,lagoon,smoothstep(.05,2.6,depth));
      sea=mix(sea,deep,smoothstep(1.6,7.,depth)*.77);
      float swell=noise(uv*vec2(.35,1.8)+warp*.68+vec2(.13*t,-.26*t));
      sea+=.038*smoothstep(.45,.59,swell);
      float tide=.11*sin(4.*depth-t*2.);
      float foam=abs(depth-.26-tide);
      float foam2=abs(depth-.66-tide*.8);
      float line=1.-smoothstep(.028,.063,foam);
      line+=.67*(1.-smoothstep(.018,.043,foam2))*smoothstep(.48,.77,swell);
      float glints=noise(uv*vec2(1.64,7.1)+warp*.68+vec2(.08*t,.22*t));
      float sparkle=smoothstep(.922,.97,glints);
      float ripples=smoothstep(.71,.84,glints);
      sea=mix(sea,vec3(.97,1.,.985),clamp(.86*line+.73*sparkle+.11*ripples,0.,1.)*(.35+.65*light));
      float sunset=smoothstep(.01,.38,day)*(1.-smoothstep(.44,.93,day));
      float band=1.-smoothstep(.2,5.,abs(uv.x+5.7+.64*swell));
      float shine=band*smoothstep(.48,.76,glints+swell*.14);
      sea=mix(sea,vec3(.12,.155,.4),.45*(1.-light));
      sea=mix(sea,vec3(.46,.28,.64),sunset*.27*smoothstep(1.,6.,depth));
      sea=mix(sea,vec3(1.,.691,.454),sunset*band*.52);
      sea+=vec3(.55,.39,.194)*shine*sunset;
      sea=mix(sea,vec3(.26,.44,.576),rain*.42);
      vec2 cell=fract(uv*1.65)-.5;
      float pulse=fract(seconds*1.49+hash(floor(uv*1.65)));
      sea+=rain*.19*(1.-pulse)*(1.-smoothstep(.008,.04,abs(length(cell)-pulse*.43)));
      gl_FragColor=vec4(sea,1.);
    }`
  })
  const surface=new T.Mesh(new T.PlaneGeometry(140,140),shader)
  surface.position.y=-.89
  surface.rotation.x=-Math.PI/2
  return {surface,shader}
}

export function lagoon(parent:T.Group,k:Kit){
  const {box,ball,tube,line,glow}=k
  const {surface,shader}=seaSurface()
  parent.add(surface)
  const island=group(parent)
  const updateHarbor=harbor(island,k)
  const staticSet=group(island)
  const sand='#f5d598'
  const wood='#b36b3a'
  // Two soft, shallow banks around the cutaway house.
  box(staticSet,'#d9a366',0,-.801,0,9.48,.54,7.69,.26)
  box(staticSet,sand,0,-.601,0,9.32,.434,7.53,.217)
  const grass=['#6cbb69','#38a969','#158773','#3b9c5c']
  function bush(x:number,z:number,size:number){
    const base=group(staticSet,x,-.39,z)
    base.scale.setScalar(size)
    for(let j=0;j<8;j++){
      const theta=2.399*j
      const end=vec(.24*Math.sin(theta),.3+.07*(j%3),.24*Math.cos(theta))
      const leaf=ball(base,grass[j%4],end.x,end.y,end.z,.146,.32,.097)
      leaf.quaternion.setFromUnitVectors(vec(0,1),end.normalize())
    }
    for(let j=0;j<3;j++){
      const a=j*2.4
      const bloom=group(base,.26*Math.sin(a),.56,.26*Math.cos(a))
      for(let m=0;m<5;m++){
        const b=m*1.257
        ball(bloom,j===0?'#ff7856':'#fff6db',.069*Math.sin(b),.031,.069*Math.cos(b),.061,.042,.061)
      }
      ball(bloom,'#ffbe42',0,.062,0,.049)
    }
  }
  for(const [x,z,s] of [[4.15,-2.68,1.6],[4.16,-1.81,.92],[4.19,1.8,1.05],[-4.07,2.99,1.16],[-3.3,3.25,.72],[3.59,3.12,.7],[-4.23,2.23,1.3]]){
    bush(x,z,s)
  }
  function palm(x:number,z:number,height:number,angle:number){
    const trunk=group(staticSet,x,-.4,z)
    trunk.rotation.y=angle
    const at=(f:number)=>vec(.58*f*f,f*height,0)
    for(let i=0;i<12;i++){
      const a=at(i/12),b=at((i+1)/12)
      line(trunk,i%2?'#c68851':'#ad6436',a,b,.164-i*.005)
      tube(trunk,'#995732',a.x,a.y,0,.181-i*.005,.032)
    }
    const top=at(1)
    for(let j=0;j<3;j++)ball(trunk,wood,top.x+.11*Math.cos(j*2.1),height-.16,Math.sin(j*2.1)*.13,.171,.189,.171)
    // Curved ridges fold the fronds down on both sides of their spine.
    for(let i=0;i<12;i++){
      const pivot=group(staticSet)
      pivot.position.copy(trunk.position).add(top.clone().applyQuaternion(trunk.quaternion))
      pivot.rotation.y=angle+2.4*i
      pivot.rotation.z=i<7?-.22+.11*(i%3):.41+.13*(i%3)
      const points:number[]=[],faces:number[]=[]
      const len=(i<7?1.58:1.31)*height/3.25
      for(let j=0;j<=14;j++){
        const f=j/14,w=.026+.335*Math.sin(Math.PI*f)**.73*(j%3===1?.77:1)
        const y=len*(.748*f-1.03*f*f)
        points.push(f*len,y-w*.53,-w,f*len,y,0,f*len,y-w*.53,w)
        if(j===14)break
        for(const offset of [0,1]){
          const n=3*j+offset
          faces.push(n,n+1,n+3,n+1,n+4,n+3)
        }
      }
      const geometry=new T.BufferGeometry()
      geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
      geometry.setIndex(faces)
      geometry.computeVertexNormals()
      const leaf=new T.Mesh(geometry,new T.MeshStandardMaterial({color:grass[i%4],side:T.DoubleSide}))
      leaf.castShadow=true
      leaf.receiveShadow=true
      pivot.add(leaf)
    }
  }
  palm(-4.2,2.56,3.2,3.22)
  palm(4.04,-3.12,3.01,.64)
  for(let i=0;i<42;i++){
    const x=(i%2?1:-1)*(4.06+.19*Math.cos(i*5.7)),z=Math.sin(i*7.8)*3.24
    const size=.026+.044*(1+Math.cos(i))
    ball(staticSet,['#ddb77c','#fff5df','#edc175'][i%3],x,-.373,z,size,size*.48,size*.62)
  }
  function rocks(x:number,z:number,s:number){
    for(let i=0;i<5;i++){
      const a=i*2.4,r=(.205+i*.076)*s
      const rock=ball(staticSet,['#6b9399','#a5b8ae','#688b91'][i%3],x+Math.cos(a)*.59*s,-.88,z+Math.sin(a)*.5*s,r,r*.92,r*.76)
      rock.rotation.z=Math.sin(a)*.24
    }
  }
  rocks(-5.47,1.49,.86)
  rocks(5.18,-1.85,.68)
  rocks(4.23,4.06,.55)
  // Small landing and rope posts lead to the front steps.
  const dock=group(staticSet,.22,-.37,3.02)
  for(let i=0;i<3;i++)box(dock,'#ac683d',0,.28-.113*i,i*.186,1.78,.145,.242,.033)
  for(let i=0;i<9;i++)box(dock,i%2?wood:'#cb844b',0,.025,.64+i*.235,1.6,.112,.228,.019)
  for(const sign of [-1,1]){
    for(let i=0;i<2;i++){
      const x=.693*sign,z=.76+i*1.67
      tube(dock,wood,x,-.032,z,.095,.981)
      tube(dock,'#e8b27a',x,.463,z,.103,.046)
      for(let m=0;m<3;m++)tube(dock,'#ffefc9',x,.324+m*.04,z,.108,.03)
    }
    const point=(u:number)=>vec(.693*sign,.38-.174*Math.sin(u*Math.PI),.76+1.67*u)
    for(let j=0;j<7;j++)line(dock,'#f8e7bd',point(j/7),point((j+1)/7),.022)
  }
  // A striped life ring and a wooden toy boat on the tide.
  const ring=group(island,5.99,-.8,.52)
  for(let j=0;j<8;j++){
    const part=new T.Mesh(new T.TorusGeometry(.418,.112,12,10,Math.PI/4),new T.MeshStandardMaterial({color:j%2?'#fff9df':'#ff673f'}))
    part.rotation.z=j*Math.PI/4
    ring.add(part)
  }
  ring.rotation.x=Math.PI/2
  const boat=group(island,-7.23,-.819,2.46)
  boat.rotation.y=.35
  boat.scale.setScalar(1.29)
  const hull=group(boat)
  ball(hull,'#fa7151',0,.055,0,.79,.232,.333)
  ball(hull,'#fff5d6',0,.18,0,.757,.145,.345)
  tube(hull,wood,0,.881,0,.027,1.18)
  for(const direction of [-1,1]){
    const sail=new T.BufferGeometry()
    sail.setAttribute('position',new T.Float32BufferAttribute([.05*direction,.413,0,direction*.605,.413,0,.05*direction,direction===-1?1.376:1.135,0],3))
    sail.computeVertexNormals()
    hull.add(new T.Mesh(sail,new T.MeshStandardMaterial({color:direction===1?'#ffac35':'#fff8e5',side:T.DoubleSide})))
  }
  box(hull,'#e54f38',.151,1.445,0,.302,.137,.017,.008)
  glow(boat,'#165569',0,-.048,0,2.19,true)
  k.batch(staticSet)
  return (seconds:number,daylight:number,street:boolean,rain:boolean,eco:boolean)=>{
    island.visible=!street
    if(!street)updateHarbor(seconds,daylight,rain,eco)
    shader.uniforms.rain.value=Number(rain)
    shader.uniforms.seconds.value=seconds
    shader.uniforms.day.value=daylight
    shader.uniforms.street.value=street?1:0
    boat.rotation.z=.062*Math.sin(seconds*1.17)
    boat.position.y=-.821+.028*Math.cos(seconds*1.55)
    ring.rotation.y=.065*Math.sin(seconds*1.8)
    ring.position.z=.49+Math.sin(seconds*.8)*.16
  }
}
