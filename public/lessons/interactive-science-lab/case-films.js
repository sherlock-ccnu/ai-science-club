// Five original, locally drawn explanations of the interaction, separate from the cited works.
function caseFilm(id,signal){
  const box=document.createElement('div'),canvas=document.createElement('canvas'),control=document.createElement('button');
  canvas.width=520;canvas.height=270;canvas.style.cssText='display:block;width:100%;height:auto;background:#0a1723;border-radius:8px';
  const c=canvas.getContext('2d'),descriptions={
    meme:'动作切换 → 匹配不同表情',particleLab:'手掌开合 → 改变粒子半径',ocean:'手掌横移 → 水波扩散',
    catTap:'点击 → 画面弹跳与节拍反馈',flower:'拉开两指 → 花瓣舒展'
  };
  canvas.setAttribute('aria-label',descriptions[id]+'，课堂自制动画');let time=0,prev=0,handle=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(){c.clearRect(0,0,520,270);const t=time,phase=(1-Math.cos(t*1.4))/2;
    if(id==='meme'){
      const gesture=Math.floor(t/1.5)%3;labelAt(c,['举手','捂脸','张掌'][gesture],87,205,22,'#a7d6e6','center');ellipse(c,88,80,16,16,null,'#8fdae2');stroke(c,[[88,98],[88,160]],'#8fdae2',5);
      const ends=[[[50,105],[111,52]],[[75,85],[99,85]],[[40,100],[139,99]]][gesture];stroke(c,[ends[0],[88,105],ends[1]],'#8fdae2',5);labelAt(c,'→',190,131,36);pixelFace(c,355,130,.85,gesture,['#e8b872','#90d3bd','#e99fba'][gesture]);labelAt(c,['收到！','没眼看','哇！'][gesture],355,210,22,'#ecf1bc','center')
    }else if(id==='particleLab'){
      for(let i=0;i<150;i++){const r=(18+phase*90)*Math.sqrt(i/150),a=i*2.4+t*.25;ellipse(c,260+r*Math.cos(a)*1.6,125+r*Math.sin(a)*.79,2,2,i%3?'#7ee5df':'#d7f78b')}
    }else if(id==='ocean'){
      const x=85+345*phase;for(let i=0;i<7;i++){const age=(t+i*.4)%2.8,oldX=85+345*(1-Math.cos((t-age)*1.4))/2;ellipse(c,oldX,147,4+age*42,2+age*14,null,`rgba(104,219,241,${1-age/2.8})`)}ellipse(c,x,140,7,7,'#f5e1a3');
    }else if(id==='catTap'){
      const beat=(t*2)%1,pop=Math.exp(-beat*6);pixelFace(c,260,144-pop*19,.88+pop*.13,Math.floor(t*2)%3,'#f5bb74');for(let i=0;i<8;i++){const h=12+pop*(30+Math.sin(i*1.7)*22);c.fillStyle='#b5f6c2';c.fillRect(45+i*12,168-h,7,h);c.fillRect(385+i*12,168-h,7,h)}
    }else{
      stroke(c,[[260,213],[260,126]],'#80bf7d',5);for(let i=0;i<10;i++){c.save();c.translate(260,118);c.rotate(i*TAU/10);ellipse(c,0,-14-24*phase,7+8*phase,16+22*phase,i%2?'#df80ae':'#f3a3bd');c.restore()}orb(c,260,118,10+phase*5,'#f1cb75');
    }
    labelAt(c,descriptions[id],260,250,18,'#ecf1c5','center')
  }
  function tick(now){if(prev)time+=Math.min(.07,(now-prev)/1000);prev=now;draw();handle=requestAnimationFrame(tick)}
  function toggle(){cancelAnimationFrame(handle);prev=0;control.textContent=playing?'暂停示意动画':'播放示意动画';if(playing)handle=requestAnimationFrame(tick);else draw()}
  control.type='button';control.onclick=()=>{playing=!playing;toggle()};box.append(canvas,control);toggle();signal.addEventListener('abort',()=>cancelAnimationFrame(handle),{once:true});return box;
}
