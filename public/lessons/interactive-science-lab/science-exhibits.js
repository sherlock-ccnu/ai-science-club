demoBuilders.newton=({c,range,buttons,config,result,animate})=>{
  let a=22,time=0,running=false;
  function reset(){time=0;running=false}
  config('改变斜面角度，从同一条 5 m 长的轨道顶端释放小球，比较到底的时间。','质点在无摩擦斜面滑动，忽略转动。沿斜面加速度 a=g sinθ。');
  range('坡角 / °',5,42,1,a,v=>{a=v;reset()});buttons(['释放小球','复位'],i=>{reset();running=!i});
  animate((t,dt)=>{const angle=rad(a),acc=9.81*Math.sin(angle),end=Math.sqrt(10/acc);
    if(running){time=Math.min(end,time+dt);if(time===end)running=false}
    const m=.5*acc*time*time,span=375,x0=185,y0=327-span*Math.sin(angle);
    board(c,'斜面运动','轨道长 5 m');pathFill(c,[[x0,y0],[x0+span*Math.cos(angle),327],[x0,327]],'#c9b391');stroke(c,[[x0,y0],[x0+span*Math.cos(angle),327]],ink,4);
    for(let n=0;n<=5;n++){const x=x0+span*n/5*Math.cos(angle),y=y0+span*n/5*Math.sin(angle);stroke(c,[[x,y],[x,y+8]],ink);labelAt(c,String(n),x,y+28,16,ink,'center')}
    orb(c,x0+span*m/5*Math.cos(angle),y0+span*m/5*Math.sin(angle)-12,13,'#ad7043');announce(result,`坡角 ${a}° · 加速度 ${acc.toFixed(2)} m/s² · 时间 ${time.toFixed(2)} s · 位移 ${m.toFixed(2)} m`)})
};
demoBuilders.magnet=lab=>{
  const {c,range,buttons,config,result,clear}=lab;let cx=345,cy=195,sign=1,px=525,py=170,drag=false;
  function field(x,y){let bx=0,by=0;for(const pole of [-1,1]){const dx=x-(cx-pole*50),dy=y-cy,r=Math.max(7,Math.hypot(dx,dy));bx+=sign*pole*dx/r**3;by+=sign*pole*dy/r**3}return [bx,by]}
  function draw(){clear();board(c,'条形磁铁与探针','拖动磁铁 · 点击放置指南针');const nx=cx-sign*50;
    for(let k=0;k<18;k++){const a=(k+.5)*TAU/18;let x=nx+Math.cos(a)*13,y=cy+Math.sin(a)*13;const pts=[];for(let i=0;i<235;i++){pts.push([x,y]);const [bx,by]=field(x,y),v=Math.hypot(bx,by)||1;x+=bx/v*3;y+=by/v*3;if(Math.hypot(x-(cx+sign*50),y-cy)<10||x<0||x>W||y<59||y>H-15)break}stroke(c,pts,'#8baaa0',1.4);if(pts.length>17)arrow(c,pts[13],pts[16],'#668d7c')}
    boxFill(c,cx-55,cy-16,55,32,sign===1?'#b76956':'#597d94',2);boxFill(c,cx,cy-16,55,32,sign===1?'#597d94':'#b76956',2);labelAt(c,sign===1?'N':'S',cx-28,cy+7,18,'white','center');labelAt(c,sign===1?'S':'N',cx+28,cy+7,18,'white','center');ellipse(c,px,py,23,23,'#fff9e8',ink);const [vx,vy]=field(px,py),a=Math.atan2(vy,vx);arrow(c,[px-Math.cos(a)*16,py-Math.sin(a)*16],[px+Math.cos(a)*16,py+Math.sin(a)*16],clay);result.textContent=`探针位置 (${Math.round(px)}, ${Math.round(py)})，针尖沿局部磁场方向。${sign===1?'N 极在左。':'N 极在右。'}`}
  config('拖动磁铁或点画布放探针。翻转磁极，预测针尖是否掉头。','外部场采用两个等效磁极近似，仅示意方向。');
  range('磁铁横向位置',100,600,1,cx,v=>{cx=v;draw()});buttons(['翻转磁极'],()=>{sign*=-1;draw()});
  inputStage(lab,(k,x,y)=>{if(k==='grab'){drag=Math.abs(x-cx)<60&&Math.abs(y-cy)<30;if(!drag){px=x;py=y;draw()}}if(k==='move'&&drag){cx=bounded(x,65,695);cy=bounded(y,90,345);draw()}if(k==='drop'||k==='lost')drag=false});draw();
};
demoBuilders.gravity=({c,range,buttons,config,result,animate})=>{
  let speed=1,x,y,vx,vy,pts,run,info;
  function reset(){x=1;y=0;vx=0;vy=speed;pts=[[x,y]];run=false;info='等待释放'}reset();
  config('调整切向初速，释放卫星。1.00 倍对应圆轨道速度，试试更慢、更快的结果。','二维单中心引力，使用无量纲单位与小步长数值积分，轨迹为近似值。');
  range('初速 / 圆轨道速度',.3,1.6,.05,speed,v=>{speed=v;reset()});buttons(['释放卫星','复位'],i=>{reset();if(!i){run=true;info='运行中'}});
  animate((t,dt)=>{if(run){for(let i=0;i<8;i++){const h=dt*.85/8,r=Math.hypot(x,y);if(r<.18||r>3){run=false;info=r<.18?'已接触行星':'已飞出视野';break}vx-=h*x/r**3;vy-=h*y/r**3;x+=vx*h;y+=vy*h}pts.push([x,y]);if(pts.length>1300)pts.shift()}
    board(c,'引力轨道','固定释放半径');const to=([a,b])=>[355+a*120,225-b*120];ellipse(c,355,225,120,120,null,'#ccd4be');stroke(c,pts.map(to),sage,2.6);orb(c,355,225,21,'#a88453');orb(c,...to([x,y]),7,'#639699');result.textContent=`${info} · 初速 ${speed.toFixed(2)} 倍 · 距中心 ${Math.hypot(x,y).toFixed(2)} 个初始轨道半径。`})
};
demoBuilders.reaction=({c,buttons,config,result,clear})=>{
  let h=0,o=0,water=0,done=false;
  function row(count,x,kind){for(let i=0;i<count;i++){const cx=x+i%3*58,cy=143+Math.floor(i/3)*55;if(kind==='water'){stroke(c,[[cx-10,cy+9],[cx,cy],[cx+10,cy+9]],ink,3);orb(c,cx,cy,11,'#c66759');orb(c,cx-11,cy+10,7,'#b9d8e3');orb(c,cx+11,cy+10,7,'#b9d8e3')}else{const col=kind==='h'?'#a7cbdc':'#cf7460';orb(c,cx-7,cy,9,col);orb(c,cx+7,cy,9,col)}}}
  function draw(){clear();board(c,'原子重排台','封闭系统 · 粒子计数');[[36,'H₂'],[270,'O₂'],[490,'H₂O']].forEach(([x,n])=>{boxFill(c,x,83,210,227,'#eee9d9');labelAt(c,n,x+104,112,24,ink,'center')});row(h,78,'h');row(o,310,'o');row(water,530,'water');labelAt(c,'2H₂ + O₂ → 2H₂O',380,371,30,ink,'center');result.textContent=`氢原子 ${2*h+2*water} 个 · 氧原子 ${2*o+water} 个 · 水分子 ${water} 个。${done?'已按配比重排，剩余物可直接观察。':'至少加入 2 份氢分子和 1 份氧分子。'}`}
  config('点击加入虚拟分子，然后执行重排，比较反应前后原子总数和剩余物。','只模拟化学计量关系，点击重排代表满足反应条件。');buttons(['加入 H₂','加入 O₂','执行重排','清空'],i=>{if(i===0&&h+water<12)h++;if(i===1&&o+water/2<6)o++;if(i===2){const n=Math.min(Math.floor(h/2),o);h-=2*n;o-=n;water+=2*n;done=n>0}if(i===3){h=o=water=0;done=false}draw()});draw();
};
demoBuilders.heart=({c,range,buttons,config,result,animate})=>{
  const sites=[['右心房',232,239],['右心室',290,302],['肺动脉',307,176],['肺部毛细血管',380,107],['肺静脉',447,171],['左心房',532,228],['左心室',466,300],['主动脉',473,350],['全身毛细血管',360,371],['腔静脉',212,329]];
  let bpm=72,phase=0,paused=false;
  config('调节心率或暂停，点「下一站」追踪红细胞从右心到肺、再到左心和全身。','路径按解剖顺序示意；为便于观察，光点沿路径的速度随心率比例变化，不代表真实血液通过时间。');range('心率 / 次每分钟',40,150,1,bpm,v=>bpm=v);buttons(['暂停 / 继续','下一站'],i=>{if(!i)paused=!paused;else{paused=true;phase=(Math.floor(phase)+1)%sites.length}});
  animate((t,dt)=>{if(!paused)phase=(phase+dt*bpm/95)%sites.length;board(c,'红细胞旅行','肺循环与体循环');sites.forEach(([n,x,y],i)=>{const b=sites[(i+1)%sites.length],col=i>=3&&i<8?'#b86052':'#557f98';stroke(c,[[x,y],[b[1],b[2]]],col,6);ellipse(c,x,y,9,9,col);labelAt(c,n,x+(x>410?14:-14),y-8,16,ink,x>410?'left':'right')});const i=Math.floor(phase),k=phase-i,a=sites[i],b=sites[(i+1)%sites.length];orb(c,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,10,'#f4c76e');announce(result,`${bpm} 次/分 · ${a[0]} → ${b[0]}。蓝色为相对含氧较低的血流，红色为相对含氧较高的血流。`)})
};
demoBuilders.dna=({c,buttons,config,result,clear})=>{
  const bases='ATCG',match={A:'T',T:'A',C:'G',G:'C'},colors={A:'#6c8f67',T:'#b78149',C:'#578396',G:'#a77488'};let template='ACTGTA',answer='',note='';
  function draw(){clear();board(c,'互补配对','两条链反向平行');labelAt(c,'5′',48,154,22,ink);labelAt(c,'3′',700,154,22,ink);labelAt(c,'3′',48,273,22,ink);labelAt(c,'5′',700,273,22,ink);[...template].forEach((v,i)=>{const x=107+i*95;boxFill(c,x,115,65,57,colors[v]);labelAt(c,v,x+32,152,26,'white','center');stroke(c,[[x+32,174],[x+32,221]],'#94aaa0',2,[4,4]);const a=answer[i];boxFill(c,x,225,65,57,a?colors[a]:'#dddcca');labelAt(c,a||'?',x+32,263,26,a?'white':ink,'center')});result.textContent=answer.length===6?'双链配对完成！对侧为 3′–'+answer+'–5′。':note||`请选择与第 ${answer.length+1} 位 ${template[answer.length]} 互补的碱基。`}
  config('观察上链，从左到右点击对侧互补碱基，拼完后换一条短序列。','六个符号仅说明 A–T、C–G 配对及反向平行。');buttons([...bases,'换题'],i=>{note='';if(i===4){template=template==='ACTGTA'?'GATCCA':'ACTGTA';answer=''}else if(answer.length<6){if(bases[i]===match[template[answer.length]])answer+=bases[i];else note=`再想想：${template[answer.length]} 应与 ${match[template[answer.length]]} 配对。`}draw()});draw();
};
demoBuilders.solid=({c,range,config,result,clear})=>{
  let cut=0,rot=32;const verts=Array.from({length:8},(_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1]),edges=[];verts.forEach((v,i)=>[1,2,4].forEach(mask=>{if(!(i&mask))edges.push([v,verts[i|mask]])}));const sum=p=>p[0]+p[1]+p[2];
  function draw(){clear();board(c,'立方体截面','切平面 x + y + z = k');const a=rad(rot),project=([x,y,z])=>{const u=x*Math.cos(a)-y*Math.sin(a),d=x*Math.sin(a)+y*Math.cos(a);return [380+u*96,228-z*86+d*43]};const cutPoints=[];
    edges.forEach(([p,q])=>{stroke(c,[project(p),project(q)],'#879a86',2);const t=(cut-sum(p))/(sum(q)-sum(p));if(t>=0&&t<=1){const at=p.map((v,i)=>v+(q[i]-v)*t);if(!cutPoints.some(b=>b.every((n,i)=>Math.abs(n-at[i])<.00001)))cutPoints.push(at)}});
    const polygon=cutPoints.map(project),cx=polygon.reduce((n,p)=>n+p[0],0)/polygon.length,cy=polygon.reduce((n,p)=>n+p[1],0)/polygon.length;
    polygon.sort((p,q)=>Math.atan2(p[1]-cy,p[0]-cx)-Math.atan2(q[1]-cy,q[0]-cx));if(polygon.length){pathFill(c,polygon,'#c98c4e88');stroke(c,[...polygon,polygon[0]],clay,3);polygon.forEach(p=>ellipse(c,...p,4,4,ink))}result.textContent=`平面位置 k=${cut}，截面有 ${polygon.length} 个顶点。旋转视角不改变截面边数。`}
  config('沿体对角线移动切平面，然后旋转立方体，比较三角形与六边形截面。','立方体坐标范围为 [−1,1]³，截面顶点由平面与棱的交点计算。');range('切平面 k',-2.75,2.75,.25,cut,v=>{cut=v;draw()});range('旋转 / °',0,180,1,rot,v=>{rot=v;draw()});draw();
};
demoBuilders.fractal=lab=>{
  const {c,buttons,range,canvas,on,point,clear,config,result}=lab;let cx=-.6,cy=0,zoom=1,limit=50;
  const surface=document.createElement('canvas');surface.width=360;surface.height=180;const ctx=surface.getContext('2d');
  function draw(){clear();board(c,'曼德勃罗放大镜','点击图案选择放大中心');const pic=ctx.createImageData(360,180);
    for(let y=0;y<180;y++)for(let x=0;x<360;x++){const re=cx+(x-180)/100/zoom,im=cy+(y-90)/100/zoom;let a=0,b=0,n=0;while(a*a+b*b<=4&&n<limit){const next=a*a-b*b+re;b=2*a*b+im;a=next;n++}const k=(y*360+x)*4;pic.data[k]=n===limit?31:88+Math.sin(n*.16)*65;pic.data[k+1]=n===limit?60:147+Math.sin(n*.14+.5)*65;pic.data[k+2]=n===limit?57:144+Math.cos(n*.13)*69;pic.data[k+3]=255}
    ctx.putImageData(pic,0,0);c.drawImage(surface,20,59,720,350);result.textContent=`放大 ${zoom} 倍 · 迭代上限 ${limit} · 中心 (${cx.toFixed(4)}, ${cy.toFixed(4)})。`}
  config('单击边界，把该点移到中心并放大两倍。提高迭代次数可看到更细的边界。','z 从 0 开始迭代 z²+c。有限步内未逃逸只说明本次计算尚未检出逃逸。');on(canvas,'click',e=>{const [x,y]=point(e);if(y<59||x<20||x>740||y>409)return;cx+=(x-380)/200/zoom;cy+=(y-234)/((350/180)*100)/zoom;zoom=Math.min(4096,zoom*2);draw()});buttons(['放大中心','缩小','复位'],i=>{if(i===2){zoom=1;cx=-.6;cy=0}else zoom=bounded(zoom*(i===0?2:.5),1,4096);draw()});range('迭代次数',20,100,5,limit,v=>{limit=v;draw()});draw();
};
demoBuilders.eclipse=({c,range,options,config,result,clear})=>{
  let lunar=false,offset=0;
  function draw(){clear();board(c,'把影子投到哪里？','阴影几何示意');const sy=211,sx=81,sr=40,ox=lunar?349:424,oy=lunar?sy:sy+offset,or=lunar?29:13,tx=lunar?551:575,ty=lunar?sy+offset:sy,tr=lunar?12:28;
    const axis=oy+(oy-sy)*(tx-ox)/(ox-sx),umbra=or-(sr-or)*(tx-ox)/(ox-sx),pen=or+(sr+or)*(tx-ox)/(ox-sx);
    pathFill(c,[[ox,oy-or],[tx,axis-pen],[tx,axis+pen],[ox,oy+or]],'#b2baab6b');
    pathFill(c,[[ox,oy-or],[tx,axis-Math.max(0,umbra)],[tx,axis+Math.max(0,umbra)],[ox,oy+or]],'#66716c8f');orb(c,sx,sy,sr,'#e7b150');orb(c,ox,oy,or,lunar?'#648d8e':'#acaa99');orb(c,tx,ty,tr,lunar?'#acaa99':'#648d8e');
    labelAt(c,'太阳',sx,305,20,ink,'center');labelAt(c,lunar?'地球':'月球',ox,318,20,ink,'center');labelAt(c,lunar?'月球':'地球',tx,325,20,ink,'center');const hit=Math.abs(ty-axis)<pen+tr;result.textContent=(hit?(lunar?'月食条件：月球进入地球的影区。':'日食条件：月球影区落到地球上。'):'三者偏离，目标未进入影区。')+' 月球偏移 '+offset+'。'}
  config('选择日食或月食，移动月球偏离连线，观察影区还会不会落到目标上。','剖面上的本影与半影几何近似，天体半径和距离均不按实际比例。');options('天体排列',['日—月—地','日—地—月'],i=>{lunar=!!i;draw()});range('月球上下偏移',-105,105,1,offset,v=>{offset=v;draw()});draw();
};
demoBuilders.plates=({c,options,range,config,result,clear})=>{
  let kind=0,amount=35;const names=['汇聚：大陆碰撞','张裂：相互远离','转换：沿边界错动'];
  function draw(){clear();board(c,'板块边界观察窗',names[kind]);boxFill(c,45,110,670,220,'#c69975');const d=amount*.7;
    if(kind===0){const top=[[45,205],[271,202],[320,202-d*.42],[345,200-d],[374,190-d*1.3],[404,204-d*.67],[448,201-d*.35],[490,204],[715,205]];pathFill(c,[...top,[715,256],[45,256]],'#8a9a74');stroke(c,top,ink,3);arrow(c,[120,291],[295,291],clay);arrow(c,[635,291],[470,291],clay)}
    if(kind===1){boxFill(c,45,180,335-d,62,'#8a9a74',0);boxFill(c,380+d,180,335-d,62,'#8a9a74',0);pathFill(c,[[380-d,247],[380,190-d*.25],[380+d,247]],'#dc7950');arrow(c,[330,295],[160,295],clay);arrow(c,[427,295],[600,295],clay)}
    if(kind===2){boxFill(c,85,132+d*.45,290,115,'#829b81',0);boxFill(c,382,132-d*.45,290,115,'#9da982',0);stroke(c,[[380,72],[380,320]],ink,2,[5,6]);arrow(c,[200,152],[200,226],ink);arrow(c,[550,201],[550,127],ink)}
    result.textContent=`边界位移 ${amount}% · ${['碰撞使地壳缩短、增厚并隆起。','边界拉开，新物质可在张裂处上涌。','两侧水平错动，边界两侧标记发生错位。'][kind]}`}
  config('选择一种边界，移动位移滑块，观察碰撞、分离和错动的不同结果。','汇聚、张裂为剖面，转换边界为俯视示意；位移百分比不代表实际地质年代。');options('边界类型',names,i=>{kind=i;draw()});range('位移 / %',0,100,1,amount,v=>{amount=v;draw()});draw();
};
