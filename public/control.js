'use strict';
const $=s=>document.querySelector(s);
let latest=null,socket,retry,noticeTimer,rulesDirty=false;

async function post(url,body={}){
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(data.error||'Yêu cầu thất bại');
  return data;
}
function notice(text,error=false){const el=$('#notice');el.textContent=text;el.classList.toggle('err',error);el.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),4200);}
const fail=e=>notice(e.message,true);

const STATUS={demo:['DEMO · Sự kiện mô phỏng','demo'],connected:['LIVE · @','ok'],connecting:['Đang kết nối…','warn'],error:['Kết nối thất bại','bad'],disconnected:['Đã ngắt kết nối','bad'],ended:['Phiên LIVE đã kết thúc','bad']};

function renderRules(rules){
  if(rulesDirty)return;
  const form=$('#rules-form');
  for(const input of form.querySelectorAll('input[name]')){const v=rules[input.name];if(v===undefined)continue;if(input.type==='checkbox')input.checked=!!v;else input.value=Array.isArray(v)?v.join(', '):v;input.classList.remove('dirty');}
}
function update(data){
  latest=data;
  $('#server-state').textContent='● Máy chủ đang chạy';$('#server-state').className='chip ok';
  const [label,tone]=STATUS[data.connection.status]||[data.connection.status,'warn'];
  $('#connection-status').textContent=data.connection.status==='connected'?label+data.connection.username:label;
  $('#connection-message').textContent=data.connection.message||'';
  $('#conn-dot').className='dot '+tone;
  $('#connect').disabled=data.connection.status==='connecting';
  const demo=data.connection.mode==='demo';document.querySelectorAll('[data-event],[data-gift],#avatar').forEach(b=>b.disabled=!demo);$('#demo-only').textContent=demo?'đang demo':'tắt khi LIVE';
  renderRules(data.rules);
}
function connectWS(){
  clearTimeout(retry);
  socket=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws`);
  socket.onmessage=e=>{try{update(JSON.parse(e.data));}catch(error){console.error(error);}};
  socket.onclose=()=>{$('#server-state').textContent='Máy chủ offline · đang thử lại';$('#server-state').className='chip bad';retry=setTimeout(connectWS,2000);};
  socket.onerror=()=>socket.close();
}
connectWS();

// Connection
$('#username').value=localStorage.getItem('atelier.username')||'';
$('#connect-form').onsubmit=async e=>{e.preventDefault();$('#connect').disabled=true;localStorage.setItem('atelier.username',$('#username').value.trim());try{await post('/api/connect',{username:$('#username').value});notice('Đã kết nối TikTok LIVE');}catch(error){fail(error);}finally{$('#connect').disabled=false;}};
$('#disconnect').onclick=()=>post('/api/disconnect').then(()=>notice('Đã ngắt TikTok')).catch(fail);
$('#demo').onclick=()=>post('/api/demo').then(()=>notice('Đã bắt đầu phiên demo mới')).catch(fail);

// Rules
$('#rules-form').oninput=e=>{rulesDirty=true;e.target.classList.add('dirty');$('#rules-state').textContent='Có thay đổi chưa lưu';};
$('#rules-reset').onclick=()=>{rulesDirty=false;$('#rules-state').textContent='Áp dụng ngay, không cần khởi động lại';if(latest)renderRules(latest.rules);};
$('#rules-form').onsubmit=async e=>{e.preventDefault();const body={};for(const input of e.target.querySelectorAll('input[name]'))body[input.name]=input.type==='checkbox'?input.checked:input.name==='commentKeywords'?input.value:Number(input.value);
  try{await post('/api/rules',body);rulesDirty=false;$('#rules-state').textContent='✓ Đã lưu và áp dụng';notice('Đã lưu luật chơi');if(latest)renderRules({...latest.rules,...body,commentKeywords:body.commentKeywords.split(',').map(s=>s.trim()).filter(Boolean)});}catch(error){fail(error);}};

// Demo events
document.querySelectorAll('[data-event],[data-gift]').forEach(button=>button.onclick=async()=>{try{await post('/api/event',{type:button.dataset.event||'gift',gift:button.dataset.gift,name:$('#guest').value.trim()||'Khách thử game',count:button.dataset.event==='like'?30:1,text:'vẽ'});notice('Đã gửi sự kiện thử');}catch(error){fail(error);}});
$('#avatar').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>8*1024*1024){notice('Chọn ảnh PNG, JPEG hoặc WebP dưới 8 MB.',true);return;}
  try{const bitmap=await createImageBitmap(file);const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');const size=Math.min(bitmap.width,bitmap.height);ctx.drawImage(bitmap,(bitmap.width-size)/2,(bitmap.height-size)/2,size,size,0,0,512,512);bitmap.close();await post('/api/demo-avatar',{name:$('#guest').value.trim()||'Khách thử game',image:canvas.toDataURL('image/jpeg',.85)});notice('Đã thêm avatar vào hàng chờ.');}catch(error){fail(error);}finally{e.target.value='';}};

// OBS
$('#capture-url').value=location.origin+'/?capture=1';
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#capture-url').value);notice('Đã sao chép URL nguồn Browser');}catch{$('#capture-url').select();notice('Chọn URL rồi nhấn Ctrl+C để sao chép.');}};

// Preview sound is on by default: the first interaction on this page also unlocks audio inside the preview frame.
function unlockPreview(){try{document.querySelector('#preview').contentWindow.autoUnlock?.();}catch{}}
for(const type of ['pointerdown','keydown'])addEventListener(type,unlockPreview,{capture:true});

// Voice (VieNeu-TTS)
const VOICE_STATUS={ready:'(đang bật)',loading:'(đang tải model, chờ chút…)',missing:'(chưa cài VieNeu)',error:'(lỗi, xem cửa sổ server)',off:'(đang tắt)'};
async function loadVoiceInfo(){try{const info=await fetch('/api/voice/info').then(r=>r.json());const sel=$('#voice-select');if(!sel.options.length)sel.innerHTML=info.voices.map(v=>`<option>${v}</option>`).join('');sel.value=info.voice;$('#voice-status').textContent=VOICE_STATUS[info.status]||'';if(info.status==='loading')setTimeout(loadVoiceInfo,3000);}catch{}}
loadVoiceInfo();
$('#voice-select').onchange=e=>post('/api/voice',{voice:e.target.value}).then(()=>notice('Đã đổi giọng thành '+e.target.value)).catch(fail);
$('#voice-test').onclick=()=>{const btn=$('#voice-test');btn.disabled=true;const audio=new Audio('/api/voice?text='+encodeURIComponent('Xin chào cả nhà! Mình là cô họa sĩ, bình luận vẽ để được vẽ chân dung nhé!'));audio.onended=audio.onerror=()=>{btn.disabled=false;};audio.play().catch(()=>{btn.disabled=false;notice('Giọng nói chưa sẵn sàng',true);});};
