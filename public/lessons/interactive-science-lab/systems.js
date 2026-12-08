(() => {
  function mountFilm(id, captions, paint) {
    const film = document.getElementById(id);
    const play = film.querySelector('[data-play]');
    const step = film.querySelector('[data-step]');
    const reset = film.querySelector('[data-reset]');
    const caption = film.querySelector('.film-caption');
    const last = captions.length - 1;
    let frame = 0;
    let timer = null;

    function render() {
      film.dataset.frame = String(frame);
      caption.textContent = captions[frame];
      play.textContent = timer !== null ? '暂停动图' : frame === last ? '重播动图' : frame > 0 ? '继续播放' : '播放动图';
      step.disabled = frame === last;
      reset.disabled = frame === 0 && timer === null;
      if (paint) paint(film, frame);
    }
    function pause() {
      window.clearInterval(timer);
      timer = null;
      render();
    }
    function advance() {
      frame = Math.min(frame + 1, last);
      if (frame === last) pause();
      else render();
    }
    play.addEventListener('click', () => {
      if (timer !== null) { pause(); return; }
      if (frame === last) frame = 0;
      timer = window.setInterval(advance, 2400);
      advance();
    });
    step.addEventListener('click', () => { pause(); advance(); });
    reset.addEventListener('click', () => { frame = 0; pause(); });
    window.addEventListener('hashchange', () => { if (timer !== null) pause(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer !== null) pause(); });
    render();
  }

  mountFilm('systemsFilm', [
    '起点 · 室外光照平稳，窗帘抬起，瞳孔保持原来的大小。先预测光线变强后会发生什么。',
    '输入 · 光照增强。室外传感器产生电信号，视网膜把光刺激转为神经信号。',
    '处理 · 控制器发现亮度超过设定阈值。另一路信号经视神经到达中脑，反射通路向虹膜发出指令。',
    '输出 · 电机带动窗帘下降，进入室内的光减少。虹膜括约肌收缩，瞳孔变小，限制进入眼内的光。'
  ]);

  const gestureFrames = [
    { height: 30, volume: 30, screen: 30, caption: '起点 · 屏显 30%，想调到 60%。你会把手往哪个方向移动？' },
    { height: 70, volume: 30, screen: 30, caption: '输入 · 抬手时，摄像头连续读到不同的位置。这一帧的手掌高度是量程的 70%。' },
    { height: 70, volume: 70, screen: 30, caption: '处理 · 程序把高度 70% 映射成音量 70%，更新内部状态。' },
    { height: 70, volume: 70, screen: 70, caption: '反馈 · 屏幕显示新状态。你看见 70%，发现它比目标高了 10 个百分点。' },
    { height: 60, volume: 60, screen: 60, caption: '再操作 · 根据刚才的反馈略微放低手掌。新的输入让音量回到 60%，读数确认已达到目标。' }
  ];
  mountFilm('feedbackFilm', gestureFrames.map(frame => frame.caption), (film, index) => {
    const frame = gestureFrames[index];
    film.querySelector('[data-height]').textContent = '高度 ' + frame.height + '%';
    film.querySelector('[data-state]').textContent = '音量 ' + frame.volume + '%';
    film.querySelector('[data-screen]').textContent = '屏显 ' + frame.screen + '%';
    film.style.setProperty('--hand-shift', (30 - frame.height) * 0.46 + 'px');
    film.style.setProperty('--screen-scale', String(frame.screen / 100));
  });
})();
