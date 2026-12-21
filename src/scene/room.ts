import * as T from 'three'
import {group,vec,type Kit} from './shapes.ts'
import {kitten,tideClock} from './companions.ts'

const oak='#c28b56',edge='#965e41',pale='#ffda9f',wall='#fff3d8',ink='#273b4c'
export function room(parent:T.Group,k:Kit){
  const {ball,box,tube,line,glow,shade}=k
  const root=group(parent),deco=group(root),details=group(root)
  let furnishings=deco
  function b(c:string,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
    return box(furnishings,c,x,y,z,w,h,d,r)
  }
  function plant(x:number,y:number,z:number,size:number,c='#fff0c3'){
    const pot=group(furnishings,x,y,z)
    pot.scale.setScalar(size)
    tube(pot,c,0,.16,0,.164,.32,1.27)
    tube(pot,c,0,.305,0,.224,.061)
    tube(pot,'#734331',0,.339,0,.193,.018)
    for(let i=0;i<11;i++){
      const a=i*2.4,l=.13+(i%4)*.054
      const v=vec(Math.sin(a)*l,.74-.024*i,Math.cos(a)*l)
      const leaf=ball(pot,['#3d8865','#78ac58','#97c963','#448367'][i%4],v.x,v.y,v.z,.093,.246,.083)
      leaf.quaternion.setFromUnitVectors(vec(0,1),v.clone().sub(vec(0,.4,0)).normalize())
    }
  }
  function light(x:number,y:number,z:number,power:number,c=0xffa84d){
    const l=new T.PointLight(c,power,4,1.65)
    l.position.set(x,y,z)
    furnishings.add(l)
    return l
  }
  // Floor boards, cutaway walls and skirting
  b('#985d40',0,-.27,0,7.9,.38,5.98,.12)
  b(oak,0,-.123,0,7.87,.149,5.95,.06)
  for(let i=0;i<17;i++){
    const z=-2.72+i*.34
    const split=-2+(i*7%11)*.39
    for(const [a,end] of [[-3.8,split],[split,3.8]]){
      b(['#ebad72','#edae75','#f2c28a','#ebae7c'][(i+(a< -3?1:0))%4],(a+end)/2,-.036,z,end-a-.009,.072,.335,.01)
    }
  }
  b('#97cfc3',-3.8,1.86,0,.17,3.74,5.94,.035)
  b(wall,0,1.86,-2.879,7.78,3.74,.18,.035)
  for(const y of [.11,3.73]){
    b(edge,0,y,-2.825,7.86,.144,.216,.026)
    b(edge,-3.765,y,0,.224,.144,5.98,.026)
  }
  for(const [x,z] of [[-3.77,2.89],[3.82,-2.83],[-3.7,-2.78]]){
    b(edge,x,1.87,z,.19,3.77,.19,.025)
  }
  for(let i=0;i<16;i++)b('#7eb5ae',-3.704,1.78,-2.68+i*.36,.016,3.51,.013)
  // A deep window with the island's coastal skyline at dusk.
  const window=group(root,-.78,2.09,-2.762)
  const sky=new T.ShaderMaterial({uniforms:{light:{value:.45}},vertexShader:
    'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float light;
    void main(){
      vec3 dusk=mix(vec3(1.,.56,.28),vec3(.44,.52,.97),smoothstep(.3,1.,v.y));
      vec3 night=mix(vec3(.15,.14,.36),vec3(.023,.034,.13),v.y);
      vec3 day=mix(vec3(.87,.84,.66),vec3(.14,.57,.97),v.y);
      vec3 base=mix(mix(night,dusk,smoothstep(0.,.4,light)),day,smoothstep(.42,1.,light));
      vec3 water=mix(vec3(.024,.10,.24),vec3(.04,.47,.78),light);
      gl_FragColor=vec4(v.y<.37?water:base,1.);
      #include <colorspace_fragment>
    }`})
  window.add(new T.Mesh(new T.PlaneGeometry(3.33,2.14),sky))
  const sun=ball(window,'!#fff6b8',.45,.11,.02,.225,.225,.01)
  glow(window,'#ffce69',.45,.14,.032,1.25)
  for(let i=0;i<18;i++)box(window,'!#b3e9f4',-1.48+(i*.711)%2.93,-1.016+(i*.157)%.7,.036,.12+(i*13%5)*.045,.014,.018)
  ball(window,'!#5e999c',-1.04,-.323,.046,.604,.19,.028)
  ball(window,'!#3f8089',-.897,-.313,.048,.526,.144,.032)
  for(let i=0;i<4;i++)box(window,i%2?'#e55b49':'#fff4d6',-.929,-.135+.121*i,.076,.196-.018*i,.125,.074)
  box(window,'#215167',-.929,.385,.074,.216,.067,.098)
  box(window,'!#ffd16d',-.929,.299,.078,.146,.142,.082)
  for(let j=0;j<4;j++)ball(window,'!#fff4d6',.66+.163*j,.745+.05*Math.sin(j*2),.034,.203,.083+.018*j,.029)
  for(const x of [-1.69,1.69,-.61,.61])box(window,edge,x,0,.083,.078,2.23,.115)
  for(const y of [-1.09,.56,1.09])box(window,edge,0,y,.09,3.48,.076,.115)
  b(pale,-.78,.965,-2.549,3.72,.128,.52,.034)
  b(edge,-.78,3.36,-2.591,3.98,.076,.09,.024)
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const z=-2.5+(i%2)*.063
    const cloth=b(i%2?'#e8a04c':'#ffd487',-.78+side*(1.43+.128*i),2.192,z,.217,2.29,.133,.068)
    cloth.rotation.z=side*.044
  }
  for(let i=0;i<21;i++){
    const x=-3.45+i*.35,y=3.62-.31*Math.abs(Math.sin(i*Math.PI/10))
    line(deco,edge,vec(x,y,-2.31),vec(x+.35,3.62-.31*Math.abs(Math.sin((i+1)*Math.PI/10)),-2.31),.011)
    ball(deco,'!#ffe899',x,y-.044,-2.31,.049,.064,.049)
    glow(details,'#ffad3b',x,y-.048,-2.25,.39)
  }
  plant(-2.09,1.03,-2.4,.61)
  plant(.51,1.03,-2.41,.53,'#ff9663')
  // Study corner
  const clock=tideClock(root,k)
  const pivot=group(deco,-1.58,0,.69)
  pivot.rotation.y=Math.PI/2+.24
  furnishings=group(pivot,1.58,0,-.69)
  const desk=b(pale,-2.69,.827,.73,1.43,.113,2.62,.048)
  desk.userData.action='schedule'
  for(const x of [-3.27,-2.12])for(const z of [-.4,1.85])b(edge,x,.41,z,.1,.82,.1,.025)
  b(oak,-2.78,.388,-.213,1.056,.71,.55,.03)
  for(let i=0;i<3;i++){
    b('#c87548',-2.229,.183+.213*i,-.21,.041,.194,.49,.019)
    b(ink,-2.19,.183+.213*i,-.21,.045,.035,.132,.012)
  }
  b('#386a74',-2.415,.895,.684,.859,.02,1.22,.01)
  b('#40405b',-2.312,.925,.682,.59,.052,.86,.025)
  for(let i=0;i<4;i++)for(let j=0;j<10;j++)b(ink,-2.48+.055*i,.957,.364+.071*j,.044,.016,.059)
  b('#8696ac',-2.119,.956,.682,.126,.011,.237)
  const laptop=group(furnishings,-2.595,.949,.682)
  laptop.rotation.z=.245
  box(laptop,ink,0,.305,0,.05,.639,.904,.032)
  box(laptop,'!#455682',.032,.308,0,.009,.55,.835).userData.action='why'
  for(let i=0;i<8;i++){
    const w=.093+(i*13%5)*.06
    box(laptop,i%2?'!#7df7e0':'!#ffb583',.043,.497-.046*i,.293-w/2,.01,.02,w)
  }
  ball(laptop,'#a5d5da',-.028,.321,0,.011,.087,.087)
  box(laptop,'#f8c060',-.031,.321,0,.009,.094,.093,.004).rotation.x=.785
  light(-2.31,1.19,.775,.067,0x8fceff)
  tube(furnishings,'#267f75',-2.395,1.018,1.543,.101,.261)
  tube(furnishings,'#482329',-2.395,1.151,1.543,.088,.004)
  ball(furnishings,'#267f75',-2.395,1.022,1.647,.052,.074,.079)
  tube(furnishings,'#d29442',-3.053,.919,1.618,.191,.066)
  line(furnishings,ink,vec(-3.053,.962,1.618),vec(-3.189,1.64,1.618),.036)
  line(furnishings,ink,vec(-3.189,1.64,1.618),vec(-2.742,1.829,1.618),.034)
  tube(furnishings,'#ffb21f',-2.736,1.71,1.618,.249,.28,.46)
  tube(furnishings,'!#fff9c3',-2.736,1.56,1.618,.21,.047)
  glow(furnishings,'#ffbf60',-2.677,1.542,1.663,1.4)
  const lamp=light(-2.681,1.38,1.642,.5)
  plant(-3.05,.887,-.222,.69)
  furnishings=deco
  // Swivel chair and woven rug
  const chair=group(root,-1.58,0,.69)
  chair.rotation.y=pivot.rotation.y
  box(chair,'#3a777e',0,.426,0,.68,.113,.68,.056)
  box(chair,'#28616a',.325,.824,0,.131,.81,.671,.063).rotation.z=-.106
  tube(chair,ink,0,.221,0,.062,.408)
  for(const i of [-1,1])for(const j of [-1,1]){
    line(chair,ink,vec(0,.174),vec(i*.25,.081,j*.25),.029)
    ball(chair,ink,i*.25,.06,j*.25,.061)
  }
  const rug=group(root,.309,0,.718)
  for(const [i,c] of ['#b54433','#ffe5ad','#f17b49','#ffbd69','#ec6749','#ffe4ad'].entries()){
    tube(rug,c,0,.018+i*.006,0,[1.47,1.392,1.31,1.079,1.005,.52][i],.027)
  }
  for(let j=0;j<32;j++){
    const radial=group(rug)
    radial.rotation.y=j*Math.PI/16
    box(radial,'#ffe9c6',0,.026,1.524,.074,.024,.176,.011)
    box(radial,'#ffce96',0,.054,1.192,.101,.009,.1).rotation.y=.785
    if(j%2===0)ball(radial,'#ffc78c',0,.057,.757,.061,.008,.139)
  }
  tube(rug,'#ffb654',0,.058,0,.298,.014)
  shade(details,-1.376,.069,1.99,3.9,1.95,.35)
  shade(details,2.53,.008,-.52,3.64,5.25,.54)
  shade(details,.925,.01,-1.926,1.9,1.8,.47)
  shade(details,-3.139,.008,-1.63,2.14,2.95,.45)
  shade(details,-3.05,.008,2.45,1.32,.9,.38)
  shade(details,3.08,.007,2.08,1.51,1.25,.37)
  // Left wall cork board, shelf, books and small speaker
  b(edge,-3.644,2.02,.678,.105,1.23,1.96,.041)
  b('#c88858',-3.579,2.02,.678,.032,1.143,1.878)
  const colors=['#fb7752','#307877','#ffe494','#ffb8ad','#687eb7','#ffead5']
  for(let i=0;i<7;i++){
    const z=-.033+(i%4)*.427,y=1.839+.428*(i%2)+.094*Math.sin(19*i)
    b(colors[(i+2)%6],-3.54+i*.008,y,z,.014,.372,.31).rotation.x=.18*Math.cos(i*4)
    ball(deco,ink,-3.476,y+.134,z,.026)
  }
  b(edge,-3.427,2.773,.844,.65,.108,2.78,.03)
  for(let i=0;i<7;i++){
    const h=.31+.041*(i*7%5)
    b(colors[i%6],-3.37,2.827+h/2,.151+.148*i,.369,h,.137,.019)
    b(pale,-3.178,2.947,.151+.148*i,.01,.035,.137)
  }
  plant(-3.312,2.83,1.673,.81)
  b(oak,-3.226,.689,-1.65,.917,1.378,1.574,.04)
  for(let i=0;i<2;i++){
    b('#7a3832',-2.758,.369+i*.631,-1.65,.027,.556,1.42)
    for(let j=0;j<9;j++){
      const h=.31+(i+j*7)%5*.05
      b(colors[(i+j)%6],-2.73,.092+h/2+.636*i,-2.265+j*.15,.188,h,.13,.014)
    }
  }
  plant(-3.14,1.38,-1.77,1.37,'#3b8981')
  // Bedding, cushions, folded quilt
  const cat=kitten(root,k)
  const blanket=group(root,2.121,1.313,-.487)
  box(blanket,'#317e91',0,0,0,1.157,.734,1.95,.277)
  box(blanket,'#81c5c5',0,.234,-.792,1.179,.292,.347,.137)
  for(let i=0;i<6;i++)box(blanket,'#72afbb',0,.363,-.433+i*.185,.673,.014,.041)
  k.batch(blanket)
  shade(details,2.711,1.024,-.091,1.72,1.25,.51)
  b(edge,2.59,.311,-.714,2.125,.535,3.767,.074)
  b(oak,2.59,.724,-2.539,2.145,1.343,.154,.059)
  b('#ffedd7',2.59,.668,-.672,2.072,.329,3.535,.147)
  for(const sign of [-1,1]){
    b('#fff0bf',2.59+sign*.479,.937,-1.965,.941,.269,.667,.129).rotation.y=.128*sign
  }
  b('#286d8d',2.59,.804,.009,2.115,.404,2.485,.136)
  b('#83cada',2.59,.945,-1.096,2.14,.209,.489,.101)
  for(let i=0;i<4;i++)b('#5899af',2.59,1.012,-.66+i*.469,1.969,.016,.039)
  b('#ffb662',2.825,1.035,.776,1.689,.102,.589,.046)
  for(let i=0;i<3;i++)b('#ce643c',2.355+i*.134,1.09,.776,.049,.011,.54)
  b(oak,.991,.355,-1.954,.822,.71,.845,.046)
  b(pale,.991,.502,-1.522,.746,.278,.045,.019)
  ball(deco,edge,.991,.506,-1.48,.046)
  tube(deco,pale,.991,.769,-1.954,.182,.092)
  tube(deco,ink,.991,.953,-1.954,.048,.398)
  tube(deco,'!#ffdd91',.991,1.244,-1.954,.309,.422,.65)
  glow(details,'#ffc150',.991,1.194,-1.805,1.729)
  light(.991,1.229,-1.878,.96)
  plant(3.073,0,2.021,1.49,'#ffcf8f')
  // A flower bed along the porch records completed tenths of the main goal.
  const garden=group(root,2.51,.018,2.692)
  box(garden,'#9e5232',0,.107,0,2.119,.303,.422,.047)
  box(garden,'#6a3a29',0,.264,0,2.041,.026,.36)
  const flowers=Array.from({length:10},(_,i)=>{
    const x=(i-4.5)*.2
    const stalk=group(garden,x,.272,.065*Math.cos(i*7))
    tube(stalk,'#2e884b',0,.151,0,.019,.322)
    for(const s of [-1,1])ball(stalk,'#6fba56',s*.073,.142,0,.057,.139,.039).rotation.z=-s*.68
    const bloom=group(stalk,0,.328,0)
    for(let j=0;j<6;j++)ball(bloom, i%2?'#ffac29':'#fff2bf',.086*Math.sin(j*1.047),.086*Math.cos(j*1.047),0,.066,.061,.051)
    ball(bloom,'#ad5631',0,0,.035,.069)
    k.batch(bloom)
    return {stalk,bloom}
  })
  garden.userData.action='progress'
  plant(-3.034,0,2.44,1.19,'#ab5446')
  // Calendar texture is data printed onto the wall mesh.
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=412
  const ctx=canvas.getContext('2d')!
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  const calendar=new T.Mesh(new T.PlaneGeometry(1.38,1.114),new T.MeshBasicMaterial({map:tex}))
  calendar.position.set(2.443,2.36,-2.742)
  calendar.userData.action='schedule'
  root.add(calendar)
  let last=''
  function print(week:number,days:number[],marked:number[]){
    const key=week+'-'+days+'-'+marked
    if(last===key)return
    last=key
    ctx.fillStyle='#fff1cf';ctx.fillRect(0,0,512,412)
    ctx.fillStyle='#ce5646';ctx.fillRect(0,0,512,134)
    ctx.fillStyle='#fff3cd';ctx.font='bold 65px Arial';ctx.textAlign='center'
    ctx.fillText('TUẦN '+week,256,91)
    days.forEach((day,i)=>{
      ctx.fillStyle='#673242';ctx.font='bold 36px Arial'
      ctx.fillText(i===6?'CN':'T'+(i+2),46+70*i,204)
      ctx.fillStyle=marked.includes(i)?'#dc4b30':'#217a75'
      ctx.font='bold 46px Arial';ctx.fillText(String(day),46+70*i,298)
      if(marked.includes(i))ctx.fillRect(22+i*70,333,44,18)
    })
    tex.needsUpdate=true
  }
  k.batch(rug)
  const newRug=group(root,.32,.034,.77)
  for(const [i,c] of ['#237d77','#fff3cf','#47a49d'].entries())
    ball(newRug,c,0,.006*i,0,1.29-i*.107,.01,.96-i*.091)
  const awards=Array.from({length:3},(_,i)=>{
    const prize=group(root,-2.87+i*.39,.005,1.71)
    box(prize,ink,0,.07,0,.28,.139,.27,.023)
    tube(prize,'#ecad41',0,.24,0,.057,.241)
    tube(prize,'#ffc24a',0,.411,0,.088,.197,1.82)
    return prize
  })
  function decorate(upgraded:boolean,count:number){
    rug.visible=!upgraded
    newRug.visible=upgraded
    awards.forEach((prize,i)=>prize.visible=i<count)
  }
  decorate(false,0)
  k.batch(deco)
  return {root,chair,details,print,decorate,light:(v:number,seconds:number,minute:number,sleeping:boolean,progress:number)=>{
    blanket.visible=sleeping
    flowers.forEach(({stalk,bloom},i)=>{
      const size=Math.min(1,Math.max(0,progress*10-i))
      stalk.scale.y=.37+size*(.64+.21*Math.sin(i))
      stalk.rotation.z=.117*Math.sin(seconds*1.8+i*.48)
      bloom.visible=size>=1
    })
    cat(seconds,!sleeping)
    clock(minute)
    sky.uniforms.light.value=v
    sun.visible=v>.24
    lamp.intensity=.22+(1-v)*.43+.013*Math.sin(seconds*2)
  }}
}
