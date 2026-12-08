// Each teacher-supplied link opens only when a reader follows it.
const lessonWorks = [
  { key: 'guitar', url: 'https://v.douyin.com/9s2xzBQZSMs/', title: '可以弹唱的吉他和弦小工具', theme: '声音反馈', projects: ['piano', 'dj'],
    note: '作者因为手边没有吉他，做了一件可以伴唱的和弦工具。试弹课件里的空气钢琴：琴键怎样让旁观者看出刚才响的是哪个音？' },
  { key: 'bloom', url: 'https://v.douyin.com/C3rQZbAiDFw/', title: '让花在指尖绽放', theme: '连续控制', projects: ['flower'],
    note: '作者给自己生成的花朵画面加入手势交互。试着把花开进度分别绑定到一个开关和一条滑轨，哪种方式能停在半开？' },
  { key: 'clay', url: 'https://v.douyin.com/7pwTg4VujlE/', title: '手势交互陶间', theme: '双手塑形', projects: ['solid', 'paint'],
    note: '作品识别双手，让体验者给素坯塑形、上釉。想一想：调整器身弧度更适合连续输入还是单次点击？换釉色呢？' },
  { key: 'ripple', url: 'https://v.douyin.com/UQfXmUY41UE/', title: '用代码把自己置身水中', theme: '位置映射', projects: ['ocean', 'fish'],
    note: '希彼赫用 Loot 制作了手势水波。移动课件水面上的指针，再停在原地，辨认输入位置和波纹扩散分别由谁决定。' },
  { key: 'curtain', url: 'https://v.douyin.com/hn9j5MNWEzU/', title: '将代码把海藏在现实中', theme: '图层交互', projects: ['ocean', 'filter'],
    note: '希彼赫用手势操控透明幕布，幕布后的视频可以替换。如果把海景换成校园，哪些操作规则仍能沿用？' },
  { key: 'meme', url: 'https://v.douyin.com/n-EPLSGBGeY/', title: 'hi.jessie 的手势表情包', theme: '动作分类', projects: ['meme', 'pose'],
    note: '一个动作可以对应一张表情图。在课件里把同一个动作重新绑定到另一张图，判断改变的是识别结果还是程序的响应规则。' },
  { key: 'spider', url: 'https://v.douyin.com/v20g53AEnkQ/', title: '千万不要让美术生用上 Codex', theme: '交互产品设计', projects: ['paint'],
    note: '作者用“美术生、蜘蛛侠、交互设计”介绍作品。看原作时找出最能让路人猜到玩法的画面，再为自己的创意画两帧：操作前和操作后。' },
  { key: 'ar', url: 'https://v.douyin.com/q3baadg6xj0/', title: 'AI 手势交互的各科课件', theme: '跨学科 AR', projects: ['optics', 'throw'],
    note: 'Wuli郑在稿展示用手势操作可视化 AR 课件。换成投球实验：你的手应该控制角度还是初速？让另一个变量保持不动，才能解释射程的变化。' }
];

function showWorkNotes(host, heading, works) {
  if (!works.length) return;
  const aside = document.createElement('aside');
  aside.className = 'work-notes';
  const title = document.createElement('h4');
  title.textContent = heading;
  aside.append(title);
  for (const work of works) {
    const item = document.createElement('div');
    const link = document.createElement('a');
    link.href = work.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = work.title + ' ↗';
    const theme = document.createElement('small');
    theme.textContent = work.theme + ' · 抖音原作';
    const note = document.createElement('p');
    note.textContent = work.note;
    item.append(theme, link, note);
    aside.append(item);
  }
  host.append(aside);
}

const interactionModes = [
  { name: '按键', help: '音箱上的 + 键每按一次，音量增加 10 个百分点。试试按三次。', kind: 'step', action: '按下 + 键', input: '加音量按键' },
  { name: '鼠标与触屏', help: '拖动音量滑块。手指或鼠标的位置直接决定当前音量。', kind: 'range', input: '滑块位置' },
  { name: '语音', help: '麦克风采集声音，语音识别把指令变成文字。点击下面的口令卡模拟识别结果。', kind: 'command', action: '模拟说“调到六成”', input: '识别到“六成”' },
  { name: '摄像头手势', help: '模拟相机测得的手掌高度。设定从最低到最高对应音量 0% 到 100%。', kind: 'range', input: '手掌相对高度（模拟）' },
  { name: '倾斜设备', help: '设备可以利用惯性传感器估计倾角。拖动模拟倾角，观察 0° 到 50° 如何对应音量 0% 到 100%。', kind: 'tilt', input: '机身倾角（模拟）' }
];

function startInteractionLesson() {
  const el = id => document.getElementById(id);
  let volume = 30;
  let mode = interactionModes[0];
  function update(value, event) {
    volume = Math.max(0, Math.min(100, value));
    el('volumeNumber').textContent = volume + '%';
    el('volumeMeter').value = volume;
    el('inputTrace').textContent = event + ' → 音量 ' + volume + '%' + (volume === 60 ? '，达到目标。' : '。');
  }
  function render() {
    for (const btn of el('inputModes').children) btn.setAttribute('aria-pressed', String(btn.textContent === mode.name));
    const help = document.createElement('p');
    help.textContent = mode.help;
    const host = el('inputTask');
    host.replaceChildren(help);
    if (mode.kind === 'step' || mode.kind === 'command') {
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'outline';
      action.textContent = mode.action;
      action.onclick = () => update(mode.kind === 'step' ? volume + 10 : 60, mode.input);
      host.append(action);
    } else {
      const label = document.createElement('label');
      label.textContent = mode.input;
      const range = document.createElement('input');
      range.type = 'range';
      const tilt = mode.kind === 'tilt';
      range.max = tilt ? '50' : '100';
      range.step = tilt ? '0.5' : '1';
      range.value = tilt ? volume / 2 : volume;
      range.oninput = () => update(Number(range.value) * (tilt ? 2 : 1), mode.input + ' ' + range.value + (tilt ? '°' : '%'));
      label.append(range);
      host.append(label);
    }
  }
  for (const option of interactionModes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = option.name;
    btn.onclick = () => { mode = option; render(); update(volume, '切换到' + mode.name); };
    el('inputModes').append(btn);
  }
  el('resetVolume').onclick = () => { update(30, '复位'); render(); };
  render();
  update(volume, '初始状态');

  const at = (id, title, keys) => showWorkNotes(el(id), title, keys.map(key => lessonWorks.find(work => work.key === key)));
  at('gestureReading', '从手势到画面：一个动作可以控制什么？', ['clay', 'curtain']);
  at('subjectReading', '学科课件观察', ['ar']);
  at('creativeReading', '从真实作品找玩法', ['guitar', 'bloom', 'ripple', 'meme']);
  at('productReading', '从主题到试玩：观察一个作品', ['spider']);
}
startInteractionLesson();
