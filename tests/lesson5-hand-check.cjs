// Pass a directory containing the public MediaPipe test fixtures "fist.jpg" and "thumb_up.jpg".
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:960}}),base=process.env.LESSON_URL||'http://127.0.0.1:8745/',external=[],errors=[],failures=[];
    await page.route('**/*',route=>{const url=new URL(route.request().url());if(/^https?:$/.test(url.protocol)&&url.origin!==new URL(base).origin){external.push(url.href);return route.abort()}return route.continue()});
    page.on('pageerror',err=>errors.push(err.message));page.on('response',res=>{if(res.status()>=400)failures.push(res.url())});
    const images=['thumb_up','fist'].map(name=>fs.readFileSync(path.join(process.env.HAND_FIXTURES,name+'.jpg')).toString('base64'));
    await page.goto(base+'#lab');await page.locator('#lab [data-project=sodium] button').click();
    await page.evaluate(async list=>{
      const photos=await Promise.all(list.map(async src=>{const img=new Image();img.src='data:image/jpeg;base64,'+src;await img.decode();return img}));
      const frame=document.createElement('canvas');frame.width=640;frame.height=480;const c=frame.getContext('2d');
      const pose={x:95,y:188,index:0};window.replay={pose,stream:frame.captureStream(15)};
      const timer=setInterval(()=>{const i=pose.index,img=photos[i],w=230,h=w*img.height/img.width;
        // Put the fingertip landmark at the requested point in the mirrored teaching canvas.
        const px=(1-pose.x/760)*640,py=pose.y/420*480;
        c.fillStyle='#cfcec4';c.fillRect(0,0,640,480);c.drawImage(img,px-w*[.48,.607][i],py-h*[.516,.368][i],w,h);
      },50);window.replay.stop=()=>clearInterval(timer);navigator.mediaDevices.getUserMedia=async()=>window.replay.stream;
    },images);
    await page.getByRole('button',{name:'开启摄像头动作识别'}).click();
    await page.waitForFunction(()=>document.querySelector('.cameraTools p').textContent.includes('已识别手部'),null,{timeout:45000});
    await page.evaluate(()=>window.replay.pose.index=1);
    await page.waitForFunction(()=>document.querySelector('.readout').textContent.includes('已拿起钠'),null,{timeout:12000});
    for(let x=105;x<=595;x+=14){await page.evaluate(x=>window.replay.pose.x=x,x);await page.waitForTimeout(100)}
    await page.evaluate(()=>window.replay.pose.index=0);
    await page.waitForFunction(()=>document.querySelector('.readout').textContent.includes('出现气泡'),null,{timeout:12000});
    await page.locator('#dismiss').click();assert.equal(await page.evaluate(()=>{window.replay.stop();return window.replay.stream.getVideoTracks()[0].readyState}),'ended');
    assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);assert.deepEqual(external,[]);console.log('PASS real offline hand inference on replayed frames, pinch/grab virtual sodium, carry/release into water, track stopped on close; '+browser.version());
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
