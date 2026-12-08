// Set PLAYWRIGHT_PATH and BROWSER_PATH when using a different test installation.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const address=process.env.LESSON_URL||'http://127.0.0.1:8745/';
const screenDir=process.env.LESSON_SCREENSHOTS;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,headless:true});
  const ctx=await browser.newContext({viewport:{width:1440,height:960},reducedMotion:'reduce'});
  const page=await ctx.newPage(),bad=[],external=[],httpErrors=[],seen=new Set();
  ctx.on('request',r=>{const u=new URL(r.url());if(/^https?:$/.test(u.protocol)&&u.hostname!=='127.0.0.1')external.push(r.url());seen.add(u.pathname)});
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());return /^https?:$/.test(u.protocol)&&u.hostname!=='127.0.0.1'?r.abort():r.continue()});
  page.on('pageerror',e=>bad.push(e.message));page.on('response',r=>{if(r.status()>=400)httpErrors.push(r.status()+' '+r.url())});
  const button=(loc,name)=>loc.getByRole('button',{name,exact:true});
  const modal=page.locator('#modal'),read=modal.locator('.readout'),select=modal.locator('select'),slider=modal.locator('input[type=range]'),buttons=modal.getByRole('button');
  async function range(i,value){await slider.nth(i).fill(String(value))}
  const originalIds=['optics','indicator','molecule','cell','solar','function','meme','particleLab','pose','fish','pet'];
  async function open(key){const id=typeof key==='number'?originalIds[key]:key;await page.locator('#lab [data-project="'+id+'"]').getByRole('button').click();await modal.waitFor({state:'visible'})}
  async function close(){await page.locator('#dismiss').click();await modal.waitFor({state:'hidden'})}
  const screenshot=async name=>{if(screenDir)await page.screenshot({path:path.join(screenDir,name+'.png')})};
  try{
    await page.goto(address);await page.locator('.room').last().waitFor();await page.locator('.heroart').evaluate(el=>el.decode());
    assert.equal(await page.locator('.room').count(),6);await screenshot('lesson5-home');
    await page.locator('#full').click();assert.equal(await page.evaluate(()=>!!document.fullscreenElement),true);await page.locator('#full').click();
    await page.locator('nav a[href="#tech"]').click();await page.locator('#tech').waitFor({state:'visible'});await button(page,'握拳').click();assert.match(await page.locator('#ruleCode').innerText(),/收拢/);
    assert.match(await page.title(), /人机交互与 AI 跨学科实验室/);
    assert.match(await page.locator('#home h1').textContent(), /人机交互/);
    const systems = page.locator('#systemsFilm');
    const feedback = page.locator('#feedbackFilm');
    const transform = locator => locator.evaluate(node => getComputedStyle(node).transform);
    const pupilBefore = await transform(systems.locator('.pupil'));
    await systems.locator('[data-play]').click();
    await systems.locator('[data-play]').click();
    assert.equal(await systems.getAttribute('data-frame'), '1');
    await systems.locator('[data-step]').click();
    assert.match(await systems.locator('[role=status]').innerText(), /中脑/);
    await systems.locator('[data-step]').click();
    assert.notEqual(await transform(systems.locator('.pupil')), pupilBefore);
    assert.notEqual(await transform(systems.locator('.roller')), 'none');
    assert.ok(await systems.locator('[data-step]').isDisabled());
    await screenshot('lesson5-systems');
    await systems.locator('[data-reset]').click();
    assert.equal(await transform(systems.locator('.pupil')), pupilBefore);
    for (const readings of [[70,30,30],[70,70,30],[70,70,70],[60,60,60]]) {
      await feedback.locator('[data-step]').click();
      const shown = await feedback.locator('.feedback-sketch strong').allTextContents();
      assert.deepEqual(shown.map(v=>Number(v.match(/\d+/)[0])),readings);
    }
    await feedback.locator('[data-play]').click();
    await page.waitForFunction(()=>document.querySelector('#feedbackFilm').dataset.frame==='2');
    await feedback.locator('[data-reset]').click();
    assert.equal(await feedback.getAttribute('data-frame'), '0');
    const trace = page.locator('#inputTrace');
    const trial = page.locator('#inputTask');
    for (let i = 0; i < 3; i++) await trial.getByRole('button').click();
    assert.match(await trace.innerText(), /60%.*达到目标/);
    for (const [mode,value] of [['鼠标与触屏','60'], ['摄像头手势','60'], ['倾斜设备','30'], ['语音',null]]) {
      await page.locator('#resetVolume').click();
      await button(page,mode).click();
      if (value === null) await trial.getByRole('button').click();
      else await trial.getByRole('slider').fill(value);
      assert.match(await trace.innerText(), /60%.*达到目标/);
    }
    const workLinks = page.locator('.work-notes a');
    const urls = await workLinks.evaluateAll(links=>links.map(link=>link.href));
    assert.deepEqual(new Set(urls),new Set(["https://v.douyin.com/9s2xzBQZSMs/","https://v.douyin.com/C3rQZbAiDFw/","https://v.douyin.com/7pwTg4VujlE/","https://v.douyin.com/UQfXmUY41UE/","https://v.douyin.com/hn9j5MNWEzU/","https://v.douyin.com/n-EPLSGBGeY/","https://v.douyin.com/v20g53AEnkQ/","https://v.douyin.com/q3baadg6xj0/"]));
    await page.locator('nav a[href="#gallery"]').click();await page.locator('#gallery').waitFor({state:'visible'});assert.equal(await page.locator('#cards article').count(),22);
    await page.locator('#filter button').nth(1).click();assert.equal(await page.locator('#cards article').count(),5);
    await button(page,'AI综合').click();assert.equal(await page.locator('#cards article').count(),3);assert.equal(await page.locator('#caseCards article').count(),5);assert.equal(await page.locator('#ideaCards article').count(),10);assert.equal(await page.locator('#gallery article:visible').count(),18);
    for(let i=0;i<5;i++){await page.locator('#caseCards article').nth(i).getByText('查看详情').click();assert.ok(await modal.locator('a[target="_blank"]').count());await close()}
    await page.locator('#ideaCards [data-project=piano]').getByText('查看详情').click();
    assert.equal(await modal.getByRole('link',{name:/吉他和弦/}).getAttribute('href'),'https://v.douyin.com/9s2xzBQZSMs/');
    await close();
    const images=await page.evaluate(async()=>Promise.all(projects.map(p=>{const im=new Image();im.src=p.img;return im.decode().then(()=>[p.img,im.naturalWidth])})));assert.equal(new Set(images.map(i=>i[0])).size,37);assert.ok(images.every(i=>i[1]>250));
    await page.locator('nav a[href="#lab"]').click();await page.locator('#lab').waitFor({state:'visible'});assert.equal(await page.locator('#lab article').count(),37);
    await open(0);await range(0,45);await select.nth(0).selectOption('1');assert.match(await read.innerText(),/28.1°/);await select.nth(1).selectOption('1');assert.match(await read.innerText(),/全反射/);await screenshot('lesson5-optics');await close();
    await open(1);await range(0,4);await select.selectOption('1');assert.match(await read.innerText(),/4.0.*酚酞/);await range(0,11);await select.selectOption('2');assert.match(await read.innerText(),/11.0.*紫甘蓝/);await close();
    await open(2);await button(modal,'+ H 氢').click({clickCount:2});await button(modal,'+ O 氧').click();assert.match(await read.innerText(),/水 H₂O/);await button(modal,'示例 CO₂').click();assert.match(await read.innerText(),/两个 C=O/);await button(modal,'示例 CH₄').click();assert.match(await read.innerText(),/四面体/);await close();
    await open(3);await select.selectOption('1');await button(modal,'叶绿体').click();assert.match(await read.innerText(),/光合作用/);await select.selectOption('0');assert.equal(await button(modal,'叶绿体').count(),0);const canvas=modal.locator('canvas'),box=await canvas.boundingBox();await canvas.click({position:{x:450*box.width/760,y:267*box.height/420}});assert.match(await read.innerText(),/线粒体/);await close();
    await open(4);await button(modal,'暂停').click();await button(modal,'继续').waitFor();await range(0,1);await range(1,75);await select.selectOption('7');assert.match(await read.innerText(),/海王星.*164.8/);await close();
    await open(5);await select.selectOption('1');await range(0,-1);await range(1,2);await range(2,3);assert.match(await read.innerText(),/纵截距 3.*开口向下/);await close();
    await open(6);await select.nth(1).selectOption('2');await select.nth(2).selectOption('1');await button(modal,'1 举手').click();assert.match(await read.innerText(),/举手 → 哇/);await page.keyboard.press('2');assert.match(await read.innerText(),/捂脸/);await close();
    await open(7);const bb=await canvas.boundingBox();await page.mouse.move(bb.x+70,bb.y+70);await page.mouse.click(bb.x+80,bb.y+70);assert.match(await read.innerText(),/聚合/);await page.mouse.down();await page.waitForFunction(()=>document.querySelector('.readout').textContent.includes('爆开'));await page.mouse.up();await canvas.dblclick();assert.match(await read.innerText(),/色相/);await button(modal,'声音：关').click();assert.ok(await button(modal,'声音：开').isVisible());await close();
    await open(8);await range(0,0);await page.waitForFunction(()=>document.querySelector('.readout').textContent.includes('100 / 100'));await select.nth(1).selectOption('2');await page.waitForFunction(()=>!document.querySelector('.readout').textContent.includes('100 / 100'));await button(modal,'下一个参考动作').click();assert.equal(await select.first().inputValue(),'1');await close();
    await open(9);await canvas.click();assert.match(await read.innerText(),/水波已触发/);await button(modal,'游向右侧').click();await close();
    await open(10);for(let i=0;i<3;i++)await button(modal,'喂食').click();await page.waitForFunction(()=>document.querySelector('.readout').textContent.includes('Lv.2'));await button(modal,'休息 / 唤醒').click();await page.waitForFunction(()=>document.querySelector('.readout').textContent.includes('休息'));await close();
async function ready(re){await page.waitForFunction(source=>new RegExp(source).test(document.querySelector('.readout').textContent),re.source,{timeout:6000})}
    const action=name=>button(modal,name).click();
    async function at(x,y){const r=await modal.locator('.demoStage canvas').boundingBox();return {x:r.x+r.width*x/760,y:r.y+r.height*y/420}}
    async function drag(a,b){a=await at(...a);b=await at(...b);await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:8});await page.mouse.up()}
    await open('throw');
    for(const [angle,reading] of [[30,'12.71'],[45,'14.68'],[60,'12.71']]){await range(0,angle);await action('投球');await ready(new RegExp(angle+'° · 12 m/s · 射程 '+reading));}
    assert.equal((await read.innerText()).split('\n').length,3);await close();
    await open('sodium');await drag([95,188],[580,185]);await ready(/出现气泡/);await drag([375,188],[580,185]);await ready(/粉红色/);await action('重置实验');await action('铜入水');await ready(/铜沉入杯底/);
    await page.evaluate(()=>{window.originalMedia=navigator.mediaDevices.getUserMedia;navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('denied','NotAllowedError')}});await action('开启摄像头动作识别');await page.getByText(/摄像头权限未开启/).waitFor();await page.evaluate(()=>{navigator.mediaDevices.getUserMedia=window.originalMedia});await close();
    await open('journey');const prey=[[170,92],[267,163],[364,234],[152,151],[309,116],[406,187],[503,258],[212,174],[412,327]];
    for(const [x,y] of prey){const p=await at(x,y);await page.mouse.move(p.x,p.y);await page.waitForTimeout(1100);if(/浮游幼体|小型游鱼/.test(await read.innerText()))break}
    await ready(/浮游幼体|小型游鱼/);await action('暂停');await action('重新开始');await ready(/能量 0\/12/);await close();
    await open('newton');await range(0,30);await action('释放小球');await ready(/位移 5.00 m/);assert.match(await read.innerText(),/4.90|4.91/);await close();
    await open('magnet');await action('翻转磁极');await ready(/N 极在右/);await close();
    await open('gravity');await range(0,.3);await action('释放卫星');await ready(/已接触行星/);await close();
    await open('reaction');await action('加入 H₂');await action('加入 H₂');await action('加入 O₂');await action('执行重排');await ready(/氢原子 4 个 · 氧原子 2 个 · 水分子 2 个/);await close();
    await open('heart');await action('下一站');await ready(/右心室 → 肺动脉/);await close();
    await open('dna');for(const v of 'TGACAT')await action(v);await ready(/双链配对完成/);await close();
    await open('solid');await ready(/6 个顶点/);await range(0,2);await ready(/3 个顶点/);await close();
    await open('fractal');await action('放大中心');await ready(/放大 2 倍/);await close();
    await open('eclipse');await range(0,105);await ready(/未进入影区/);await select.selectOption('1');await range(0,0);await ready(/月食条件/);await close();
    await open('plates');await select.selectOption('2');await range(0,70);await ready(/位移 70%.*水平错动/);await close();
    await open('sound');await range(0,440);await ready(/440 Hz/);await range(1,.75);await ready(/0.75/);await close();
    await open('vision');await action('切换目标');await action('模拟捏合');await ready(/捏合 · 匹配成功/);await close();
    await open('particles');await action('反向旋转');await action('聚合 / 展开');await ready(/聚合 · 逆时针/);await close();
    await open('ocean');await action('中央造浪');await ready(/波源 1/);await close();
    await open('catTap');await action('敲一下');await ready(/点按 1 次/);await close();
    await open('flower');await action('盛开');await action('换花');await ready(/睡莲 · 开放度 100%/);await close();
    await open('filter');await select.selectOption('1');await range(0,20);await ready(/20°.*猫耳/);await close();
    await open('piano');await action('开启声音');await page.keyboard.press('1');await ready(/261.63 Hz.*已开启/);await close();
    await open('snake');await action('开始 / 暂停');await ready(/得分 1/);await action('左转');await close();
    await open('paint');await drag([110,130],[475,205]);await ready(/已画 1 笔/);await action('撤回一笔');await ready(/已画 0 笔/);await close();
    await open('pads');await action('开启声音');await page.keyboard.press('3');await ready(/触发 1 次 · 铜铃/);await close();
    await open('objects');await select.selectOption('1');await ready(/苹果 · 与模板重叠 100%/);await range(1,75);assert.doesNotMatch(await read.innerText(),/100%/);await close();
    await open('dj');await action('播放 / 暂停');await range(0,130);await ready(/播放中 · 130 BPM/);await close();
    await page.locator('nav a[href="#select"]').click();await page.locator('#select').waitFor({state:'visible'});assert.equal(await page.locator('#pickCards article').count(),22);
    await page.fill('#team','测试甲');await page.locator('#projectTitle').focus();await page.locator('#pickCards article').first().getByText('☆ 收藏').click();
    await page.fill('#prediction','同角度入玻璃时更靠近法线');await page.fill('#observation','45° 入玻璃，折射约 28°');await page.fill('#idea','先猜再调角度');await page.click('#save');
    await page.selectOption('#voteChoice','自己的创意');await page.fill('#voteText','校园星空');await page.locator('#pollForm button').click();await page.selectOption('#voteChoice','隔空粒子');await page.locator('#pollForm button').click();assert.match(await page.locator('#pollResults').innerText(),/隔空粒子\s*1 票/);
    await page.reload();assert.match(await page.locator('#summaryList').innerText(),/测试甲.*|先猜再调角度/);assert.match(await page.locator('#favCount').innerText(),/1 项/);
    await page.fill('#team','测试乙');await page.locator('#projectTitle').focus();assert.equal(await page.locator('#idea').inputValue(),'');assert.match(await page.locator('#favCount').innerText(),/0 项/);
    await page.selectOption('#topic','pet');await page.fill('#idea','一键休息');await page.click('#save');assert.equal(await page.locator('#summaryList article').count(),2);
    await page.locator('#summaryList article').first().getByRole('button').click();await page.fill('#idea','加一键复位');await page.click('#save');assert.equal(await page.locator('#summaryList article').count(),2);
    const d=page.waitForEvent('download');await page.click('#export');const down=await d;assert.match(fs.readFileSync(await down.path(),'utf8'),/加一键复位/);
    await page.setViewportSize({width:390,height:844});await page.goto(address);await screenshot('lesson5-mobile');for(const id of ['home','tech','gallery','lab','select']){await page.evaluate(id=>location.hash=id,id);await page.waitForFunction(id=>!document.getElementById(id).hidden,id);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile overflow '+id)}
    await page.goto(address+'plan.html');assert.match(await page.locator('body').innerText(),/个人/);
    await ctx.setOffline(true);const file=pathToFileURL(path.resolve(__dirname,'../public/lessons/interactive-science-lab/index.html')).href;await page.goto(file);await page.locator('.room').first().waitFor();await page.locator('nav a[href="#lab"]').click();await page.locator('#lab').waitFor({state:'visible'});
    await page.locator('nav a[href="#tech"]').click();
    await systems.locator('[data-step]').click();
    assert.match(await systems.locator('[role=status]').innerText(), /视网膜/);
    await feedback.locator('[data-step]').click();
    assert.match(await feedback.locator('[data-height]').innerText(), /70%/);
    await page.locator('nav a[href="#lab"]').click();
    for(const id of await page.evaluate(()=>projects.map(p=>p.id))){await open(id);await close()}await page.locator('nav a[href="#select"]').click();await page.locator('#select').waitFor({state:'visible'});await page.fill('#team','离线体验');await page.fill('#idea','完全离线');await page.click('#save');await page.reload();assert.match(await page.locator('#summaryList').innerText(),/完全离线/);
    assert.deepEqual(bad,[]);assert.deepEqual(external,[]);assert.deepEqual(httpErrors,[]);console.log(JSON.stringify({browser:browser.version(),sourceImages:images.length,demos:37,externalRequests:external.length,consoleExceptions:bad.length,httpErrors:httpErrors.length,uniquePaths:seen.size,coldFileOffline:true,passed:true}));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
