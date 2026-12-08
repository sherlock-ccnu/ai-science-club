const ink='#30483d',mutedInk='#697564',sage='#567f5a',clay='#ae6345',ochre='#a77d38';
function boxFill(c,x,y,w,h,color,r=8){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function board(c,title,sub=''){
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#faf6e9');g.addColorStop(1,'#e5ebdc');c.fillStyle=g;c.fillRect(0,0,W,H);
  labelAt(c,title,24,39,23,ink);if(sub)labelAt(c,sub,W-22,38,15,mutedInk,'right');
}
function pathFill(c,pts,fill){c.fillStyle=fill;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function bounded(v,lo,hi){return Math.max(lo,Math.min(hi,v))}
function inputStage(lab,handle,{hand=false}={}){
  const {canvas,on,point}=lab;
  on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);handle('move',...point(e));handle('grab',...point(e))});
  on(canvas,'pointermove',e=>handle('move',...point(e)));
  on(canvas,'pointerup',e=>handle('drop',...point(e)));
  on(canvas,'pointercancel',()=>handle('lost'));
  if(hand)attachHandInput(lab,handle);
}
function announce(result,text){if(result.textContent!==text)result.textContent=text}
demoBuilders.throw=lab=>{
  const {c,range,buttons,config,result,animate}=lab;let angle=30,speed=12,flight=null,history=[];
  const g=9.81,s=20,bx=56,ground=352,colors=['#a55a33','#437678','#766291'];
  function calc(a,v){const vx=v*Math.cos(rad(a)),vy=v*Math.sin(rad(a)),total=2*vy/g;return {a,v,vx,vy,total,d:vx*total,t:0}}
  function pos(p,t){return [bx+s*p.vx*t,ground-s*(p.vy*t-.5*g*t*t)]}
  function info(){const last=history.at(-1);announce(result,flight?`投球中 · ${flight.a}°，${flight.v} m/s`:last?history.map((p,i)=>`${i+1}　${p.a}° · ${p.v} m/s · 射程 ${p.d.toFixed(2)} m · 滞空 ${p.total.toFixed(2)} s`).join('\n'):'试投 30°、45°、60°，保持同一速度，比较三次落点。')}
  function launch(){flight=calc(angle,speed);info()}
  config('调节角度和初速度，点击「投球」。镜头前捏合后上下移动调整角度，松手投球。场上保留最近三次已完成的轨迹。再比较互余角的落点和滞空时间。','起落等高，无风、忽略空气阻力，g=9.81 m/s²。射程 R=v²sin(2θ)/g。');
  const angleSlider=range('投球角度 / °',5,85,1,angle,v=>angle=v);range('初速度 / m/s',6,18,1,speed,v=>speed=v);
  let aiming=false;
  attachHandInput(lab,(kind,x,y)=>{if(kind==='grab')aiming=true;if(kind==='move'&&aiming){angleSlider.value=Math.round(bounded(85-y/H*80,5,85));angleSlider.dispatchEvent(new Event('input'))}if(kind==='drop'&&aiming){aiming=false;launch()}if(kind==='lost')aiming=false});
  buttons(['投球','清除轨迹'],i=>{if(!i)launch();else{history=[];flight=null;info()}});info();
  function trace(p,end,color){const pts=[];for(let i=0;i<=65;i++)pts.push(pos(p,end*i/65));stroke(c,pts,color,3)}
  animate((t,dt)=>{
    board(c,'投球场','起点与落点等高 · 水平距离 / m');
    for(let m=0;m<=32;m+=2){const x=bx+m*s;stroke(c,[[x,72],[x,ground]],'#d9decf',1);if(m%4===0)labelAt(c,String(m),x,384,16,mutedInk,'center')}
    for(let m=0;m<=14;m+=2)stroke(c,[[bx,ground-m*s],[710,ground-m*s]],'#dadfd0',1);
    stroke(c,[[32,ground],[725,ground]],'#68805e',3);history.forEach((p,i)=>{trace(p,p.total,colors[i]);const [x]=pos(p,p.total);ellipse(c,x,ground,5,5,colors[i]);labelAt(c,p.a+'°',x,ground-9-i*17,16,colors[i],'center')});
    stroke(c,[[bx,ground],[bx+54*Math.cos(rad(angle)),ground-54*Math.sin(rad(angle))]],ink,4);
    if(flight){flight.t=Math.min(flight.total,flight.t+dt*1.45);trace(flight,flight.t,clay);const [x,y]=pos(flight,flight.t);orb(c,x,y-4,8,'#d89254');if(flight.t>=flight.total){history.push(flight);history=history.slice(-3);flight=null;info()}}
    else orb(c,bx,ground-7,8,'#bc7546');
  });
};
demoBuilders.sodium=lab=>{
  const {c,config,result,buttons,animate}=lab;
  const items=[{n:'钠 Na',x:95,col:'#9ba9ab'},{n:'铜 Cu',x:235,col:'#c77a50'},{n:'酚酞',x:375,col:'#c9b8c0'}];
  let held=-1,mx=0,my=0,hasNa=false,hasCu=false,indicator=false,age=0,feedback='';
  function status(){announce(result,feedback)}
  function reset(){held=-1;hasNa=false;hasCu=false;indicator=false;age=0;feedback='先预测：钠和铜分别接触水，会看到相同的现象吗？';status()}
  function add(i){if(i===0){if(hasNa){feedback='本轮已经观察过钠，可加入指示剂或重置。'}else{hasNa=true;age=0;feedback='钠浮在水面、移动、逐渐熔成小球，出现气泡。模型中气体是 H₂。'}}
    if(i===1){hasCu=true;feedback='铜沉入杯底；常温水中没有看到与钠相似的反应。'}
    if(i===2){indicator=true;feedback=hasNa?'酚酞呈粉红色，支持溶液呈碱性。模型生成 NaOH。':'加入酚酞后水仍无色。现在可以与加入钠后的结果比较。'}
    if(i===0&&indicator&&hasNa)feedback+=' 杯中已有酚酞，溶液转为粉红色。';status()}
  function input(kind,x,y){if(kind==='lost'){held=-1;return}mx=x;my=y;
    if(kind==='grab'){held=items.findIndex(o=>Math.abs(o.x-x)<57&&y>107&&y<255);if(held>=0){feedback='已拿起'+items[held].n+' · 移至右侧水杯松开';status()}}
    if(kind==='drop'&&held>=0){const i=held;held=-1;if(x>=473&&x<=714&&y>=85&&y<=319)add(i);else{feedback='样品已放回，请在水杯范围内松开。';status()}}}
  config('开启摄像头，将食指光标移到样品上，捏合、移到水杯、张开放下。也可直接拖拽或点按对应按钮。','仅展示虚拟样品。常温水与足量水的定性模型；屏幕颜色和反应速度均为示意。2Na + 2H₂O → 2NaOH + H₂↑。');
  buttons(['钠入水','铜入水','加入酚酞','重置实验'],i=>i===3?reset():add(i));inputStage(lab,input,{hand:true});reset();
  function sample(i,x,y){if(i<2){pathFill(c,[[x-19,y],[x-6,y-17],[x+19,y-13],[x+23,y+8],[x-9,y+16]],items[i].col);stroke(c,[[x-6,y-17],[x-1,y+2],[x+20,y+6]],'#edf2ed',2)}else{boxFill(c,x-13,y-18,26,36,'#9c8095',5);boxFill(c,x-8,y-28,16,12,'#64556c',3)}}
  animate((t,dt)=>{if(hasNa)age+=dt;board(c,'虚拟性质验证台','捏合拿起 · 张开放下');
    boxFill(c,20,276,720,51,'#bf9f78',3);boxFill(c,20,314,720,12,'#9e805c',2);
    items.forEach((o,i)=>{ellipse(c,o.x,228,56,13,'#dfd6c2','#bbaa8c');if(i!==held)sample(i,o.x,188);labelAt(c,o.n,o.x,260,20,ink,'center')});
    const x=485,y=113,w=205,h=181;boxFill(c,x,y,w,h,'#e1edeb',9);c.fillStyle=hasNa&&indicator?'#ef95bf':'#aed9dd';c.fillRect(x+6,180,w-12,105);ellipse(c,x+w/2,180,w/2-6,8,hasNa&&indicator?'#f5b1d1':'#bedfe1');stroke(c,[[x,y],[x+2,y+h],[x+w-2,y+h],[x+w,y]],'#618588',4);
    for(let j=0;j<4;j++)stroke(c,[[x+w-23,149+j*30],[x+w-6,149+j*30]],'#749397');
    if(hasCu)sample(1,570,269);if(hasNa&&age<9){const nx=585+Math.sin(age*2.3)*64;ellipse(c,nx,174,Math.max(3,13-age),Math.max(2,9-age*.6),'#839390');for(let j=0;j<10;j++){const f=(t*1.2+j*.27)%1;ellipse(c,nx+Math.sin(j*2+t)*18,173-f*48,2+f*3,2+f*3,null,'#6ca5a7')}}
    labelAt(c,'常温水'+(indicator?' + 酚酞':''),587,322,17,'#3d3f30','center');if(held>=0)sample(held,mx,my);
    labelAt(c,hasNa?'2Na + 2H₂O → 2NaOH + H₂↑':'比较钠与铜，再用指示剂检验溶液。',380,382,24,ink,'center');
  });
};
demoBuilders.journey=lab=>{
  const {c,canvas,buttons,config,result,animate,on}=lab;
  const forms=['游动细胞','浮游幼体','小型游鱼','礁区游鱼'];
  let x,y,tx,ty,food,energy,hits,immune,paused,won,clock,lastStage;
  const keys=new Set();const tier=()=>Math.min(3,Math.floor(energy/4));const size=()=>13+4*tier();
  function reset(){x=108;y=213;tx=x;ty=y;energy=0;hits=0;immune=1;paused=false;won=false;clock=0;lastStage=0;food=Array.from({length:22},(_,i)=>({x:170+(i*97)%540,y:92+(i*71)%270,r:5+(i*3)%18,alive:true}));keys.clear()}
  config('移动指针、手指或方向键游动，吃比自己小的生物。碰到更大的捕食者会损失能量；每积累四点能量解锁一种形态。','虚构的觅食成长游戏。现实中的个体发育与种群世代演化是不同过程，生物没有固定的进化阶梯。');
  const btn=buttons(['暂停','重新开始'],(i,b)=>{if(i){reset();btn[0].textContent='暂停'}else if(!won){paused=!paused;b.textContent=paused?'继续':'暂停'}});reset();
  inputStage(lab,(kind,px,py)=>{if(kind==='move'&&!won){tx=px;ty=py}},{hand:true});
  on(document,'keydown',e=>{if(e.key.startsWith('Arrow')&&!['INPUT','SELECT'].includes(e.target.tagName)){e.preventDefault();keys.add(e.key)}});on(document,'keyup',e=>keys.delete(e.key));on(window,'blur',()=>keys.clear());
  function swimmer(px,py,r,color,stage,time,dir=1){
    c.save();c.translate(px,py);c.scale(dir,1);
    if(stage>=2){pathFill(c,[[-r*.7,0],[-r*1.65,-r*.72],[-r*1.65,r*.7]],color);ellipse(c,0,0,r*1.2,r*.71,color);pathFill(c,[[0,-r*.42],[-r*.55,-r],[r*.42,-r*.48]],color);ellipse(c,r*.65,-r*.15,r*.13,r*.13,'#1e4350');if(stage===3){for(let i=0;i<3;i++)stroke(c,[[(-.56+i*.32)*r,-r*.43],[(-.45+i*.32)*r,r*.42]],'#ebcd81',3);pathFill(c,[[-r*.25,r*.15],[-r*.8,r*1.05],[0,r*.55]],'#59958b')}}
    else{if(stage===1){const tail=[];for(let i=0;i<=16;i++)tail.push([-r*.65-i*r*.13,Math.sin(time*7+i*.35)*r*.27]);stroke(c,tail,color,3);ellipse(c,r*.6,0,r*.8,r*.5,'#a3d1b1')}for(let i=0;i<7;i++){const a=i*TAU/7;stroke(c,[[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a+.15*Math.sin(time*5+i))*r*1.42,Math.sin(a+.15*Math.sin(time*5+i))*r*1.42]],color,2)}ellipse(c,0,0,r,r*.86,color);ellipse(c,r*.18,-2,r*.32,r*.32,'#537d78');ellipse(c,-r*.38,3,r*.14,r*.14,'#d3f0cb')}
    c.restore();
  }
  animate((t,dt)=>{if(!paused&&!won){clock+=dt;immune=Math.max(0,immune-dt);if(keys.size){tx=x+((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*100;ty=y+((keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0))*100}
    const dx=tx-x,dy=ty-y,dist=Math.hypot(dx,dy),step=Math.min(dist,dt*185);if(dist){x=bounded(x+dx/dist*step,18,W-18);y=bounded(y+dy/dist*step,63,H-39)}
    food.forEach(f=>{if(!f.alive)return;const fy=f.y+Math.sin(clock+f.x)*8;if(Math.hypot(x-f.x,y-fy)>size()+f.r*.55)return;if(f.r<size()){energy++;f.alive=false;if(energy>=12)won=true}else if(immune===0){hits++;energy=Math.max(0,energy-1);immune=2;x=85;y=205;tx=x;ty=y}});
    if(tier()>lastStage){lastStage=tier();tone(360+tier()*90)}}
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#d7efdc');g.addColorStop(.55,'#9ecdc0');g.addColorStop(1,'#4a8c86');c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let i=0;i<18;i++){const px=i*45;stroke(c,[[px,H],[px+5,H-35],[px+Math.sin(clock+i)*8,H-59-i%4*12]],'#5a9b82',4)}
    food.forEach(f=>{if(f.alive)swimmer(f.x,f.y+Math.sin(clock+f.x)*8,f.r,f.r<size()?'#e5cf7c':'#b87565',f.r>12?2:0,clock)});
    ellipse(c,x,y,size()+8,size()+8,null,'#f3f5c4');c.save();if(immune>0&&hits>0)c.globalAlpha=.66+.24*Math.cos(clock*12);swimmer(x,y,size(),'#336e78',tier(),clock,tx<x?-1:1);c.restore();labelAt(c,'我',x,y-size()-15,15,'#214e51','center');
    labelAt(c,forms[tier()],20,36,24,ink);labelAt(c,'能量 '+energy+' / 12',W-20,36,20,ink,'right');if(paused||won){boxFill(c,205,172,350,59,'#f6f2daed');labelAt(c,won?'抵达礁区 · 挑战完成':'已暂停',380,211,28,ink,'center')}
    announce(result,`${forms[tier()]} · 能量 ${energy}/12 · 遇险 ${hits} 次。${won?'已完成四种游戏形态。':'金色是当前可捕食目标，棕红色需避开。'}`);
  });
};
