import { advance, ended, simulate, verdict } from './economy.js'
import { markets, events } from './campaign.js'
import { orders } from './board.js'

import {isCase} from './edition.js'
export const key=isCase?'northern-ledger.system.2026.game.v1':'northern-ledger.game.v1'
const records=isCase?'northern-ledger.system.2026.record.v1.':'northern-ledger.record.v1.'
export function createSession(mode='classic',plays=[]){
  const rows=simulate(plays,mode)
  const bank=rows.at(-1).bank
  return {
    rows, bank, area:bank.plays.at(-1)?.[0]??3,action:orders[Math.min(7,bank.t)][0],
    view:'map', sound:false, zoom:1, mx:0,my:0, result:false, lastBest:0, persisted:true
  }
}
export function restore(storage) {
  try {
    const raw=storage.getItem(key)
    if(!raw)return createSession()
    const {mode,plays,area,action,sound,result}=JSON.parse(raw)
    const state=createSession(mode,plays)
    if(Number.isInteger(area)&&markets[area])state.area=area
    if(Number.isInteger(action)&&events[Math.min(7,state.bank.t)].options[action])state.action=action
    state.sound=sound===true
    state.result=!!result&&plays.length>0
    state.lastBest=readBest(storage,mode)
    return state
  } catch {
    return createSession()
  }
}
export function persist(s,storage) {
  try {
    storage.setItem(key,JSON.stringify({mode:s.bank.mode,plays:s.bank.plays,area:s.area,action:s.action,sound:s.sound,result:s.result}))
    s.persisted=true
  } catch {s.persisted=false}
}
export function readBest(storage,mode){
  try{const n=Number(storage.getItem(records+mode))
    return Number.isInteger(n)&&n>=0&&n<=1000?n:0
  } catch{return 0}
}
export function commit(s,storage){
  if(ended(s.bank))return false
  const row=advance(s.bank,s.area,s.action)
  s.rows.push(row)
  s.bank=row.bank
  s.action=orders[Math.min(s.bank.t,7)][0]
  s.result=true
  if(ended(s.bank)) {
    const best=Math.max(readBest(storage,s.bank.mode),verdict(s.bank).score)
    try{storage.setItem(records+s.bank.mode,String(best));s.lastBest=best}catch{}
  }
  persist(s,storage)
  return true
}
