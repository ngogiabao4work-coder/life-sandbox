import {fresh,validate,type Library} from '../engine/branches.ts'
export function openLocal(){
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('LifeSandbox',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('library')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>resolve(req.result)
  })
}
export function load(db:IDBDatabase,key='current'){
  return new Promise<{lib:Library,rev:number,saved:number,recovered?:boolean}>((resolve,reject)=>{
    const req=db.transaction('library').objectStore('library').get(key)
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      try{
        const row=req.result
        if(!row&&key!=='current')throw Error('Chưa có mốc dự phòng')
        resolve(row?{...row,lib:validate(row.lib)}:{lib:fresh(),rev:0,saved:0})
      }catch(e){
        const rev=req.result?.rev
        if(key==='current'&&Number.isSafeInteger(rev)){
          load(db,'previous').then(prev=>resolve({...prev,rev,recovered:true}),reject)
        }else reject(e)
      }
    }
  })
}
export function save(db:IDBDatabase,lib:Library,rev:number,purge=false,recovered=false){
  return new Promise<number>((resolve,reject)=>{
    const tx=db.transaction('library','readwrite',{durability:'strict'})
    const store=tx.objectStore('library')
    const read=store.get('current')
    let reason='Ghi lỗi hoặc hết dung lượng.'
    read.onsuccess=()=>{
      if((read.result?.rev??0)!==rev){
        reason='Có cửa sổ khác đã lưu. Xuất cứu hộ hoặc tải lại.'
        tx.abort()
        return
      }
      if(purge)store.delete('previous')
      else if(read.result&&!recovered)store.put(read.result,'previous')
      const write=store.put({lib,rev:rev+1,saved:Date.now()},'current')
      write.onsuccess=()=>{
        const check=store.get('current')
        check.onsuccess=()=>{if(check.result.rev!==rev+1||JSON.stringify(check.result.lib)!==JSON.stringify(lib))tx.abort()}
      }
    }
    tx.oncomplete=()=>resolve(rev+1)
    tx.onabort=()=>reject(Error(reason))
  })
}
export async function readFile(file:File){
  if(!file||file.size>5_000_000)throw Error('Chọn tệp tối đa 5 MB.')
  return file.text()
}
