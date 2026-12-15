// Run with Node and Playwright. Uses an isolated browser context per device.
const { chromium, webkit } = require('playwright')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const assert = require('node:assert/strict')
const url = process.env.GAME_URL || pathToFileURL(resolve('index.html')).href
const devices = [
  ['desktop', 1440, 900, false], ['tablet', 768, 1024, true],
  ['phone', 390, 844, true], ['small', 320, 568, true],
]
async function verify(browser, name, width, height, touch) {
  const page = await browser.newPage({ viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?2:1 })
  const errors = []
  page.on('pageerror', e=>errors.push(e.message))
  page.setDefaultTimeout(4500)
  const hit = async loc => touch ? loc.tap() : loc.click()
  const button = name => hit(page.getByRole('button',{ name }).first())
  const check = async selector => {
    const blocked = await page.locator(selector).evaluateAll(list => list.filter(el=>{
      let r=el.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2
      return r.width<1||r.height<1||!el.contains(document.elementFromPoint(x,y))
    }).map(el=>(el.ariaLabel||el.textContent).trim().slice(0,18)))
    assert.deepEqual(blocked,[],name+' '+selector+' covered '+blocked)
  }
  try{
    await page.goto(url)
    await page.addStyleTag({content:'*{animation:none!important;transition:none!important}'})
    await page.evaluate(()=>Promise.all(imgs.map(a=>a.decode())))
    assert.equal(await page.locator('.lineup').first().locator('button').count(),4)
    await check('.lineup button:enabled,.panel>.row:last-child button')
    await button('选地图')
    await check('.hud button,#main>div:nth-child(5) button,#main>div:nth-child(6) button,.rail>.round')
    await button('建造家园')
    assert.equal(await page.locator('.plot').count(),72)
    await check('.plot,.shelf button,.sideHeader button')
    await button('回主界面')
    await button('小游戏')
    for(const turn of (touch?[0,1]:[0])){
      if(turn)await page.setViewportSize({width:height,height:width})
      await page.waitForFunction(()=>game.classList.contains('upright')===(innerHeight>innerWidth))
      await check('.thumb,.cTabs button')
      for(let j=0;j<20;j++){
        await page.evaluate(i=>launchC(i),j)
        await check('.sideHeader button,#stagebox button:not(:disabled),#stagebox input')
        await page.evaluate(()=>arcade())
      }
      await page.evaluate(()=>yard())
      await check('.plot,.shelf button')
      await page.evaluate(()=>arcade(1))
      await button('动物跑酷')
      await button('出发')
      const field=await page.locator('#fieldC').boundingBox()
      if(touch)await page.touchscreen.tap(field.x+field.width*.35,field.y+field.height*.78)
      else await page.mouse.click(field.x+field.width*.35,field.y+field.height*.78)
      assert.equal(await page.evaluate(()=>C.lane),2)
      await button('小游戏')
    }
    await button('回主界面')
    await button('选择阵容')
    for(const n of ['白兔','橘猫','梦游','疾跑','抱枕','花伞','确认出战'])await button(n)
    await check('#top button,#hand button')
    const place=async(r,c)=>{
      const b=await page.locator('#scene').boundingBox()
      const x=b.x+(120+130*c)*b.width/1280,y=b.y+(156+106*r)*b.height/720
      if(touch)await page.touchscreen.tap(x,y)
      else await page.mouse.click(x,y)
    }
    await button('放置僵尸')
    await place(3,8)
    assert(await page.evaluate(()=>b.events[0].c===8&&b.events[0].r===3))
    await place(3,8)
    if(touch)await page.setViewportSize({width,height})
    await page.waitForFunction(()=>game.classList.contains('upright')===(innerHeight>innerWidth))
    await check('#top button,#hand button')
    await place(0,0)
    assert(await page.evaluate(()=>b.pets[0]?.r===0&&b.pets[0].c===0))
    await button('使用道具')
    await check('#overlay button')
    await button('回到战斗')
    await page.evaluate(()=>{for(let i=0;i<2400&&mode==='fight';i++)tick(.025)})
    assert.equal(await page.evaluate(()=>d.stage),2)
    await page.reload()
    assert.equal(await page.evaluate(()=>d.stage),2)
    assert.deepEqual(errors,[])
    console.log(browser.browserType().name(), name, 'passed')
  }finally{await page.close()}
}
;(async()=>{
 for(const engine of [chromium,webkit]){
  if(process.env.ENGINE && engine.name()!==process.env.ENGINE)continue
  const browser=await engine.launch({headless:true,...(engine===chromium&&process.env.CHROME?{channel:'chrome'}:{})})
  try{for(const args of devices){
    if(process.env.DEVICE && args[0]!==process.env.DEVICE)continue
    try{await verify(browser,...args)}catch(e){console.error(engine.name(),args[0],e.message.slice(0,500),e.stack.split('\n').find(l=>l.includes('devices.cjs')));process.exitCode=1}
  }}finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
