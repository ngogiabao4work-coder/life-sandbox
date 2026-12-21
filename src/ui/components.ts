import { createElement, Heart, Users, Network, FastForward, Smile, Coffee, BookOpen, Sprout, MessageCircle, Sparkles, House, Flower2, Clapperboard, Shirt, CloudRain, TreePalm, Sunrise, Sunset, MoonStar, Ellipsis, Waves, CalendarCheck, CheckCircle2, ChevronDown, Wallet, GitBranch, Settings2, X, Target, Clock3, Camera, Redo2, Undo2,
  CircleHelp, CalendarDays, Shuffle, Zap, NotebookPen, Plus, Play, Pause, StepBack, StepForward,
  Check, ChevronRight, ChevronLeft, ArrowRight, Folder, RotateCcw, Pencil, BriefcaseBusiness, Laptop, Sun, Lock, LockOpen,
  Download, Trash2, Maximize, Minimize, AlertTriangle, Timer, ArrowLeftRight, Coins, Route, Focus, History } from 'lucide'
import type {Plan,atTime} from '../engine/schedule.ts'
import {labels} from '../adapters/export.ts'
import {hours} from '../domain/calendar.ts'
const icons={Heart,Users,Network,FastForward,Smile,Coffee,BookOpen,Sprout,MessageCircle,Sparkles,House,Flower2,Clapperboard,Shirt,CloudRain,TreePalm,Sunrise,Sunset,MoonStar,Ellipsis,Waves,CalendarCheck,CheckCircle2,ChevronDown,Wallet,GitBranch,Settings2,X,Target,Clock3,Camera,Redo2,Undo2,CircleHelp,CalendarDays,Shuffle,
  Zap,NotebookPen,Plus,Play,Pause,StepBack,StepForward,Check,ChevronRight,ChevronLeft,ArrowRight,Folder,RotateCcw,
  Pencil,BriefcaseBusiness,Laptop,Sun,Lock,LockOpen,Download,Trash2,Maximize,Minimize,AlertTriangle,Timer,
  ArrowLeftRight,Coins,Route,Focus,History}
export type Icon=keyof typeof icons
export function icon(name:Icon,size=18){
  const svg=createElement(icons[name])
  svg.setAttribute('width',String(size));svg.setAttribute('height',String(size))
  svg.setAttribute('stroke-width','1.8')
  return svg.outerHTML
}
export const esc=(t:unknown)=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const btn=(action:string,label:string,i?:Icon,cls='',title='')=>
  `<button type="button" data-go="${esc(action)}" class="${cls}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''}>${i?icon(i):''}${label}</button>`
export const field=(key:string,title:string,value:unknown,type='number',props='')=>
  `<label>${title}<input name="${key}" value="${esc(value)}" type="${type}" ${props} ${type==='number'?'step="any"':''}></label>`
export const check=(key:string,label:string,on=false)=>`<label class="check"><input type="checkbox" name="${key}" ${on?'checked':''}>${label}</label>`
export const select=(key:string,label:string,options:string[],current=0)=>`<label>${label}<select name="${key}">${options.map((o,i)=>`<option value="${i}" ${current===i?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`
export const form=(name:string,content:string,submit:string)=>`<form id="${name}">${content}<button class="primary wide">${submit}${icon('ArrowRight')}</button></form>`
export const table=(head:string[],rows:(string|number)[][])=>`<div class="scroll"><table><thead><tr>${head.map(v=>'<th>'+v+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
export const money=(v:number,kilo=false)=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:3}).format(v/(kilo?1000:1))+(kilo?' nghìn ₫':' ₫')
export const delta=(n:number,fmt:(n:number)=>string)=>(n>0?'+':'')+fmt(n)
export function planName(name:string){
  return name.replace(/^Tìm ngược(?= ·|$)/,'Gợi ý').replace(' ca / tuần',' ca/tuần')
}
export function activityName({event,current,segment}:ReturnType<typeof atTime>){
  if(event)return event.label
  if(segment?.kind==='outbound')return 'Đi đến chỗ làm'
  if(segment?.kind==='return')return 'Trên đường về'
  return current?labels[current.kind]:'Thời gian riêng'
}
export function message(r:Plan,cash:(v:number)=>string){
  const issues=[]
  if(r.missing)issues.push('Thiếu '+hours(r.missing)+' làm bài'+(r.other<r.p.second?' · vướng hạn phụ':''))
  if(r.buffer<r.p.reserve)issues.push((r.missing?'':'Kịp bài, ')+'thiếu '+hours(r.p.reserve-r.buffer)+' dự phòng')
  if(r.income<r.p.minimum)issues.push('Hụt '+cash(r.p.minimum-r.income)+' thu nhập')
  return issues.join(' · ')||'Đủ cả 3 điều kiện'
}
export const $=<T extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!
export const val=(key:string)=>$<HTMLInputElement>('[name="'+key+'"]').value
export function num(key:string){
  const v=val(key).trim()
  if(v===''||!Number.isFinite(Number(v)))throw Error('Nhập số cho '+key)
  return Number(v)
}
export const checked=(key:string)=>$<HTMLInputElement>('[name="'+key+'"]').checked
