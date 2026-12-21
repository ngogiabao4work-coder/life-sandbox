import {z} from 'zod'
import {decisionSchema,experimentSchema} from '../engine/futures.ts'

const entry=z.object({
  id:z.uuid(),decision:decisionSchema,experiment:experimentSchema,
  week:z.object({side:z.union([z.literal(0),z.literal(1)]),start:z.int(),
    actual:z.int().min(0).max(6720).nullable()}).optional()
})
export type SavedLife=z.infer<typeof entry>
const key='life-futures-v1'

export function lives(){
  let raw:string|null=null
  let items:SavedLife[]=[]
  let warning=''
  let disabled=false
  try{
    raw=localStorage.getItem(key)
    if(raw)items=z.array(entry).parse(JSON.parse(raw))
  }catch{
    disabled=true
    warning='Chưa đọc được bản lưu. Các thay đổi chỉ ở trong thẻ này.'
  }
  function put(item:SavedLife){
    const copy=entry.parse(item)
    const next=[copy,...items.filter(v=>v.id!==copy.id)]
    if(!disabled){
      try{
        if(localStorage.getItem(key)!==raw){
          warning='Lịch sử đã thay đổi ở thẻ khác. Tải lại trang trước khi lưu.'
          return false
        }
        const text=JSON.stringify(next)
        localStorage.setItem(key,text)
        raw=text
        warning=''
      }catch{warning='Máy chưa lưu được. Bản này chỉ ở trong thẻ hiện tại.'}
    }
    items=next
    return true
  }
  return {put,get items(){return items},get warning(){return warning}}
}
