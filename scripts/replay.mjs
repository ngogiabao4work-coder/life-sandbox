import {readFileSync} from 'node:fs'
import {deepStrictEqual} from 'node:assert'
import {config,model,eventSchema} from '../src/domain/state.ts'
import {budget} from '../src/engine/cashflow.ts'
import {schedule} from '../src/engine/schedule.ts'
import {experiment} from '../src/engine/monteCarlo.ts'

export function replay(raw){
  const {plans,budgets,event,seed,count,prob,repair,horizon,variation,rows,pairs}=raw
  if(raw.model!==model||plans.length<1||plans.length>3||typeof repair!=='boolean')throw Error('Sai mô hình hoặc số lịch.')
  const result=experiment({seed,count,prob,repair,horizon,variation,
    plans:plans.map(p=>schedule(config.parse(p))),budgets:budgets.map(b=>budget.parse(b)),event:eventSchema.parse(event)})
  if(rows)deepStrictEqual(JSON.parse(JSON.stringify(result.rows)),rows)
  if(pairs)deepStrictEqual(JSON.parse(JSON.stringify(result.pairs)),pairs)
  return result.rows
}
if(import.meta.main){
  const rows=replay(JSON.parse(readFileSync(process.argv[2],'utf8')))
  console.table(rows.map(r=>({done:r.done,safe:r.safe,paid:r.paid,valid:r.valid,median:r.cash.median})))
}
