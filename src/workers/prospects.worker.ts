import {simulate,type Trial} from '../engine/prospects.ts'
self.onmessage=(e:MessageEvent<Trial>)=>self.postMessage(simulate(e.data))
