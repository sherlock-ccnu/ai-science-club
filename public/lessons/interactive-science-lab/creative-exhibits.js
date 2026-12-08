// Synthesised audio uses short envelopes. Creating an instrument requires a deliberate click.
function instrument(lab){
  let ac=null;const playing=new Set();
  function start(){ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{});return ac}
  function play(hz,{volume=.11,length=.24,type='sine',cutoff=3200}={}){
    if(!ac||ac.state==='closed')return;const t=ac.currentTime,o=ac.createOscillator(),amp=ac.createGain(),filter=ac.createBiquadFilter();o.type=type;o.frequency.value=hz;filter.type='lowpass';filter.frequency.value=cutoff;amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.015);amp.gain.exponentialRampToValueAtTime(.0001,t+length);o.connect(filter).connect(amp).connect(ac.destination);playing.add(o);o.onended=()=>{playing.delete(o);o.disconnect();filter.disconnect();amp.disconnect()};o.start();o.stop(t+length+.01)
  }
  lab.signal.addEventListener('abort',()=>{playing.forEach(o=>{try{o.stop()}catch{}});if(ac&&ac.state!=='closed')ac.close().catch(()=>{})},{once:true});return {start,play};
}
demoBuilders.sound=lab=>{
  const {c,range,buttons,config,result,animate,signal}=lab;let hz=220,amp=.55,ac=null,input=null,stream=null,analyser=null,wave=null,bins=null,pending=false,epoch=0,note='';
  function stop(){epoch++;stream?.getTracks().forEach(t=>t.stop());input?.disconnect();analyser?.disconnect();if(ac&&ac.state!=='closed')ac.close().catch(()=>{});stream=ac=input=analyser=null;pending=false}
  signal.addEventListener('abort',stop,{once:true});
  config('改变合成音频率或振幅，观察波形周期和频谱峰。也可点击「使用麦克风」分析自己的哼声。','合成模式展示单一正弦波。麦克风模式用本地频谱分析，峰值频率未必是基频；声音不回放。');
  range('合成频率 / Hz',80,1000,10,hz,v=>{hz=v;stop();note=''});range('合成振幅',.1,1,.05,amp,v=>{amp=v;stop();note=''});
  buttons(['使用麦克风','切回合成音'],async i=>{if(i){stop();note='';return}if(stream||pending)return;pending=true;const token=++epoch;try{const media=await navigator.mediaDevices.getUserMedia({audio:true,video:false});if(signal.aborted||token!==epoch){media.getTracks().forEach(t=>t.stop());return}stream=media;ac=new AudioContext();await ac.resume();if(token!==epoch)return;input=ac.createMediaStreamSource(stream);analyser=ac.createAnalyser();analyser.fftSize=4096;input.connect(analyser);wave=new Uint8Array(analyser.fftSize);bins=new Uint8Array(analyser.frequencyBinCount);note=''}catch{if(token===epoch){stop();note='麦克风不可用，继续使用合成信号。'}}finally{if(token===epoch)pending=false}});
  animate((t)=>{board(c,'声音示波器',analyser?'麦克风采样':'本地合成信号');const pts=[];let peak=hz;
    if(analyser){analyser.getByteTimeDomainData(wave);analyser.getByteFrequencyData(bins);let idx=1;for(let i=2;i<bins.length;i++)if(bins[i]>bins[idx])idx=i;peak=bins[idx]?Math.round(idx*ac.sampleRate/4096):0}
    stroke(c,[[51,149],[714,149]],'#b9c3ae');for(let i=0;i<=400;i++){const val=analyser?(wave[Math.min(wave.length-1,Math.floor(i/400*.016*ac.sampleRate))]-128)/128:amp*Math.sin(TAU*hz*i/400*.016+t*2);pts.push([52+i*1.65,147-val*63])}stroke(c,pts,sage,3);
    labelAt(c,'波形 · 16 ms',53,80,16,ink);labelAt(c,'频谱 · 0 至 2 kHz',53,244,16,ink);stroke(c,[[52,354],[711,354]],ink,2);
    for(let i=0;i<84;i++){const f=(i+.5)*2000/84,val=analyser?bins[Math.min(bins.length-1,Math.round(f*4096/ac.sampleRate))]/255:amp*Math.exp(-((f-hz)**2)/400);boxFill(c,52+i*7.86,354-val*94,5,Math.max(.5,val*94),clay,0)}
    announce(result,(analyser?'麦克风频谱峰约 '+peak+' Hz':'合成音 '+hz+' Hz · 相对振幅 '+amp)+`。${note}`)})
};
demoBuilders.vision=lab=>{
  const {c,range,buttons,config,result,animate}=lab;let dx=0,dy=-60,live=false,points=null,goal=0;
  const names=['张掌','捏合'];function mock(){live=false;points=null}
  config('可以模拟指尖间距，或开摄像头按提示做张掌、捏合，观察归一化距离与判断。','以拇指和食指间距除以掌宽进行二分类，此处“张掌”表示两指分离，不判断其他手指。');
  range('模拟指尖横向距离',0,125,1,65,v=>{mock();dx=v-65});buttons(['切换目标','模拟捏合','模拟张掌'],i=>{if(!i)goal=1-goal;else{mock();dx=i===1?-61:35}});
  attachHandInput(lab,(k,x,y,lm)=>{if(k==='move'){points=lm;live=true}if(k==='lost'){points=null;live=false}});
  animate(()=>{board(c,'手势识别挑战','目标 · '+names[goal]);let ratio;const skeleton=[[0,1,2,3,4],[0,5,6,7,8],[0,9,10,11,12],[0,13,14,15,16],[0,17,18,19,20]];
    if(live&&points){const pix=points.map(p=>[(1-p.x)*W,p.y*H]);skeleton.forEach(s=>stroke(c,s.map(i=>pix[i]),sage,3));pix.forEach(p=>ellipse(c,...p,4,4,clay));const d=(a,b)=>Math.hypot(pix[a][0]-pix[b][0],(pix[a][1]-pix[b][1])*W/H*.75);ratio=d(4,8)/(d(5,17)||1)}
    else{const wrist=[370,328],thumb=[321,169],tip=[386+dx,169];[[thumb,[320,242]],[tip,[362,231]],[[437,113],[400,221]],[[471,154],[428,229]],[[490,191],[445,246]]].forEach(([e,m])=>{stroke(c,[wrist,m,e],sage,5);[m,e].forEach(p=>ellipse(c,...p,7,7,clay))});stroke(c,[thumb,tip],ochre,2,[4,4]);ratio=(65+dx)/90}
    const predicted=ratio<.4?1:0;announce(result,`${live?'摄像头':'模拟输入'} · 距离/掌宽 ${ratio.toFixed(2)} · ${names[predicted]} · ${predicted===goal?'匹配成功':'继续尝试'}。`)})
};
demoBuilders.particles=lab=>{
  const {c,buttons,range,animate,config,result}=lab;let x=380,y=210,r=95,spin=1,grab=false;config('移动中心，捏合或按住聚拢粒子，松手展开。调整旋转方向比较它们的轨迹。','粒子按极坐标排布，位置由中心、半径和相位计算。');range('粒子半径',30,145,1,r,v=>r=v);buttons(['反向旋转','聚合 / 展开'],i=>{if(i)grab=!grab;else spin*=-1});
  inputStage(lab,(k,px,py)=>{if(k==='move'){x=px;y=py}if(k==='grab')grab=true;if(k==='drop'||k==='lost')grab=false},{hand:true});
  let phase=0;animate((t,dt)=>{phase+=dt*spin;board(c,'粒子的运动规则','移动 · 聚散 · 旋转');for(let i=0;i<210;i++){const a=i*2.4+phase,dist=(grab?.22:1)*r*Math.sqrt(i/210);ellipse(c,x+Math.cos(a)*dist,y+Math.sin(a)*dist*.8,2.5,2.5,i%2?sage:clay)}announce(result,`${grab?'聚合':'展开'} · ${spin>0?'顺时针':'逆时针'} · 半径参数 ${r}`)})
};
demoBuilders.ocean=lab=>{
  const {c,range,buttons,config,animate,result}=lab;let waves=[],time=0,strength=.8,last=-1;
  function add(x,y){waves.push({x,y,t:time});waves=waves.slice(-16);last=time}
  config('点击水面造浪，横向拖动或移动手掌留下连续水纹。调整波幅，比较波峰扩散与衰减。','用多个衰减圆波近似水面的视觉反馈，未计算真实海洋流场。');
  range('波幅',.2,1,.1,strength,v=>strength=v);buttons(['中央造浪','清空水面'],i=>i?waves=[]:add(W/2,H/2));
  inputStage(lab,(k,x,y)=>{if(k==='grab'||k==='move'&&time-last>.18)add(x,y)},{hand:true});
  animate((t,dt)=>{time+=dt;const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#a5d6cd');g.addColorStop(1,'#326e78');c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let j=0;j<21;j++){const pts=[];for(let x=0;x<=W;x+=12){const y=j*20,disturb=waves.reduce((v,w)=>{const d=Math.hypot(x-w.x,y-w.y),age=time-w.t;return v+8*strength*Math.cos(d*.084-age*7)*Math.exp(-Math.abs(d-age*78)/40-age*.55)},0);pts.push([x,y+Math.sin(x*.018+t+j)*2.4+disturb])}stroke(c,pts,'#d7eecc80',1.4)}
    waves=waves.filter(w=>time-w.t<2.8);waves.forEach(w=>{const age=time-w.t;ellipse(c,w.x,w.y,1+75*age,1+40*age,null,`rgba(236,250,223,${Math.max(0,.7-age*.25)})`)});announce(result,`当前波源 ${waves.length} · 波幅 ${strength.toFixed(1)}。`)})
};
demoBuilders.catTap=lab=>{
  const {c,buttons,config,result,animate}=lab;let count=0,last=-10,pulse=0,sound=false,interval=0;const audio=instrument(lab);
  function tap(){const now=performance.now()/1000;interval=last<0?0:now-last;last=now;count++;pulse=1;if(sound)audio.play([262,330,392,523][count%4],{type:'triangle'})}
  config('点击猫咪或按「敲一下」接节拍；开启声音后，每次点击会对应一个短音。','课堂原创点按音画玩法；节拍估计取最近两次点击的时间差。');
  buttons(['敲一下','开启 / 关闭声音','清零'],i=>{if(!i)tap();else if(i===1){sound=!sound;if(sound)audio.start()}else{count=0;last=-10;interval=0;pulse=0}});inputStage(lab,(k)=>{if(k==='grab')tap()});
  animate((t,dt)=>{pulse=Math.max(0,pulse-dt*3);board(c,'猫咪节拍台','一拍一次 · 听觉与视觉同步');pixelFace(c,380,227-pulse*35,1.2+pulse*.18,count%3,'#dfb172');for(let i=0;i<8;i++){const h=8+pulse*(40+(i%3)*25);boxFill(c,98+i*13,299-h,8,h,sage);boxFill(c,564+i*13,299-h,8,h,sage)}announce(result,`点按 ${count} 次 · ${interval>.15&&interval<3?Math.round(60/interval)+' BPM':'继续按出节拍'} · 声音${sound?'已开启':'已关闭'}`)})
};
demoBuilders.flower=lab=>{
  const {c,range,buttons,config,animate,result}=lab;let amount=.4,species=0;const flowers=['山茶','睡莲','雏菊'];
  config('拖动开放度，或开启摄像头改变两指间距。换一朵花，观察同一动作如何控制不同花瓣。','程序以重复花瓣和连续形变表现花开，速度与真实开花过程不同。');
  const slider=range('开放度 / %',0,100,1,40,v=>amount=v/100);function set(v){slider.value=Math.round(v*100);slider.dispatchEvent(new Event('input'))}
  buttons(['换花','花苞','盛开'],i=>{if(!i)species=(species+1)%3;else set(i===2?1:0)});attachHandInput(lab,(k,x,y,p)=>{if(k==='move')set(bounded(Math.hypot(p[4].x-p[8].x,p[4].y-p[8].y)/(Math.hypot(p[5].x-p[17].x,p[5].y-p[17].y)||1),0,1))});
  animate((t)=>{board(c,'指尖花园',flowers[species]);stroke(c,[[380,362],[375,260],[380,190]],sage,6);ellipse(c,353,299,28,10,'#759c6e');for(let ring=0;ring<2;ring++){const n=[9,13,18][species];for(let i=0;i<n;i++){c.save();c.translate(380,182);c.rotate(i*TAU/n+ring*.3+Math.sin(t*.6)*.025);const r=(12+amount*42)*(1-ring*.36);ellipse(c,0,-r,r*.42,r,[['#be6b74','#eb9aa1'],['#ba8baf','#edd3e2'],['#e3cd89','#fff3ca']][species][ring]);c.restore()}}orb(c,380,182,9+amount*9,'#cea657');announce(result,`${flowers[species]} · 开放度 ${Math.round(amount*100)}%`)})
};
demoBuilders.filter=lab=>{
  const {c,range,options,config,clear,result}=lab;let tilt=0,smile=30,mask=0;
  function draw(){clear();board(c,'面部锚点滤镜','预设人脸 · 可调姿态');c.save();c.translate(380,220);c.rotate(rad(tilt));ellipse(c,0,0,92,105,'#e2b58f');ellipse(c,-33,-17,7,7,ink);ellipse(c,33,-17,7,7,ink);stroke(c,[[-29,43],[0,44+smile*.23],[29,43]],clay,4);
    if(!mask){for(const x of [-36,36])ellipse(c,x,-17,32,22,'#475c62e6',ink);stroke(c,[[-8,-20],[8,-20]],ink,5)}
    else{pathFill(c,[[-74,-65],[-70,-128],[-22,-91]],'#ab825e');pathFill(c,[[74,-65],[70,-128],[22,-91]],'#ab825e');for(const d of [-1,1])for(let i=0;i<3;i++)stroke(c,[[d*50,i*9+12],[d*117,2+i*14]],ink,2)}
    c.restore();result.textContent=`头部倾角 ${tilt}° · 嘴部幅度 ${smile}% · ${mask?'猫耳胡须':'追踪眼镜'}。`}
  config('改变头部倾角和嘴部幅度，再切换滤镜，观察眼镜怎样跟随两眼连线旋转。','预设人脸控制点，用于验证滤镜贴合规则。');options('滤镜',['眼镜','猫耳'],i=>{mask=i;draw()});range('头部倾角 / °',-40,40,1,tilt,v=>{tilt=v;draw()});range('嘴部幅度 / %',0,100,1,smile,v=>{smile=v;draw()});draw();
};
const noteNames=['Do','Re','Mi','Fa','Sol','La','Si','Do↑'],freqs=[261.63,293.66,329.63,349.23,392,440,493.88,523.25];
demoBuilders.piano=lab=>{
  const {c,config,buttons,on,result,animate}=lab,audio=instrument(lab);let key=-1,last='',time=0,active=false,armed=true;
  function play(i){if(i<0||i>7)return;key=i;time=.4;last=noteNames[i]+' · '+freqs[i]+' Hz';if(active)audio.play(freqs[i],{type:'triangle',length:.45})}
  config('点琴键、按数字 1—8，或开摄像头把指尖从上向下越过琴键线，抬起后可再次弹奏。','八个白键对应 C 大调音阶，使用本地振荡器发声。');buttons(['开启声音','清空音符'],i=>{if(!i){audio.start();active=true}else{last='';key=-1}});
  on(document,'keydown',e=>{if(/^[1-8]$/.test(e.key)&&!e.repeat)play(+e.key-1)});
  lab.on(lab.canvas,'pointerdown',e=>{const [x,y]=lab.point(e);if(y>151&&y<322)play(Math.floor((x-61)/80))});
  attachHandInput(lab,(k,x,y)=>{if(k==='lost'){armed=true;return}if(k==='move'){if(y<135)armed=true;if(armed&&y>160){play(Math.floor((x-61)/80));armed=false}}});
  animate((t,dt)=>{time-=dt;board(c,'空气钢琴','数字键 1—8');stroke(c,[[50,145],[715,145]],sage,2,[6,5]);for(let i=0;i<8;i++){const x=61+i*80;boxFill(c,x,156,76,166,key===i&&time>0?'#acbc97':'#fffdf3',5);labelAt(c,noteNames[i],x+37,297,20,ink,'center')}announce(result,(last||'等待弹奏')+' · '+(active?'声音已开启':'静音，可先点开启声音'))})
};
demoBuilders.snake=lab=>{
  const {c,buttons,on,config,animate,result}=lab;const cols=21,rows=11,cell=27,origin=[96,66];let snake,dir,turn,meal,run,dead,elapsed,score;
  function reset(){snake=[[6,5],[5,5],[4,5]];dir=0;turn=0;meal=[9,5];run=false;dead=false;elapsed=0;score=0}reset();
  function steer(delta){if(!dead){turn=delta;run=true}}
  function next(){dir=(dir+turn+4)%4;turn=0;const d=[[1,0],[0,1],[-1,0],[0,-1]][dir],head=[snake[0][0]+d[0],snake[0][1]+d[1]],eat=head[0]===meal[0]&&head[1]===meal[1];if(head[0]<0||head[0]>=cols||head[1]<0||head[1]>=rows||(eat?snake:snake.slice(0,-1)).some(p=>p[0]===head[0]&&p[1]===head[1])){dead=true;run=false;return}snake.unshift(head);if(!eat)snake.pop();else{score++;const free=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(!snake.some(p=>p[0]===i&&p[1]===j))free.push([i,j]);if(!free.length){dead=true;run=false;return}meal=free[Math.floor(Math.random()*free.length)]}}
  config('开始后用左右键或按钮让蛇相对当前方向转弯。镜头模式用手向左右倾移代替身体倾斜，回到中线再转第二次。','网格离散运动，食物、边界和自身碰撞按格子判定。');buttons(['开始 / 暂停','左转','右转','重新开始'],i=>{if(!i&&!dead)run=!run;if(i===1)steer(-1);if(i===2)steer(1);if(i===3)reset()});on(document,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)steer(e.key==='ArrowLeft'?-1:1)}});
  let centered=true;attachHandInput(lab,(k,x)=>{if(k==='move'){if(Math.abs(x-W/2)<80)centered=true;else if(centered&&Math.abs(x-W/2)>158){steer(x<W/2?-1:1);centered=false}}});
  animate((t,dt)=>{if(run){elapsed+=dt;if(elapsed>.24){elapsed=0;next()}}board(c,'体感转向贪吃蛇','向左 / 向右转 90°');boxFill(c,...origin,cols*cell,rows*cell,'#e0e5d0',2);snake.forEach(([x,y],i)=>boxFill(c,origin[0]+x*cell+1,origin[1]+y*cell+1,cell-2,cell-2,i?'#829b6e':ink,5));ellipse(c,origin[0]+(meal[0]+.5)*cell,origin[1]+(meal[1]+.5)*cell,9,9,clay);announce(result,`得分 ${score} · ${dead?'本轮结束，可重新开始。':run?'行进中':'等待开始 / 已暂停'}`)})
};
demoBuilders.paint=lab=>{
  const {c,config,options,buttons,clear,result}=lab;let brush=0,col=0,lines=[],current=null,cursor=null;const colors=['#528c78','#b66683','#6a70af'];
  function draw(){clear();board(c,'隔空画板','捏合落笔 · 松开抬笔');boxFill(c,18,56,724,346,'#203a40',8);c.save();c.beginPath();c.rect(18,56,724,346);c.clip();for(const l of lines){if(l.brush===0){c.shadowBlur=10;c.shadowColor=l.color;stroke(c,l.pts,l.color,6);stroke(c,l.pts,'#f1eee2',1.7)}else{c.shadowBlur=0;l.pts.forEach(([x,y],i)=>{ellipse(c,x+Math.sin(i*5)*5,y+Math.cos(i*3)*5,2.8,2.8,l.color)})}}if(cursor)ellipse(c,...cursor,7,7,null,'#dfedb6');c.restore();result.textContent=`已画 ${lines.length} 笔 · ${brush?'粒子笔':'荧光笔'}`}
  config('按住鼠标或触屏画线，镜头前捏合落笔。切换画笔、撤回或清空继续画。','画布连接连续采样的坐标点，作品仅在本次实验窗口中保留。');
  options('画笔',['荧光笔','粒子笔'],i=>{brush=i;draw()});options('颜色',['青绿','玫红','靛紫'],i=>{col=i;draw()});buttons(['撤回一笔','清空画布'],i=>{if(i)lines=[];else lines.pop();current=null;draw()});
  inputStage(lab,(k,x,y)=>{if(k==='grab'){current={brush,color:colors[col],pts:[[x,y],[x+.1,y+.1]]};lines.push(current)}if(k==='move'){cursor=[x,y];if(current)current.pts.push([x,y])}if(k==='drop'||k==='lost')current=null;draw()},{hand:true});draw();
};
demoBuilders.pads=lab=>{
  const {c,config,buttons,animate,result,on}=lab,audio=instrument(lab);let lit=-1,life=0,count=0,sound=false,lastZone=-1;
  const names=['低鼓','木鱼','铜铃','短哨'];function trigger(i){lit=i;life=.5;count++;if(sound)audio.play([82,330,660,880][i],{type:['sine','triangle','triangle','sine'][i],length:i===2?.5:.16})}
  config('点音垫或按 1—4 触发声音。摄像头模式将指尖移入四个动作区，退出后可再触发。','四种合成音色与独立动作区，一次进入只触发一次。');
  buttons(['开启声音',...names],i=>{if(!i){audio.start();sound=true}else trigger(i-1)});on(document,'keydown',e=>{if(/^[1-4]$/.test(e.key)&&!e.repeat)trigger(+e.key-1)});
  function area(x,y){return x>=95&&x<=665&&y>=113&&y<=282?Math.floor((x-95)/144):-1}
  lab.on(lab.canvas,'pointerdown',e=>{const i=area(...lab.point(e));if(i>=0)trigger(i)});attachHandInput(lab,(k,x,y)=>{if(k==='lost')lastZone=-1;if(k==='move'){const i=area(x,y);if(i>=0&&i!==lastZone)trigger(i);lastZone=i}});
  animate((t,dt)=>{life-=dt;board(c,'人体音效控制台','四个动作区');names.forEach((n,i)=>{const x=95+144*i;boxFill(c,x,113,134,169,i===lit&&life>0?'#eabc74':['#b5c4a3','#c9b99b','#a7c0bc','#c4afbc'][i]);labelAt(c,String(i+1),x+66,172,35,ink,'center');labelAt(c,n,x+66,233,24,ink,'center')});announce(result,`触发 ${count} 次 · ${lit<0?'等待输入':names[lit]} · 声音${sound?'已开启':'已关闭'}`)})
};
demoBuilders.objects=({c,config,range,options,buttons,clear,result})=>{
  const names=['水杯','苹果','书本'],facts=['把手形成的空隙也是轮廓特征。','果体与叶片在俯视和侧视时外形不同。','透视变化可能让矩形投影变成梯形。'];let item=0,angle=0,cover=0;
  function silhouette(i,turn=0,mask=0){const cv=document.createElement('canvas');cv.width=cv.height=72;const g=cv.getContext('2d');g.translate(36,36);g.rotate(rad(turn));g.fillStyle='#497063';if(i===0){g.fillRect(-18,-17,29,35);g.lineWidth=5;g.strokeStyle='#497063';g.strokeRect(11,-10,11,17)}else if(i===1){ellipse(g,-7,2,14,19,'#497063');ellipse(g,7,2,14,19,'#497063');ellipse(g,6,-19,6,3,'#497063')}else g.fillRect(-22,-13,44,26);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,72*mask/100,72);return cv}
  const models=names.map((_,i)=>silhouette(i).getContext('2d').getImageData(0,0,72,72).data);
  function draw(){clear();board(c,'轮廓识别挑战','本地模板比对');const cv=silhouette(item,angle,cover),data=cv.getContext('2d').getImageData(0,0,72,72).data;const scores=models.map(m=>{let hit=0,all=0;for(let j=3;j<m.length;j+=4){const p=data[j]>127,q=m[j]>127;if(p||q)all++;if(p&&q)hit++}return hit/all});const best=scores.indexOf(Math.max(...scores));boxFill(c,89,86,215,215,'#f6f3e6');c.drawImage(cv,89,86,215,215);scores.forEach((v,i)=>{labelAt(c,names[i],353,121+i*62,18,ink);boxFill(c,425,104+i*62,205*v,18,i===best?sage:'#b4bba4',2);labelAt(c,Math.round(v*100)+'%',654,120+i*62,16,ink)});result.textContent=`判为${names[best]} · 与模板重叠 ${Math.round(scores[best]*100)}%。${facts[best]} 真值：${names[item]}。`}
  config('选一个物品，改变角度或遮挡比例，比较三种模板的得分，尝试让程序认错。','对三种预设轮廓计算交并比；这是模板分类模拟，可以观察输入变化导致的误判。');options('物品',names,i=>{item=i;draw()});range('旋转 / °',-90,90,1,angle,v=>{angle=v;draw()});range('左侧遮挡 / %',0,80,1,cover,v=>{cover=v;draw()});draw();
};
demoBuilders.dj=lab=>{
  const {c,range,buttons,config,result,animate}=lab,audio=instrument(lab);let tempo=105,volume=.35,filter=1100,playing=false,beat=0,elapsed=0;
  config('启动四拍循环，调速度、音量和低通滤波器。也可用手或指针水平调速度、垂直调音量，捏合切换滤波。','单手二维控制代替双手，音符在本地合成；速度以每分钟拍数表示。');
  const speed=range('节拍 / BPM',60,180,1,tempo,v=>tempo=v),gain=range('音量 / %',0,100,1,35,v=>volume=v/100),cut=range('低通截止频率 / Hz',300,3600,50,filter,v=>filter=v);
  function set(el,v){el.value=v;el.dispatchEvent(new Event('input'))}
  buttons(['播放 / 暂停'],()=>{audio.start();playing=!playing;if(playing)elapsed=60/tempo});
  inputStage(lab,(k,x,y)=>{if(k==='move'){set(speed,Math.round(60+120*bounded(x/W,0,1)));set(gain,Math.round(100*(1-bounded(y/H,0,1))))}if(k==='grab')set(cut,filter<1500?3200:650)},{hand:true});
  animate((t,dt)=>{if(playing){elapsed+=dt;if(elapsed>=60/tempo){elapsed-=60/tempo;beat=(beat+1)%4;audio.play([196,247,294,330][beat],{volume:volume*.17,type:'sawtooth',cutoff:filter,length:.21})}}
    board(c,'空中混音台','速度 × 音量');const cx=270,cy=220;for(let j=0;j<8;j++)ellipse(c,cx,cy,95-j*7,95-j*7,j===0?'#53655d':null,'#87968b');ellipse(c,cx,cy,24,24,'#d2ad72');const a=playing?t*tempo/40:0;stroke(c,[[cx+30*Math.cos(a),cy+30*Math.sin(a)],[cx+81*Math.cos(a),cy+81*Math.sin(a)]],'#ded7b0',3);for(let i=0;i<4;i++)boxFill(c,444+i*47,197,34,56,i===beat&&playing?ochre:'#bcc5b2',5);announce(result,`${playing?'播放中':'已暂停'} · ${tempo} BPM · 音量 ${Math.round(volume*100)}% · 截止 ${filter} Hz`)})
};
