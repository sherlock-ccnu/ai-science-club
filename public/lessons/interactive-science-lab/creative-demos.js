let audioEnabled=false,labAudio;
function tone(hz){
  if(!audioEnabled)return;
  try{labAudio??=new AudioContext();labAudio.resume().catch(()=>{});const a=labAudio.createOscillator(),gain=labAudio.createGain(),t=labAudio.currentTime;
    a.frequency.value=hz;gain.gain.setValueAtTime(.04,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.15);a.connect(gain).connect(labAudio.destination);a.start(t);a.stop(t+.16)}catch{/* Visual feedback remains available. */}
}
function soundButton(buttons){buttons([audioEnabled?'声音：开':'声音：关'],(i,b)=>{audioEnabled=!audioEnabled;b.textContent=audioEnabled?'声音：开':'声音：关';tone(440)})}
function pixelFace(c,x,y,s,kind,ink){
  c.save();c.translate(x,y);c.scale(s,s);const tile=(a,b,w,h,color)=>{c.fillStyle=color;c.fillRect(a,b,w,h)};
  tile(-58,-42,116,80,ink);tile(-48,-53,96,101,ink);tile(-48,-68,22,24,ink);tile(26,-68,22,24,ink);
  tile(-46,-59,12,10,'#ff9da9');tile(32,-59,12,10,'#ff9da9');
  if(kind===1){tile(-33,-12,18,5,'#172637');tile(15,-12,18,5,'#172637')}else{tile(-32,-20,13,kind===2?20:14,'#172637');tile(19,-20,13,kind===2?20:14,'#172637');tile(-30,-18,4,4,'#f5ffff');tile(21,-18,4,4,'#f5ffff')}
  tile(-43,6,14,7,'#ef938e');tile(29,6,14,7,'#ef938e');tile(-7,8,14,kind===2?20:6,'#283044');if(kind===0){tile(-16,3,9,7,'#283044');tile(7,3,9,7,'#283044')}c.restore();
}
demoBuilders.meme=({c,on,options,buttons,config,result,clear})=>{
  const poses=['举手','捂脸','张掌'],faces=['收到！','没眼看','哇！'],bind=[0,1,2];let chosen=0,theme=0;
  function draw(){clear();c.fillStyle='#31536a';c.fillRect(92,52,576,310);c.fillStyle='#a1bfc2';c.fillRect(99,59,562,36);labelAt(c,'POSE MATCH  /  LOCAL',115,84,18,'#182e3a');c.fillStyle='#172739';c.fillRect(106,100,548,251);if(theme){const ink=['#b091fa','#7ae1d2','#ed9fce'][bind[chosen]];c.fillStyle=ink;c.fillRect(285,145,190,121);c.fillRect(373,123,12,30);orb(c,379,118,11,ink);c.fillStyle='#283347';c.fillRect(301,165,158,65);labelAt(c,['◕　◕','─　─','◎　◎'][bind[chosen]],380,208,30,ink,'center');stroke(c,[[345,245],[415,245]],'#40344b',5)}else{pixelFace(c,380,218,1.35,bind[chosen],['#f0b774','#88cabe','#f5da8a'][bind[chosen]])}labelAt(c,faces[bind[chosen]],380,325,26,'#eff8e9','center');result.textContent=poses[chosen]+' → '+faces[bind[chosen]]}
  function trigger(i){chosen=i;gest.selectedIndex=i;pic.selectedIndex=bind[i];tone(280+i*120);draw()}
  config('按 1、2、3 或点动作按钮，试试三种姿势。选择一个动作和目标梗图后再次触发它；也可以切换猫咪和机器人素材。','预设动作事件替代摄像头，像素表情由本机绘制。绑定在本次实验中生效。');
  const gest=options('要绑定的动作',poses,i=>{chosen=i;pic.selectedIndex=bind[i];draw()});const pic=options('绑定到哪张梗图',faces,i=>{bind[chosen]=i;draw()});options('素材套装',['像素猫咪','霓虹机器人'],i=>{theme=i;draw()});buttons(['1 举手','2 捂脸','3 张掌'],trigger);
  on(document,'keydown',e=>{if(/^[123]$/.test(e.key)&&!['INPUT','SELECT'].includes(e.target.tagName))trigger(+e.key-1)});soundButton(buttons);draw();
};
demoBuilders.particleLab=lab=>{
  const {c,canvas,on,buttons,config,result,point,animate,signal}=lab;
  let x=W/2,y=H/2,mode='旋转',hue=155,elapsed=0,hold=0,long=false;const dots=Array.from({length:280},(_,i)=>({a:i*2.4,r:22+Math.sqrt(i/280)*156,z:(i*71%101)/100,x:W/2,y:H/2,vx:0,vy:0}));
  function state(m){mode=m;elapsed=0;result.textContent='粒子状态 · '+m;if(m==='爆开'){tone(165);dots.forEach(d=>{d.vx=Math.cos(d.a)*420*(.4+d.z);d.vy=Math.sin(d.a)*420*(.4+d.z)})}}
  function change(){hue=(hue+85)%360;result.textContent='色相 '+hue+'° · '+mode}
  config('移动指针引导光点。短按聚合，按住半秒爆开，双击换色。镜头前捏合聚拢、张开爆开。','每个光点独立更新位置和速度，跟随同一个目标。');on(canvas,'pointermove',e=>{[x,y]=point(e)});on(canvas,'pointerdown',e=>{[x,y]=point(e);canvas.setPointerCapture(e.pointerId);long=false;clearTimeout(hold);hold=setTimeout(()=>{long=true;state('爆开')},500)});on(canvas,'pointerup',()=>{clearTimeout(hold);if(!long)state('聚合')});on(canvas,'pointercancel',()=>clearTimeout(hold));on(canvas,'dblclick',change);signal.addEventListener('abort',()=>clearTimeout(hold));buttons(['聚合','爆开','换色','旋转'],i=>i===2?change():state(['聚合','爆开','','旋转'][i]));soundButton(buttons);state('旋转');
  attachHandInput(lab,(kind,px,py)=>{if(kind==='move'){x=px;y=py}if(kind==='grab')state('聚合');if(kind==='drop')state('爆开');if(kind==='lost')state('旋转')});
  animate((t,dt)=>{elapsed+=dt;if(mode==='爆开'&&elapsed>1.65)state('旋转');dots.forEach(d=>{const radius=d.r*(mode==='聚合'?.19:1),a=d.a+t*(.16+d.z*.25),tx=x+Math.cos(a)*radius,ty=y+Math.sin(a)*radius*(.48+d.z*.25);
    if(mode==='爆开'){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=Math.exp(-dt*1.2);d.vy*=Math.exp(-dt*1.2)}else{d.x+=(tx-d.x)*(1-Math.exp(-5*dt));d.y+=(ty-d.y)*(1-Math.exp(-5*dt))}ellipse(c,d.x,d.y,1.2+d.z*1.8,1.2+d.z*1.8,`hsl(${hue+d.z*95} 92% ${55+d.z*26}%)`)});});
};
demoBuilders.pose=({c,options,range,buttons,config,result,animate})=>{
  const poses=[['双手上举',-65,-105,-115,-75],['向右指',-30,0,120,80],['双臂平展',0,0,180,180]];let target=0,attempt=0,error=25,blend=[...poses[0].slice(1)],lastRead='';
  function arm(cx,angles,ink){ellipse(c,cx,115,25,25,null,ink);stroke(c,[[cx,141],[cx,253]],ink,5);stroke(c,[[cx-44,151],[cx+44,151]],ink,5);stroke(c,[[cx-54,330],[cx,253],[cx+54,330]],ink,5);
    [1,-1].forEach((side,j)=>{const sx=cx+side*44,sy=151,a=rad(angles[j*2]),b=rad(angles[j*2+1]),ex=sx+48*Math.cos(a),ey=sy+48*Math.sin(a),wx=ex+52*Math.cos(b),wy=ey+52*Math.sin(b);stroke(c,[[sx,sy],[ex,ey],[wx,wy]],ink,5);[[sx,sy],[ex,ey],[wx,wy]].forEach(([x,y])=>orb(c,x,y,6,ink))})}
  config('选择参考动作与模拟动作，再调右前臂偏差。观察哪怕同为“举手”，改变方向也会扣分。','只比较左右上臂和前臂的四个方向角，取最短角差。平均误差 0° 得 100 分，180° 得 0 分；不代表真实人体识别准确率。');
  const sel=options('目标骨架',poses.map(a=>a[0]),i=>target=i);options('模拟体验者',poses.map(a=>a[0]),i=>attempt=i);range('右前臂偏差 / °',-90,90,1,error,v=>error=v);buttons(['下一个参考动作'],()=>{target=(target+1)%3;sel.selectedIndex=target});
  animate((t,dt)=>{const ref=poses[target].slice(1),actual=poses[attempt].slice(1);actual[1]+=error;blend=blend.map((v,i)=>v+(((actual[i]-v+540)%360)-180)*(1-Math.exp(-11*dt)));
    arm(195,ref,'#67dfe4');arm(560,blend,'#e9a3d9');labelAt(c,'目标骨架',195,386,22,'#86ebf2','center');labelAt(c,'模拟体验者',560,386,22,'#f1b8e1','center');const diffs=blend.map((a,i)=>Math.abs(((a-ref[i]+540)%360)-180)),mean=diffs.reduce((a,b)=>a+b,0)/4;
    const msg=`相似度 ${Math.round(100*(1-mean/180))} / 100 · 平均角差 ${mean.toFixed(1)}°。得分 = 100 × (1 − 平均角差 / 180°)。`;if(msg!==lastRead){result.textContent=msg;lastRead=msg}});
};
demoBuilders.fish=lab=>{
  const {c,canvas,on,buttons,config,result,point,animate}=lab;
  let tx=420,ty=200,waves=[],clock=0;const fish=Array.from({length:35},(_,i)=>({x:50+i*67%650,y:60+i*51%305,dx:35,dy:0,k:i}));
  function wave(){waves.push({x:tx,y:ty,t:clock});tone(530);result.textContent='水波已触发 · 鱼群正游向目标'}
  config('移动鼠标或拖动手指吸引鱼群，点一下水面激起水波。也可用摄像头跟随指尖，捏合造浪。','每条鱼以不同速度向目标附近游动，波纹随时间衰减，未模拟真实流体。');on(canvas,'pointermove',e=>{[tx,ty]=point(e)});on(canvas,'pointerdown',e=>{[tx,ty]=point(e);wave()});buttons(['游向左侧','游向右侧','制造水波'],i=>{if(i<2){tx=i?600:160;ty=210}wave()});soundButton(buttons);result.textContent='移动指针，引导鱼群';
  attachHandInput(lab,(kind,x,y)=>{if(kind==='move'){tx=x;ty=y}if(kind==='grab')wave()});
  animate((t,dt)=>{clock=t;for(let i=0;i<10;i++){const px=i*92;c.fillStyle=i%2?'#19434a':'#143a47';c.beginPath();c.moveTo(px,H);c.quadraticCurveTo(px+37,345,px+8*Math.sin(t+i),325+i%4*12);c.quadraticCurveTo(px+6,382,px+18,H);c.fill()}
    waves=waves.filter(w=>t-w.t<1.8);waves.forEach(w=>{const age=t-w.t;ellipse(c,w.x,w.y,1+age*90,1+age*64,null,`rgba(134,233,254,${1-age/1.8})`)});
    fish.forEach(f=>{const a=f.k*2.4+t*.5,dx=tx+Math.cos(a)*(35+f.k*2)-f.x,dy=ty+Math.sin(a)*(25+f.k)-f.y;f.dx+=(dx-f.dx)*dt*1.5;f.dy+=(dy-f.dy)*dt*1.5;f.x+=f.dx*dt;f.y+=f.dy*dt;c.save();c.translate(f.x,f.y);c.rotate(Math.atan2(f.dy,f.dx));const col=f.k%4?'#75d8cf':'#f4ba68';ellipse(c,0,0,10,4.3,col);c.fillStyle=col;c.beginPath();c.moveTo(-8,0);c.lineTo(-17,-6);c.lineTo(-17,5);c.closePath();c.fill();ellipse(c,5,-1,1.2,1.2,'#152434');c.restore()});});
};
demoBuilders.pet=lab=>{
  const {c,canvas,on,buttons,config,result,point,animate}=lab;
  let hunger=55,care=0,rest=false,joy=0,px=380,tx=380,pulse=0,last='';
  function interact(feed){if(rest)return;joy=3;if(feed){hunger=Math.max(0,hunger-22);care++;pulse=1;tone(440+care*16)}}
  config('点击或在镜头前捏合喂食，移动指针或手指逗它，喂三次观察成长，再让它休息和醒来。','饥饿值随模拟时间缓慢上升，成长由照料次数触发；状态机是预设规则。');buttons(['喂食','逗逗它','休息 / 唤醒'],i=>{if(i===2)rest=!rest;else interact(i===0)});soundButton(buttons);on(canvas,'pointermove',e=>{tx=Math.max(95,Math.min(665,point(e)[0]));interact(false)});on(canvas,'click',()=>interact(true));
  attachHandInput(lab,(kind,x)=>{if(kind==='move'){tx=Math.max(95,Math.min(665,x));interact(false)}if(kind==='grab')interact(true)});
  animate((t,dt)=>{hunger=Math.min(100,hunger+dt*(rest?.15:.65));joy=Math.max(0,joy-dt);pulse=Math.max(0,pulse-dt*1.2);if(!rest)px+=(tx-px)*(1-Math.exp(-2*dt));const level=Math.min(4,1+Math.floor(care/3)),state=rest?'休息':hunger>70?'饥饿':joy?'开心':'好奇';
    ellipse(c,px,315,90,11,'#173744');const y=228+Math.sin(t*(rest?1.2:3))*(rest?2:7)-Math.sin(pulse*Math.PI)*17;
    pixelFace(c,px,y,.82+level*.16+(pulse*.1),rest?1:state==='饥饿'?2:0,level>1?'#a4dda6':'#7ccee3');labelAt(c,rest?'z z Z':pulse?'♥':'',px+68,y-60,27,'#ffb9cc');labelAt(c,'成长 Lv.'+level,28,42,23,'#d1f09c');const msg=`${state} · 饥饿 ${Math.round(hunger)}/100 · 照料 ${care} 次 · 成长 Lv.${level}`;if(msg!==last){result.textContent=msg;last=msg}});
};
