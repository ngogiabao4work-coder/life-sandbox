import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {extname} from 'node:path'
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.txt':'text/plain','.ico':'image/x-icon'}
const port=Number(process.env.LIFE_PORT||4184)
const address='http://127.0.0.1:'+port
const server=createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  if(req.headers.host!=='127.0.0.1:'+port||!/^\/(assets\/[\w.-]+|index\.html|LICENSES\.txt)?$/.test(path)){
    res.writeHead(404);res.end();return
  }
  const file=path==='/'?'/index.html':path
  try{
    const content=await readFile(new URL('./dist'+file,import.meta.url))
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache',
      'Content-Security-Policy':"default-src 'self'; script-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'",
      'X-Life-Sandbox':'4.0.0'})
    res.end(content)
  }catch{res.writeHead(404);res.end()}
})
function open(){
  console.log(address)
  if(process.argv.includes('--open'))spawn('explorer.exe',[address],{windowsHide:true})
}
server.on('error',async e=>{
  if(e.code==='EADDRINUSE'&&(await fetch(address)).headers.get('X-Life-Sandbox')==='4.0.0')open()
  else throw e
})
server.listen(port,'127.0.0.1',open)
