import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
const PORT=4176
const s=spawn('npx',['vite','preview','--port',String(PORT),'--strictPort'],{stdio:'ignore'})
await sleep(3000)
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1194/chrome-linux/chrome',args:['--no-sandbox']})
const p=await b.newPage()
const fails=[]
p.on('requestfailed',r=>fails.push(r.url()+' :: '+r.failure()?.errorText))
await p.goto(`http://localhost:${PORT}`,{waitUntil:'networkidle'})
await sleep(2000)
console.log(fails.join('\n')||'no failed requests')
await b.close(); s.kill(); process.exit(0)
