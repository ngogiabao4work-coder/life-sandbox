import {z} from 'zod'
import {bio,starter,type Bio} from '../domain/biography.ts'
import {advance,begin} from '../engine/lifetime.ts'
import {moves,type Move} from '../engine/encounters.ts'

const step=z.object({parent:z.int().nonnegative(),action:z.enum(moves)})
const life=z.object({
  bio,custom:z.boolean(),
  goals:z.array(z.object({at:z.int().nonnegative(),task:z.string().min(1).max(160),done:z.boolean(),note:z.string().max(300)})).max(5000).default([]),
  steps:z.array(step).max(5000),at:z.int().nonnegative()
}).refine(l=>{
  if(l.at>l.steps.length||l.goals.some(g=>g.at>l.steps.length))return false
  const edges=new Set<string>()
  const depths=[0]
  return l.steps.every(({parent,action},i)=>{
    const key=parent+'-'+action
    if(parent>i||edges.has(key)||depths[parent]>=(110-l.bio.age)*12)return false
    edges.add(key)
    depths.push(depths[parent]+1)
    return true
  })
})
export type Life=z.infer<typeof life>
export const fresh=(p:Bio=starter(),custom=false):Life=>({bio:p,custom,goals:[],steps:[],at:0})
const shelf=z.object({version:z.literal(1),current:z.int().nonnegative(),lives:z.array(life).min(1).max(50)})
  .refine(v=>v.lives.length>v.current)
export const decode=(raw:string)=>shelf.parse(JSON.parse(raw))
export function tree(l:Life){
  const nodes=[begin(l.bio,l.custom)]
  const children:number[][]=[[]]
  function append(parent:number,action:Move){
    const id=nodes.length
    nodes.push(advance(l.bio,nodes[parent],action))
    children[parent].push(id)
    children.push([])
    return id
  }
  for(const step of l.steps)append(step.parent,step.action)
  function choose(action:Move){
    const parent=l.at
    const old=children[parent].find(i=>nodes[i].last===action)
    if(old!==undefined){l.at=old;return}
    if(nodes[parent].n>=(110-l.bio.age)*12)throw Error('Đã tới giới hạn 110 tuổi. Hãy chọn một mốc trước đó trên cây.')
    if(l.steps.length>=5000)throw Error('Cây đã đủ 5.000 quyết định. Hãy tạo cuộc đời mới.')
    l.at=append(parent,action)
    l.steps.push({parent,action})
  }
  function ancestry(id:number){
    const path=[id]
    while(id>0){
      id=l.steps[id-1].parent
      path.push(id)
    }
    return path.reverse()
  }
  function common(a:number,b:number){
    const other=ancestry(b)
    return ancestry(a).findLast((id,i)=>other[i]===id)!
  }
  return {l,nodes,children,choose,ancestry,common}
}
export type Tree=ReturnType<typeof tree>
export const storageKey='life-sandbox.biographies.v1'
export function library(getStore=()=>localStorage){
  let raw:string|null=null
  let message=''
  let records:z.infer<typeof shelf>={version:1,current:0,lives:[fresh()]}
  let blocked=false
  try{
    raw=getStore().getItem(storageKey)
    if(raw!==null)records=decode(raw)
  }catch{
    blocked=true
    message='Không đọc được bản lưu. Đang chơi tạm. Tải bản sao trong menu để giữ tiến trình.'
  }
  function persist(){
    if(blocked)return
    try{
      if(getStore().getItem(storageKey)!==raw){
        message='Bản lưu đã thay đổi ở cửa sổ khác. Tải bản sao ở menu trước khi mở lại trang.'
        blocked=true
        return
      }
      const updated=JSON.stringify(records)
      getStore().setItem(storageKey,updated)
      raw=updated
      message=''
    }catch{
      message='Chưa lưu được trên máy. Hãy tải bản sao trong menu.'
    }
  }
  function add(item:Life){
    if(records.lives.length>=50)throw Error('Đã đủ 50 cuộc đời trên máy này.')
    records.current=records.lives.push(life.parse(item))-1
  }
  return {records,persist,add,warning:()=>message}
}
