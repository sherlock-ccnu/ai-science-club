const $=s=>document.querySelector(s),by=id=>document.getElementById(id);
const palette=['#3b6259','#895633','#4c693e','#625775','#725b3d','#385c72'];
const roomNames=['PHYSICS','CHEMISTRY','BIOLOGY','MATHEMATICS','EARTH & SPACE','CREATIVE AI'];
const voteChoices=['表情包识别','隔空粒子','AI电子宠物','动作模仿','隔空绘画','空气钢琴','数字水族馆','自己的创意'];
const storageKey='wj-ai-club.lesson-five.v1';
function loadState(){try{return JSON.parse(localStorage.getItem(storageKey))||{}}catch{return {}}}
let state=loadState(),activePerson=sessionName(),subjectFilter='全部',benchFilter='全部',pickFilter='基础选题',closing=null,handFrame=0,gesture=0,noticeTimer=0,editId=null;
function sessionName(){try{return sessionStorage.getItem('lesson5-person')||''}catch{return ''}}

const samePerson=(a,b)=>a.trim()===b.trim();
function toast(t){by('notice').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>by('notice').textContent='',2300)}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state));return true}catch{toast('本机存储不可用，请立即导出汇总。');return false}}
function make(tag,text,cl){const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cl)el.className=cl;return el}
function switcher(id,names,active,fn){const box=by(id);box.replaceChildren();names.forEach((v,i)=>{const b=make('button',v);b.setAttribute('aria-pressed',v===active);b.onclick=()=>fn(v,i);box.append(b)})}
function linkButton(t,fn,cl){const b=make('button',t,cl);b.type='button';b.onclick=fn;return b}
function optionsFor(id,names){by(id).replaceChildren(...names.map(n=>new Option(n,n)))}
function favourites(){return (state.favorites||[]).filter(f=>f.owner===activePerson).map(f=>f.id)}
function toggleFav(id){const fav=state.favorites??=[];const i=fav.findIndex(f=>f.id===id&&f.owner===activePerson);if(i>=0)fav.splice(i,1);else fav.push({owner:activePerson,id});const saved=persist();refreshFavorites();if(saved)toast(i>=0?'已从收藏移除':'已收藏到'+(activePerson||'本机临时收藏夹'))}
function refreshFavorites(){document.querySelectorAll('[data-favorite]').forEach(b=>{const yes=favourites().includes(b.dataset.favorite);b.textContent=yes?'★ 已收藏':'☆ 收藏';b.setAttribute('aria-pressed',yes)});by('favCount').textContent=(activePerson||'本机')+' · 收藏 '+favourites().length+' 项';if(pickFilter==='我的收藏')renderPicks()}
function setPerson(value){const name=value.trim();if(name&&!activePerson){(state.favorites||[]).forEach(f=>{if(!f.owner)f.owner=name});persist()}activePerson=name;try{sessionStorage.setItem('lesson5-person',name)}catch{}by('team').value=name;by('voter').value=name;refreshFavorites()}
function makeCard(p,mode){
  const card=make('article',null,'card');card.dataset.project=p.id;card.style.setProperty('--accent',palette[subjects.indexOf(p.subject)]);
  const img=make('img',null,'cover');img.src=p.img;img.alt=p.title+'创意示意图';img.loading='lazy';img.width=360;img.height=195;card.append(img);
  const body=make('div',null,'copy'),meta=make('div',null,'cardTop');
  meta.append(make('span',(p.source?'作品案例':creative.includes(p)?'学生创意':p.subject+'实验室')),make('span',p.level));body.append(meta,make('h3',p.title),make('p',p.line));
  const actions=make('div',null,'actions');actions.append(linkButton('开始实验　↗',()=>openDemo(p.id),'primary'));
  if(mode!=='demo'){actions.append(linkButton('查看详情　↗',()=>openDetail(p),'outline'));const fb=linkButton(favourites().includes(p.id)?'★ 已收藏':'☆ 收藏',()=>toggleFav(p.id),'quiet');fb.dataset.favorite=p.id;fb.setAttribute('aria-pressed',favourites().includes(p.id));actions.append(fb)}
  body.append(actions);card.append(body);return card;
}
function rooms(){const pics=[1,5,8,12,14,19];subjects.forEach((s,i)=>{const b=make('button',null,'room');b.style.setProperty('--accent',palette[i]);b.innerHTML=`<img src="art/s${pics[i]}.webp" alt=""><span><small>${roomNames[i]}　/　${projects.filter(p=>p.subject===s).length} 项</small><strong>${s}实验室</strong></span><span class="arrow">↗</span>`;b.onclick=()=>{subjectFilter=s;location.hash='gallery'};by('rooms').append(b)})}
function renderGallery(){
  by('galleryIntro').innerHTML='<p class="intro">选一个学科，直接上手实验。每个作品都可以试玩，再收藏到个人选题清单。</p>';
  switcher('filter',['全部',...subjects],subjectFilter,v=>{subjectFilter=v;renderGallery()});
  const entries=[...featured,...science].filter(p=>subjectFilter==='全部'||p.subject===subjectFilter);
  by('cards').replaceChildren(...entries.map(p=>makeCard(p,'details')));
  const ai=subjectFilter==='全部'||subjectFilter==='AI综合';
  by('aiExhibits').hidden=!ai;by('reveal').hidden=!ai;
  by('caseCards').replaceChildren(...(ai?creative.filter(p=>p.source).map(p=>makeCard(p,'details')):[]));
  by('ideaCards').replaceChildren(...(ai?creative.filter(p=>!p.source).map(p=>makeCard(p,'details')):[]));
}
function renderBench(){
  by('featuredBench').replaceChildren(...featured.map(p=>makeCard(p,'demo')));
  switcher('benchFilter',['全部',...subjects],benchFilter,v=>{benchFilter=v;renderBench()});
  by('benchCards').replaceChildren(...[...science,...creative].filter(p=>benchFilter==='全部'||p.subject===benchFilter).map(p=>makeCard(p,'demo')));
}
function openModal(tag){const d=by('modal');closing?.abort();closing=new AbortController();by('modalTag').textContent=tag;by('modalBody').replaceChildren();if(!d.open)d.showModal();d.scrollTop=0;return closing.signal}
function closeModal(){closing?.abort();by('modal').close()}
by('modal').addEventListener('cancel',()=>closing?.abort());
window.addEventListener('pagehide',()=>{if(by('modal').open)closeModal()});
by('dismiss').onclick=closeModal;by('modal').addEventListener('close',()=>{if(by('modal').open)return;closing?.abort();closing=null;by('modalBody').replaceChildren()});by('modal').addEventListener('click',e=>{if(e.target===by('modal')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
function openDemo(id){const signal=openModal('互动实验台　/　课堂模拟');buildDemo(id,by('modalBody'),signal)}
function openDetail(p){
  const signal=openModal(p.subject+'实验室　/　'+p.level);const host=by('modalBody'),grid=make('div',null,'detailsGrid'),figure=make('div'),art=make('div');const img=make('img');img.src=p.img;img.alt=p.title+'课堂概念示意';art.append(img);figure.append(art,make('p',p.source?'课堂自制动态示意 · 原作见来源':'课堂概念图 · 以右侧知识说明为准','detailNote'));if(p.id==='meme'){const shot=make('img');shot.src='art/gesto-panel.webp';shot.alt='hi.jessie 开源引擎的真实操作界面，包括选择图片、命名和录制手势';const original=make('details');original.append(make('summary','看作者的真实操作面板'),shot,make('p','开源 Gesture Trainer 界面截取 · © 2026 Hi.jessie','detailNote'));figure.append(original)}if(p.source)figure.append(caseFilm(p.id,signal));const text=make('div');text.append(make('h2',p.title),make('p',p.line));const dl=make('dl');
  [['怎么玩',p.interaction],['涉及技术',p.tech],['可以学到什么',p.knowledge],['试着解释',p.question],['跳蚤市场怎么玩',p.booth]].forEach(([title,val])=>{if(val)dl.append(make('dt',title),make('dd',val))});text.append(dl);
  if(p.source){const a=make('a',p.source+' ↗');a.href=p.url;a.target='_blank';a.rel='noopener noreferrer';if(!['meme','ocean'].includes(p.id))text.append(a);if(p.id==='flower'){const film=make('a','数字艺术实验室 · B站花开效果 ↗');film.href='https://www.bilibili.com/video/BV1zhU6BPEMp/';film.target='_blank';film.rel='noopener noreferrer';text.append(document.createTextNode('　'),film)}if(p.id==='meme'){const report=make('a','新榜案例报道 ↗');report.href='https://cp.newrank.cn/article/detail/34670';report.target='_blank';report.rel='noopener noreferrer';const engine=make('a','原作识别引擎及截图来源 ↗');engine.href='https://github.com/jiaxiwangau-star/gesto-engine';engine.target='_blank';engine.rel='noopener noreferrer';text.append(document.createTextNode('　'),report,document.createTextNode('　'),engine)}}
  showWorkNotes(text, '带着问题看原作', lessonWorks.filter(work => work.projects.includes(p.id)));
  const row=make('div',null,'actions');const fb=linkButton(favourites().includes(p.id)?'★ 已收藏':'☆ 收藏',()=>toggleFav(p.id));fb.dataset.favorite=p.id;row.append(fb,linkButton('用它写我的选题',()=>{closeModal();location.hash='select';chooseTopic(p.id);requestAnimationFrame(()=>by('proposal').scrollIntoView({block:'start'}))},'primary'));
  const demo=p.id;if(demos.includes(demo))row.append(linkButton('打开互动实验',()=>openDemo(demo),'outline'));text.append(row);grid.append(figure,text);host.append(grid);
}
function renderPicks(){switcher('pickFilters',['基础选题','AI创意方向','我的收藏'],pickFilter,v=>{pickFilter=v;renderPicks()});const list=pickFilter==='基础选题'?[...featured,...science]:pickFilter==='AI创意方向'?creative:projects.filter(p=>favourites().includes(p.id));by('pickCards').replaceChildren(...list.map(p=>makeCard(p,'pick')));if(!list.length)by('pickCards').append(make('p','还没有收藏。点击任一项目的 ☆ 收藏。'))}
const handRules=[['食指移动','取食指指尖（8 号点）的归一化横纵坐标，乘画布宽高，控制光标。','当指尖向右 → 光标同步向右'],['握拳','指尖靠近掌心，程序把多个手指的弯曲状态组合为“握拳”。','当握拳 → 粒子收拢'],['张开手掌','多个指尖远离掌心，判断为张掌；可以让粒子散开，并触发音效。','当张掌 → 粒子向外扩散']];
function handTech(){cancelAnimationFrame(handFrame);switcher('gestureControls',handRules.map(x=>x[0]),handRules[gesture][0],(_,i)=>{gesture=i;handTech()});const [name,txt,code]=handRules[gesture];by('ruleTitle').textContent=name;by('ruleText').textContent=txt;by('ruleCode').textContent=code;
  const c=by('hand').getContext('2d'),start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(time){const t=reduced?0:(time-start)/1000;c.clearRect(0,0,660,330);c.fillStyle='#091823';c.fillRect(0,0,660,330);for(let x=20;x<660;x+=32)stroke(c,[[x,10],[x,320]],'#132a38',1);for(let y=10;y<330;y+=32)stroke(c,[[10,y],[650,y]],'#132a38',1);
    const dx=gesture===0?Math.sin(t)*18:0;const wrist=[178+dx,285],roots=[[137,233],[154,169],[183,160],[210,167],[230,188]],tips=[[75,132],[111,61],[175,31],[238,54],[279,105]];
    const chains=roots.map(([rx,ry],i)=>{let [ex,ey]=tips[i];const folded=gesture===1||(gesture===0&&i!==1);if(folded){ex=rx+(i===0?22:-8);ey=ry+35}
      return [wrist,...[0,.34,.68,1].map(f=>[dx+rx+(ex-rx)*f,ry+(ey-ry)*f-(folded?Math.sin(f*Math.PI)*47:0)])]});chains.forEach((pts,i)=>{stroke(c,pts,i===1?'#c7f74e':'#69cad6',3);pts.forEach(([x,y])=>ellipse(c,x,y,4.5,4.5,'#e3ffe3'))});stroke(c,[chains[1][1],chains[2][1],chains[3][1],chains[4][1]],'#6de2d7',3);labelAt(c,'输入',50,307,17);labelAt(c,'→',315,170,32,'#c7f74e');const spread=gesture===1?26:gesture===2?95:50;for(let i=0;i<70;i++){const a=i*2.4+t*.25,r=Math.sqrt(i/70)*spread;ellipse(c,495+dx*1.7+Math.cos(a)*r,160+Math.sin(a)*r,2.5,2.5,i%3?'#6ae0e6':'#d6f48a')}labelAt(c,'屏幕反馈',451,307,17);if(!reduced)handFrame=requestAnimationFrame(frame)}frame(start);
}
function route(){const names=['home','tech','gallery','lab','select'],[hash,entry]=location.hash.slice(1).split('/'),id=names.includes(hash)?hash:'home';if(hash==='gallery'&&entry==='ai')subjectFilter='AI综合';document.querySelectorAll('.page').forEach(p=>p.hidden=p.id!==id);document.querySelectorAll('.bar nav a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});cancelAnimationFrame(handFrame);if(id==='tech')handTech();if(id==='gallery')renderGallery();if(id==='select'){renderPicks();renderSummary();renderPoll()}window.scrollTo(0,0);if(id==='lab'&&demos.includes(entry))openDemo(entry)}
function chooseTopic(id){const p=projectById(id);by('topic').value=id;by('projectTitle').value=p?.title||'';by('subject').value=p?.subject||subjects[0];by('action').value=p?.interaction||'';by('ask').value=p?.question||'';editId=null;by('save').textContent='保存到本机选题清单'}
const fields=['team','topic','projectTitle','subject','action','ask','prediction','observation','idea'];
function renderSummary(){const root=by('summaryList'),list=state.proposals||[];root.replaceChildren();if(!list.length)root.append(make('p','还没有提交的选题。写下你的创意后点击保存。'));list.forEach(r=>{const card=make('article',null,'report');card.append(make('small',r.team+'　/　'+r.subject),make('h3',r.projectTitle));[['核心互动','action'],['科学问题','ask'],['预测','prediction'],['观察','observation'],['创意功能','idea']].forEach(([n,key])=>{if(r[key])card.append(make('p',n+'　'+r[key]))});card.append(linkButton('编辑此卡',()=>{setPerson(r.team);fields.forEach(k=>by(k).value=r[k]||'');editId=r.id;by('save').textContent='保存本次修改';by('proposal').scrollIntoView();by('projectTitle').focus()}));root.append(card)})}
by('proposal').onsubmit=e=>{e.preventDefault();const r=Object.fromEntries(fields.map(k=>[k,by(k).value.trim()]));if(!r.team||!r.projectTitle||!r.action||!r.ask||!r.idea){toast('请填写个人代号和所有必填项。');return}setPerson(r.team);const list=state.proposals??=[];const idx=list.findIndex(p=>p.id===editId||(!editId&&samePerson(p.team,r.team)&&p.projectTitle===r.projectTitle));r.id=idx>=0?list[idx].id:Date.now().toString(36)+Math.random().toString(36).slice(2,6);if(idx>=0)list[idx]=r;else list.push(r);editId=r.id;by('save').textContent='保存本次修改';const saved=persist();renderSummary();if(saved)toast('已保存 '+r.team+' 的个人选题卡。')};
by('team').onchange=()=>{const name=by('team').value.trim();if(name!==activePerson){editId=null;by('save').textContent='保存到本机选题清单';if(activePerson){['prediction','observation','idea'].forEach(k=>by(k).value='');chooseTopic(by('topic').value)}setPerson(name)}};
by('topic').onchange=()=>chooseTopic(by('topic').value);
function pollTotals(){const totals=Array(8).fill(0);(state.ballots||[]).forEach(b=>totals[b.choice]+=b.count);return totals}
function renderPoll(){const totals=pollTotals(),max=Math.max(1,...totals),root=by('pollResults');root.replaceChildren();totals.forEach((v,i)=>{const box=make('div'),line=make('div',null,'voteLine'),meter=make('div',null,'meter'),bar=make('i');line.append(make('span',voteChoices[i]),make('span',v+' 票'));bar.style.width=(v/max*100)+'%';meter.append(bar);box.append(line,meter);root.append(box)});const ideas=(state.ballots||[]).filter(b=>b.note).map(b=>b.note);if(ideas.length)root.append(make('p','自由创意　'+ideas.join('、')))}
function voteInputs(){const batch=by('voteMode').selectedIndex===1,other=by('voteChoice').selectedIndex===7;by('countLabel').hidden=!batch;by('voter').parentNode.hidden=batch;by('voter').required=!batch;by('voteTextLabel').hidden=!other;by('voteText').required=other}
by('voteChoice').onchange=voteInputs;by('voteMode').onchange=voteInputs;
by('pollForm').onsubmit=e=>{e.preventDefault();const hand=by('voteMode').selectedIndex===1,choice=by('voteChoice').selectedIndex,name=by('voter').value.trim(),note=choice===7?by('voteText').value.trim():'';if((!hand&&!name)||(choice===7&&!note)){toast('请补全本次投票');return}
 const votes=state.ballots??=[],ballot={name:hand?'':name,count:hand?+by('votes').value:1,choice,note};const prev=hand?-1:votes.findIndex(v=>v.name===name);if(prev>=0)votes[prev]=ballot;else votes.push(ballot);if(!hand&&name!==activePerson){by('team').value=name;by('team').onchange()}const ok=persist();renderPoll();if(ok)toast(prev>=0?'已更新个人投票':'已计入本机投票')};
by('export').onclick=()=>{const text=['AI科学社第五课 · 个人选题汇总',...((state.proposals||[]).map(r=>[r.team+' / '+r.subject+' / '+r.projectTitle,'互动：'+r.action,'科学问题：'+r.ask,'预测：'+(r.prediction||'—'),'观察：'+(r.observation||'—'),'创意：'+r.idea].join('\n'))),'本机投票',...pollTotals().map((n,i)=>voteChoices[i]+'　'+n+' 票'),...(state.ballots||[]).filter(b=>b.note).map(b=>'自由创意：'+b.note)].join('\n\n');const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'})),a=make('a');a.href=url;a.download='第五课-个人选题与投票.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
by('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('请使用浏览器的 F11 全屏。')}};document.addEventListener('fullscreenchange',()=>by('full').textContent=document.fullscreenElement?'⛶　退出全屏':'⛶　全屏');
rooms();renderBench();
by('lessonQuestions').innerHTML='<p>0—5 分钟投球比射程，5—12 分钟类比窗帘与瞳孔，跟踪一次手势调音的反馈，再拆解关键点，12—20 分钟导览案例，20—35 分钟个人实验，35—45 分钟投票、选题和试讲。</p><ol><li>如果计算机能识别你的动作，你最想让它做什么？</li><li>哪个学科最适合开发互动作品？</li><li>如何让一个科学知识变成有趣的互动游戏？</li><li>如何让参与者在 30 秒内学到一个知识点？</li><li>如何设计一个让别人愿意排队体验的作品？</li></ol>';
optionsFor('subject',subjects);optionsFor('voteChoice',voteChoices);voteInputs();
by('topic').append(...projects.map(p=>new Option(p.subject+' · '+p.title,p.id)),new Option('自己的创意','custom'));chooseTopic('optics');by('team').value=activePerson;by('voter').value=activePerson;refreshFavorites();document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>openDemo(b.dataset.demo));window.addEventListener('hashchange',route);
window.addEventListener('storage',e=>{if(e.key===storageKey){state=loadState();refreshFavorites();renderSummary();renderPoll()}});
if(/^https?:$/.test(location.protocol)&&location.pathname.includes('/lessons/interactive-science-lab/')){const club=make('a','社团首页 · 学习资源 ↗');club.href='../../#resources';document.querySelector('footer').prepend(club)}
route();
