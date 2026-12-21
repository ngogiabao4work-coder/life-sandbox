import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function group(parent:T.Object3D,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}
export function kit(){
  const masks=new Map<boolean,T.DataTexture>()
  const materials=new Map<string,T.Material>()
  const geometries=new Map<string,T.BufferGeometry>()
  function mesh(parent:T.Object3D,key:string,geo:()=>T.BufferGeometry,color:string,x:number,y:number,z:number){
    if(!geometries.has(key))geometries.set(key,geo())
    if(!materials.has(color))materials.set(color,color.startsWith('!')
      ?new T.MeshBasicMaterial({color:color.slice(1)}):new T.MeshStandardMaterial({color,roughness:.83}))
    const m=new T.Mesh(geometries.get(key),materials.get(color))
    m.position.set(x,y,z)
    m.receiveShadow=true
    m.castShadow=!color.startsWith('!')
    parent.add(m)
    return m
  }
  function box(p:T.Object3D,c:string,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
    const m=mesh(p,r?[w,h,d,r].join(','):'box',()=>r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(),c,x,y,z)
    if(!r)m.scale.set(w,h,d)
    return m
  }
  function ball(p:T.Object3D,c:string,x:number,y:number,z:number,w:number,h=w,d=w){
    const m=mesh(p,'ball',()=>new T.SphereGeometry(1,20,14),c,x,y,z)
    m.scale.set(w,h,d)
    return m
  }
  function tube(p:T.Object3D,c:string,x:number,y:number,z:number,r:number,h:number,ratio=1){
    const m=mesh(p,'tube'+ratio,()=>new T.CylinderGeometry(ratio,1,1,24),c,x,y,z)
    m.scale.set(r,h,r)
    return m
  }
  function line(p:T.Object3D,c:string,a:T.Vector3,b:T.Vector3,r=.02){
    const mid=a.clone().lerp(b,.5)
    const m=tube(p,c,mid.x,mid.y,mid.z,r,a.distanceTo(b))
    m.quaternion.setFromUnitVectors(vec(0,1),b.clone().sub(a).normalize())
    return m
  }
  function glow(p:T.Object3D,c:string,x:number,y:number,z:number,size:number,shadow=false){
    let tex=masks.get(shadow)
    if(!tex){
    const data=new Uint8Array(64*64*4)
    for(let i=0;i<4096;i++){
      data.fill(255,i*4,i*4+3)
      data[4*i+3]=255*Math.pow(Math.max(0,1-Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32),shadow?1.2:3)
    }
    tex=new T.DataTexture(data,64,64)
    tex.magFilter=T.LinearFilter
    tex.needsUpdate=true
    masks.set(shadow,tex)
    }
    if(shadow){
      const m=new T.Mesh(new T.PlaneGeometry(size,size*.7),new T.MeshBasicMaterial({color:c,map:tex,transparent:true,opacity:.68,depthWrite:false}))
      m.rotation.x=-Math.PI/2
      m.position.set(x,y,z)
      p.add(m)
      return m
    }
    const m=new T.Sprite(new T.SpriteMaterial({color:c,map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
    m.position.set(x,y,z)
    m.scale.setScalar(size)
    p.add(m)
    return m
  }
  // Contact shading on broad surfaces where small props meet the floor.
  function shade(p:T.Object3D,x:number,y:number,z:number,width:number,depth:number,strength=.29){
    const patch=glow(p,'#4a2b27',x,y,z,1,true)
    patch.scale.set(width,depth/.7,1)
    patch.material.opacity=strength
    return patch
  }
  // Combine static meshes by material, leaving transparent effects and interaction targets separate.
  function batch(root:T.Group){
    root.updateWorldMatrix(true,true)
    const inverse=root.matrixWorld.clone().invert()
    const sets=new Map<T.Material,T.Mesh[]>()
    root.traverse(o=>{
      if(!(o instanceof T.Mesh)||o.material.transparent||o.material.map||o.userData.action)return
      if(!sets.has(o.material))sets.set(o.material,[])
      sets.get(o.material)!.push(o)
    })
    for(const [mat,list] of sets){
      if(list.length<2)continue
      const parts=list.map(m=>{
        const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
        return geo.applyMatrix4(inverse.clone().multiply(m.matrixWorld))
      })
      const geo=mergeGeometries(parts)
      if(!geo)continue
      const m=new T.Mesh(geo,mat)
      m.castShadow=list[0].castShadow
      m.receiveShadow=true
      root.add(m)
      for(const obj of list)obj.removeFromParent()
      for(const part of parts)part.dispose()
    }
  }
  return {box,ball,tube,line,glow,shade,batch}
}
export type Kit=ReturnType<typeof kit>
