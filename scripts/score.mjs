import {readFileSync} from 'node:fs'
const groups=new Map(),seen=new Set()
for(const line of readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).slice(1)){
  const [code,group,d,e,s,day7,source,seconds]=line.split(',')
  if(!code||!group||seen.has(code))throw Error('Thiếu mã, nhóm hoặc trùng người tham gia')
  seen.add(code)
  const row=groups.get(group)??{total:0,verified:0,original:0,adjusted:0,unknown:0,extra:0,seconds:0}
  row.total++
  if(!['completed','adjusted','missed'].includes(day7))row.unknown++
  if(d==='1'&&e==='1'&&s==='1'&&['completed','adjusted'].includes(day7)){
    row.verified++
    if(day7==='completed')row.original++
    else row.adjusted++
    if(source==='additional')row.extra++
  }
  row.seconds+=d==='1'&&seconds&&+seconds>=0?Math.min(+seconds,600):600
  groups.set(group,row)
}
console.table([...groups].map(([group,v])=>({group,...v,rate:v.verified/v.total,meanSeconds:v.seconds/v.total})))
