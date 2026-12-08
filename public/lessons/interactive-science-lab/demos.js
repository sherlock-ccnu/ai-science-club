// Local teaching simulations. The canvas uses one consistent coordinate system for mouse and touch.
const W=760,H=420,TAU=2*Math.PI,rad=angle=>angle*Math.PI/180;
const demoBuilders={};
function stroke(c,points,color,width=2,dash=[]){
  c.save();c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.lineJoin='round';
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore();
}
function ellipse(c,x,y,rx,ry,fill,edge){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke()}
}
function orb(c,x,y,r,color){
  const g=c.createRadialGradient(x-r*.28,y-r*.36,0,x,y,r);
  g.addColorStop(0,'#f3fcfc');g.addColorStop(.25,color);g.addColorStop(1,'#152433');ellipse(c,x,y,r,r,g);
}
function labelAt(c,str,x,y,size=19,color='#dcecf1',align='left'){
  c.fillStyle=color;c.font=`${size}px "Microsoft YaHei",sans-serif`;c.textAlign=align;c.fillText(str,x,y);c.textAlign='left';
}
function arrow(c,a,b,color){
  stroke(c,[a,b],color,3);const t=Math.atan2(b[1]-a[1],b[0]-a[0]),x=a[0]+(b[0]-a[0])*.66,y=a[1]+(b[1]-a[1])*.66;
  stroke(c,[[x-12*Math.cos(t-.45),y-12*Math.sin(t-.45)],[x,y],[x-12*Math.cos(t+.45),y-12*Math.sin(t+.45)]],color,3);
}
function buildDemo(id,host,signal){
  const project=projectById(id);
  host.innerHTML='<h2></h2><p class="instruction"></p><div class="experiment"><div class="demoStage"><canvas width="760" height="420"></canvas></div><div class="demoPanel"><div class="controls"></div><div class="readout" role="status"></div><div class="assumption"></div></div></div>';
  host.querySelector('h2').textContent=({meme:'手势表情包模拟器',particleLab:'粒子控制器',pose:'AI动作模仿评分器',fish:'隔空水族馆'})[id]||project.title;
  const canvas=host.querySelector('canvas'), c=canvas.getContext('2d'),controls=host.querySelector('.controls'),result=host.querySelector('.readout');
  canvas.setAttribute('aria-label',project.title+'教学模拟画布，旁侧有操作控件');
  const factor=Math.min(window.devicePixelRatio||1,2);canvas.width=W*factor;canvas.height=H*factor;c.scale(factor,factor);
  function on(el,type,fn){el.addEventListener(type,fn,{signal})}
  function control(label,el){const wrap=document.createElement('label');wrap.textContent=label;wrap.append(el);controls.append(wrap);return el}
  function options(name,values,cb,initial=0){
    const el=control(name,document.createElement('select'));values.forEach((v,i)=>el.add(new Option(v,i)));el.selectedIndex=initial;on(el,'change',()=>cb(el.selectedIndex));return el;
  }
  function range(name,min,max,step,value,cb){
    const el=document.createElement('input');Object.assign(el,{type:'range',min,max,step,value});
    const wrap=document.createElement('label'),caption=document.createElement('span');wrap.append(caption,el);controls.append(wrap);
    const update=()=>caption.textContent=name+'　'+el.value;update();on(el,'input',()=>{update();cb(+el.value)});return el;
  }
  function buttons(names,fn){const box=document.createElement('div');box.className='chips';controls.append(box);return names.map((name,i)=>{const b=document.createElement('button');b.textContent=name;box.append(b);on(b,'click',()=>fn(i,b));return b})}
  function config(instruction,assumption){host.querySelector('.instruction').textContent=instruction;host.querySelector('.assumption').textContent='教学模拟 · '+assumption}
  function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
  let handle=0,last=0;
  function animate(fn){function frame(t){const dt=last?Math.min(.05,(t-last)/1000):0;last=t;clear();fn(t/1000,dt);handle=requestAnimationFrame(frame)}handle=requestAnimationFrame(frame)}
  function clear(){c.clearRect(0,0,W,H)}
  signal.addEventListener('abort',()=>cancelAnimationFrame(handle),{once:true});
  demoBuilders[id]({c,canvas,on,options,range,buttons,config,result,point,animate,clear,controls,signal});
}
demoBuilders.optics=({c,options,range,config,result,clear})=>{
  let angle=40,material=1.333,reverse=false;
  config('先固定入射角，在水和玻璃之间切换；再反转传播方向，寻找折射光消失的临界角。','单色光、平面界面，空气 n≈1.000，水≈1.333，普通玻璃取 1.500。角均从法线量起，线条亮度未按能量比例绘制。');
  function draw(){clear();const a=rad(angle),n1=reverse?material:1,n2=reverse?1:material,k=n1*Math.sin(a)/n2,medium=material===1.333?'水':'玻璃',cx=380,cy=205;
    c.fillStyle='#174a615c';c.fillRect(0,reverse?0:cy,W,reverse?cy:H-cy);
    stroke(c,[[0,cy],[W,cy]],'#72d8e5');stroke(c,[[cx,20],[cx,400]],'#abb9c9',1,[6,6]);labelAt(c,'法线',cx+8,28,16);
    labelAt(c,reverse?medium:'空气',18,36);labelAt(c,reverse?'空气':medium,18,cy+34);
    arrow(c,[cx-183*Math.sin(a),cy-183*Math.cos(a)],[cx,cy],'#f8d96e');arrow(c,[cx,cy],[cx+183*Math.sin(a),cy-183*Math.cos(a)],'#e8a2d2');
    if(k<=1){const b=Math.asin(k);arrow(c,[cx,cy],[cx+186*Math.sin(b),cy+186*Math.cos(b)],'#74f7df')}
    labelAt(c,'入射',28,380,18,'#f8d96e');labelAt(c,'反射',102,380,18,'#e8a2d2');labelAt(c,'折射',174,380,18,'#74f7df');
    result.textContent=`入射 ${angle}° · 反射 ${angle}° · `+(k>1?'全反射，无传播折射光':`折射 ${(Math.asin(k)*180/Math.PI).toFixed(1)}°`)+`。n₁ sin θ₁ = n₂ sin θ₂`+(reverse?`，临界角约 ${(Math.asin(1/material)*180/Math.PI).toFixed(1)}°。`:'。');}
  range('入射角 / °',0,89,1,angle,v=>{angle=v;draw()});options('介质',['水','玻璃'],i=>{material=i?1.5:1.333;draw()});options('传播方向',['空气 → 介质','介质 → 空气'],i=>{reverse=!!i;draw()});draw();
};
demoBuilders.indicator=({c,options,range,config,result,clear})=>{
  let ph=7,kind=0;const names=['石蕊','酚酞','紫甘蓝'];
  const stops=[[[0,'#d74858'],[4.5,'#d74858'],[7,'#9855aa'],[8.3,'#496fe4'],[14,'#496fe4']],[[0,'#deedf1'],[8.2,'#deedf1'],[10,'#f73d9c'],[12,'#f73d9c'],[13,'#f6bcdc'],[14,'#deedf1']],[[0,'#cc3345'],[3,'#e95881'],[6,'#a15aa9'],[7,'#805db4'],[8,'#5673ba'],[10,'#429c90'],[12,'#80af51'],[14,'#d6c647']]];
  const descriptions=['约 pH 4.5 以下红，4.5—8.3 逐渐红紫转蓝，8.3 以上蓝。','约 pH 8.2 以下无色，8.2—10 逐渐变粉红；极强碱中放置后可能褪色。','酸性偏红，中性附近紫，碱性可呈蓝、绿至黄；提取液和条件会影响色阶。'];
  function color(){const table=stops[kind],j=table.findIndex(([p])=>p>=ph);if(j<=0)return table[0][1];const [a,ca]=table[j-1],[b,cb]=table[j],t=(ph-a)/(b-a);return 'rgb('+[1,3,5].map(i=>Math.round(parseInt(ca.slice(i,i+2),16)*(1-t)+parseInt(cb.slice(i,i+2),16)*t)).join(',')+')'}
  function draw(){clear();const ink=color();c.fillStyle='#cddee5';c.fillRect(260,70,240,230);c.fillStyle='#f4fafc';c.fillRect(267,73,226,220);c.fillStyle=ink;c.fillRect(269,159,222,132);ellipse(c,380,159,111,10,ink,'#c7dee8');
    for(let i=0;i<5;i++)stroke(c,[[274,110+i*34],[294,110+i*34]],'#577684');labelAt(c,names[kind],380,46,25,'#edf6fa','center');const grad=c.createLinearGradient(70,0,690,0);stops[kind].forEach(([p,col])=>grad.addColorStop(p/14,col));c.fillStyle=grad;c.fillRect(70,336,620,18);const x=70+ph/14*620;stroke(c,[[x,325],[x,362]],'#ffffff',3);
    labelAt(c,'0  酸性',68,390);labelAt(c,'7',380,390,18,'#cfe2e8','center');labelAt(c,'碱性  14',692,390,18,'#cfe2e8','right');result.textContent=`pH ${ph.toFixed(1)} · ${names[kind]}。${descriptions[kind]}`;}
  config('拖动 pH，比较同一指示剂的颜色，再固定 pH 切换指示剂。','近室温水溶液，颜色为屏幕近似；酚酞强碱端表示可能的褪色趋势，图中无色以浅色表示。');range('pH',0,14,.1,ph,v=>{ph=v;draw()});options('指示剂',names,i=>{kind=i;draw()});draw();
};
demoBuilders.molecule=({c,buttons,config,result,clear})=>{
  let atoms=[];const colors={H:'#bddeec',O:'#e95764',C:'#67798d'},known={'HHO':['水','H₂O',['H','O','H'],[[255,230],[380,135],[505,230]],[[0,1,1],[1,2,1]]],'COO':['二氧化碳','CO₂',['O','C','O'],[[210,200],[380,200],[550,200]],[[0,1,2],[1,2,2]]],'CHHHH':['甲烷','CH₄',['C','H','H','H','H'],[[380,205],[380,75],[260,275],[470,290],[420,164]],[[0,1,1],[0,2,1],[0,3,1],[0,4,1]]]};
  function draw(){clear();const model=known[[...atoms].sort().join('')];const coords=model?model[3]:atoms.map((a,i)=>[120+i*115,195]);const list=model?model[2]:atoms;
    if(model)model[4].forEach(([a,b,n])=>{for(let j=0;j<n;j++){const dy=(j-(n-1)/2)*12;stroke(c,[[coords[a][0],coords[a][1]+dy],[coords[b][0],coords[b][1]+dy]],'#acc1d0',7)}});
    list.forEach((a,i)=>{const [x,y]=coords[i];orb(c,x,y,a==='H'?23:38,colors[a]);labelAt(c,a,x,y+7,21,'#0a131a','center')});
    labelAt(c,model?model[1]:'点击原子，开始搭建',380,366,32,'#daedec','center');result.textContent=model?`${model[0]} ${model[1]} · ${model[0]==='水'?'弯曲形，键角约 104.5°':model[0]==='甲烷'?'四面体构型，平面投影示意':'直线形，两个 C=O 双键'}。`:`已选 ${atoms.join(' · ')||'无'}。试试 2 H + 1 O、1 C + 2 O 或 1 C + 4 H。`;}
  config('点击原子拼出目标组合，也可点示例或撤回最后一个原子。','仅匹配三种预设稳定分子。球棍大小、键长及空间投影为示意。');
  buttons(['+ H 氢','+ O 氧','+ C 碳'],i=>{if(atoms.length<5)atoms.push(['H','O','C'][i]);draw()});buttons(['撤回','清空'],i=>{if(i)atoms=[];else atoms.pop();draw()});buttons(['示例 水','示例 CO₂','示例 CH₄'],i=>{atoms=[...Object.keys(known)[i]];draw()});draw();
};
demoBuilders.cell=({c,canvas,on,options,buttons,config,result,point,clear,controls})=>{
  let plant=false,selected=0;const common=[['细胞核','储存大部分遗传信息，是细胞代谢与遗传的重要调控中心。',245,180,'#ad80de'],['线粒体','有氧呼吸的重要场所，产生细胞所需的大量 ATP。',450,267,'#fa937c'],['细胞膜','选择性地控制物质进出，并参与细胞间的信息交流。',546,202,'#77cbe2']];
  const extra=[['叶绿体','叶肉细胞进行光合作用的场所。',460,120,'#92cb60'],['中央液泡','含细胞液，贮存多种物质并有助于维持膨压。',372,189,'#69a8ee'],['细胞壁','位于细胞膜外，主要由纤维素等组成，起支持和保护作用。',583,200,'#b9de7d']];
  const entries=()=>plant?[...common,...extra]:common;
  function draw(){clear();const row=entries()[selected];if(plant){c.fillStyle='#608e50';c.beginPath();c.roundRect(170,64,417,263,54);c.fill();c.fillStyle='#274f51';c.beginPath();c.roundRect(182,75,392,240,45);c.fill();stroke(c,[[547,202],[573,202]],'#77cbe2',3)}else ellipse(c,367,201,180,118,'#234459','#77cbe2');
    entries().forEach(([name,desc,x,y,color],i)=>{if(i===0){ellipse(c,x,y,44,44,'#69558f',color);orb(c,x+6,y+2,16,color)}if(i===1){ellipse(c,x,y,38,18,'#b46557',color);stroke(c,[[x-29,y],[x-20,y-9],[x-12,y+8],[x-4,y-8],[x+4,y+8],[x+12,y-8],[x+23,y]],'#f4b88d',3)}if(i===3){ellipse(c,x,y,39,20,'#4e823f',color);for(let j=-1;j<2;j++)stroke(c,[[x+j*15,y-8],[x+j*15,y+8]],color,5)}if(i===4)ellipse(c,x,y,63,46,'#4777aa',color);if(i===2||i===5)ellipse(c,x,y,6,6,color)});
    ellipse(c,row[2],row[3],selected===0?49:selected===4?67:43,selected===0?49:selected===4?51:26,null,'#dbff73');labelAt(c,(plant?'植物叶肉细胞':'动物细胞')+'　/　'+row[0],380,383,26,'#ebf5ee','center');result.textContent=row[0]+' · '+row[1];}
  function choose(i){selected=i;draw()}
  let buttonBox;function labels(){buttonBox?.remove();const bs=buttons(entries().map(x=>x[0]),choose);buttonBox=bs[0].parentNode}
  config('点剖面中的结构或右侧名称，切换细胞类型，寻找两类细胞共有的结构。','典型动物细胞与有叶绿体的植物叶肉细胞，结构大小和位置经简化。');options('细胞类型',['动物细胞','植物叶肉细胞'],i=>{plant=!!i;selected=0;labels();draw()});labels();on(canvas,'click',e=>{const [x,y]=point(e),nearest=entries().map((r,i)=>[Math.hypot(r[2]-x,r[3]-y),i]).sort((a,b)=>a[0]-b[0])[0];if(nearest[0]<55)choose(nearest[1])});draw();
};
const planetData=[['水星',.241,'#a9a69e','距太阳最近，公转一周约 88 天。'],['金星',.615,'#e6b980','厚大气与强温室效应使地表温度很高。'],['地球',1,'#63bded','有液态海洋和一颗天然卫星。'],['火星',1.881,'#ed8666','表面富含氧化铁，常呈红色。'],['木星',11.86,'#dca984','太阳系体积最大的行星。'],['土星',29.45,'#e5cd91','冰粒和岩屑形成醒目的环。'],['天王星',84.02,'#7ce0dc','自转轴高度倾斜。'],['海王星',164.8,'#698ee5','八颗行星中离太阳最远。']];
demoBuilders.solar=({c,canvas,on,options,range,buttons,result,config,point,animate})=>{
  let years=0,speed=.25,tilt=40,selected=2,paused=false,positions=[];
  const sel=options('观察行星',planetData.map(p=>p[0]),i=>{selected=i;describe()},2);
  function describe(){const p=planetData[selected];result.textContent=`${p[0]} · 周期约 ${p[1]} 地球年。${p[3]}`}
  range('时间 / 地球年每秒',.05,2,.05,speed,v=>speed=v);range('旋转视角 / °',0,75,1,tilt,v=>tilt=v);
  buttons(['暂停'],(i,b)=>{paused=!paused;b.textContent=paused?'继续':'暂停'});on(canvas,'click',e=>{const [x,y]=point(e);const near=positions.map(([px,py],i)=>[Math.hypot(x-px,y-py),i]).sort((a,b)=>a[0]-b[0])[0];if(near&&near[0]<20){selected=near[1];sel.selectedIndex=selected;describe()}});
  config('调快时间，暂停后点击行星或从名单中选择，再旋转视角比较轨道。','圆形共面轨道，半径、星体大小和初相位为教学布局。周期采用近似地球年，共用同一时间倍率。');describe();
  animate((t,dt)=>{if(!paused)years+=speed*dt;const factor=.54*Math.cos(rad(tilt));positions=[];planetData.forEach((p,i)=>{const r=42+i*42;ellipse(c,380,212,r,r*factor,null,'#32475a');const a=years/p[1]*TAU+i*2.31;positions.push([380+r*Math.cos(a),212+r*factor*Math.sin(a)])});orb(c,380,212,17,'#ffc248');positions.forEach(([x,y],i)=>{const size=[5,7,8,6,13,11,9,9][i];orb(c,x,y,size,planetData[i][2]);if(i===5)ellipse(c,x,y,18,4,null,'#d3bb93');if(selected===i){ellipse(c,x,y,size+6,size+6,null,'#c7f74e');labelAt(c,planetData[i][0],x,y-20,18,'#e9fae0','center')}});labelAt(c,years.toFixed(2)+' 地球年',22,39)});
};
demoBuilders.function=({c,range,options,result,config,clear})=>{
  let quad=false,a=1,b=1,k=0;const tr=(x,y)=>[380+x*37,210-y*37];
  function draw(){clear();for(let x=-10;x<=10;x++){stroke(c,[tr(x,-6),tr(x,6)],x?'#263b4d':'#819cad',x?1:2);if(x&&x%2===0)labelAt(c,String(x),tr(x,0)[0],231,14,'#aec2cd','center')}for(let y=-5;y<=5;y++){stroke(c,[tr(-11,y),tr(11,y)],y?'#263b4d':'#819cad',y?1:2);if(y)labelAt(c,String(y),387,tr(0,y)[1]-2,14,'#aec2cd')}
    const pts=[];for(let px=0;px<=W;px+=2){const x=(px-380)/37;pts.push(tr(x,quad?a*x*x+b*x+k:b*x+k))}stroke(c,pts,'#bdf66a',3);orb(c,...tr(0,k),5,'#66dce4');labelAt(c,'x',735,201);labelAt(c,'y',360,25);result.textContent=(quad?`y = (${a})x² + (${b})x + (${k})`:`y = (${b})x + (${k})`)+`；纵截距 ${k}。`+(quad?(a===0?'二次项为零，函数降次。':a>0?'抛物线开口向上。':'抛物线开口向下。'):(b===0?'斜率为零，得到常数函数。':'斜率为 '+b+'。'));}
  config('选择函数，先保持其他参数固定。改变常数项观察纵截距，再改变斜率或二次项系数。','等距直角坐标系，曲线按函数值采样，画布仅显示有限区间。');options('函数族',['一次函数 y = bx + c','二次函数 y = ax² + bx + c'],i=>{quad=!!i;ar.parentNode.hidden=!quad;draw()});const ar=range('二次项 a',-3,3,.25,a,v=>{a=v;draw()});ar.parentNode.hidden=true;range('一次项 b',-4,4,.25,b,v=>{b=v;draw()});range('常数项 c',-5,5,.25,k,v=>{k=v;draw()});draw();
};
