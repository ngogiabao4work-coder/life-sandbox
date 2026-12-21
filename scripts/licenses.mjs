import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
let out='Life Sandbox 4.1.0 · Đồ họa gốc dựng bằng Three.js\n'
for(const name of ['three','lucide','@fontsource-variable/nunito','@js-temporal/polyfill','jsbi','zod','vite','typescript','playwright-core','@types/three']){
  const root='node_modules/'+name+'/'
  const p=JSON.parse(readFileSync(root+'package.json','utf8'))
  const license=readdirSync(root).find(f=>/^license(\.|$)/i.test(f))
  out+='\n'+name+' '+p.version+' '+p.license+'\n'
  if(license)out+=readFileSync(root+license,'utf8')
}
writeFileSync('dist/LICENSES.txt',out)
