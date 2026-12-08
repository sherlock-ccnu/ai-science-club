// All runtime code, model weights and WASM files resolve within this lesson.
function attachHandInput(lab,receive){
  const box=document.createElement('div'),toggle=document.createElement('button'),status=document.createElement('p'),video=document.createElement('video'),cursor=document.createElement('i');
  box.className='cameraTools';toggle.type='button';toggle.textContent='开启摄像头动作识别';
  status.textContent='食指定位，拇指和食指捏合抓取，分开放下。画面只在本机处理。';
  video.muted=true;video.playsInline=true;video.className='camPreview';video.hidden=true;
  cursor.className='handCursor';cursor.hidden=true;lab.canvas.parentNode.append(cursor);box.append(toggle,status,video);lab.controls.append(box);
  let session=0,stream=null,model=null,frame=0,held=false,visible=false,lastSeen=0;
  function detach(){session++;cancelAnimationFrame(frame);if(visible)receive('lost');visible=false;held=false;
    stream?.getTracks().forEach(t=>t.stop());stream=null;video.pause();video.srcObject=null;video.hidden=true;
    model?.close();model=null;cursor.hidden=true;toggle.textContent='开启摄像头动作识别';toggle.disabled=false;}
  function message(text){if(status.textContent!==text)status.textContent=text}
  lab.signal.addEventListener('abort',detach,{once:true});
  lab.on(toggle,'click',async()=>{
    if(stream||model){detach();message('摄像头已关闭，可继续用鼠标或触屏。');return}
    if(location.protocol==='file:'||!navigator.mediaDevices?.getUserMedia){message('动作识别请用离线包里的启动 BAT 或 HTTPS 官网打开；此处可用鼠标或触屏。');return}
    const run=++session;toggle.disabled=true;message('请允许使用摄像头，正在准备本地识别模型…');
    try{
      const acquired=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
      if(run!==session){acquired.getTracks().forEach(t=>t.stop());return}
      stream=acquired;video.srcObject=stream;await video.play();if(run!==session)return;video.hidden=false;
      const {FilesetResolver,HandLandmarker}=await import('./vendor/hand/vision_bundle.mjs');
      if(run!==session)return;
      const files=await FilesetResolver.forVisionTasks(new URL('vendor/hand/wasm',document.baseURI).href);
      if(run!==session)return;
      const detector=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('vendor/hand/hand_landmarker.task',document.baseURI).href,delegate:'CPU'},runningMode:'VIDEO',numHands:1});
      if(run!==session){detector.close();return}model=detector;toggle.disabled=false;toggle.textContent='关闭摄像头';message('举起一只手，让手掌完整进入画面。');
      let last=0,previousVideo=-1;
      function scan(t){
        if(run!==session)return;
        if(t-last>=65&&video.readyState>=2&&video.currentTime!==previousVideo){
          last=t;previousVideo=video.currentTime;
          try{
            const points=model.detectForVideo(video,t).landmarks[0];
            if(points){
              const dist=(a,b)=>Math.hypot((points[a].x-points[b].x)*video.videoWidth,(points[a].y-points[b].y)*video.videoHeight);
              const ratio=dist(4,8)/Math.max(1,dist(5,17)),pinched=held?ratio<.48:ratio<.32;
              const x=Math.max(0,Math.min(1,1-points[8].x)),y=Math.max(0,Math.min(1,points[8].y));
              cursor.hidden=false;cursor.style.left=x*100+'%';cursor.style.top=y*100+'%';cursor.classList.toggle('holding',pinched);
              receive('move',x*W,y*H,points);
              if(pinched!==held)receive(pinched?'grab':'drop',x*W,y*H,points);
              held=pinched;visible=true;lastSeen=t;message(held?'已识别捏合 · 移动后松开放下':'已识别手部 · 正在跟踪食指');
            }else if(t-lastSeen>320){if(visible)receive('lost');visible=false;held=false;cursor.hidden=true;message('等待手部进入画面，已取消未完成的抓取。')}
          }catch{detach();message('本次识别中断，请重开摄像头，或继续用指针操作。');return}
        }
        frame=requestAnimationFrame(scan)
      }frame=requestAnimationFrame(scan)
    }catch(error){if(run!==session)return;detach();message(error.name==='NotAllowedError'?'摄像头权限未开启。可继续用鼠标，或允许权限后重试。':error.name==='NotFoundError'?'没有找到可用摄像头。可用鼠标或触屏完成实验。':'摄像头或本地识别模型未能启动，可重试或使用鼠标。')}
  });
}
