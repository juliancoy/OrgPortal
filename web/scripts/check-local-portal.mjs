// Exercise the real host-side localhost sign-in without logging session links.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {chromium,expect} from '@playwright/test'

const root=fileURLToPath(new URL('../../',import.meta.url))
const child=spawn(root+'local-portal',['--no-open'],{cwd:root,stdio:['ignore','pipe','pipe']})
let output='',error=''
child.stdout.on('data',chunk=>output+=chunk)
child.stderr.on('data',chunk=>error+=chunk)
const exited=new Promise(resolve=>child.once('exit',code=>resolve(code)))
const browser=await chromium.launch({headless:true,executablePath:process.env.LOCAL_CHROMIUM||'/usr/bin/google-chrome',args:['--no-sandbox']})
try{
 const context=await browser.newContext({ignoreHTTPSErrors:true})
 await context.route('**/*',route=>['localhost','id.localhost'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort())
 const page=await context.newPage()
 const deadline=Date.now()+180000
 let handoff
 while(Date.now()<deadline){
  handoff=output.match(/http:\/\/localhost:\d+\/[A-Za-z0-9_-]+/)?.[0]
  if(handoff)break
  if(child.exitCode!==null)throw Error('Local portal helper exited before browser handoff. '+error.replace(/https?:\/\/\S+/g,'[URL]'))
  await new Promise(resolve=>setTimeout(resolve,250))
 }
 assert.ok(handoff,'Local portal helper must become ready')
 await page.goto('https://localhost:8443/ecosystem/network',{waitUntil:'domcontentloaded'})
 await page.waitForURL(url=>/\/users\/login/.test(url.pathname),{timeout:60000})
 await page.goto(handoff,{waitUntil:'domcontentloaded'})
 await page.waitForURL(url=>url.hostname==='localhost'&&url.pathname==='/ecosystem/network',{timeout:60000})
 await expect(page.getByRole('button',{name:'Open user menu',exact:true})).toBeVisible({timeout:60000})
 assert.equal((await context.request.get('https://localhost:8443/pidp/auth/session-token')).status(),200)
 await page.reload({waitUntil:'domcontentloaded'})
 await expect(page.getByRole('button',{name:'Open user menu',exact:true})).toBeVisible({timeout:60000})
 assert.equal(await exited,0,'Local portal helper must complete successfully')
 await expect(page.locator('#network-data-status')).toContainText(/Loaded|community markers|aggregate markers/,{timeout:60000})
 const status=await page.locator('#network-data-status').textContent()
 console.log(JSON.stringify({result:'passed',checks:['anonymous network requires sign-in','local administrator browser handoff','secure session survives reload'],networkStatus:status}))
}finally{child.kill();await browser.close()}
