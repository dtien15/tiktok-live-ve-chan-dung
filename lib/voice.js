// Starts the local VieNeu-TTS server (voice/tts_server.py) and exposes a small proxy for the game.
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');

const root=path.join(__dirname,'..');
const configFile=path.join(root,'config/voice.json');
const FEMALE_VOICES=['Trúc Ly','Ngọc Huyền','Đoan Trang','Mai Anh','Ngọc Linh','Quỳnh Anh','Ngọc Trân','Thùy Dung'];

function loadConfig(){
  const defaults={enabled:true,voice:'Trúc Ly',port:4174,python:'../video-tutorial/.venv/Scripts/python.exe'};
  try{return{...defaults,...JSON.parse(fs.readFileSync(configFile,'utf8'))};}catch{return defaults;}
}
// Names from TikTok can hold emoji or symbols the TTS cannot read: keep letters, numbers and basic punctuation.
function cleanSpeech(text){
  return String(text||'').normalize('NFC').replace(/[^\p{L}\p{N}\s,.!?'-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,160);
}

class VoiceService{
  constructor(){this.config=loadConfig();this.child=null;this.ready=false;this.status='off';}
  get base(){return `http://127.0.0.1:${this.config.port}`;}
  async health(){try{const r=await fetch(this.base+'/health',{signal:AbortSignal.timeout(1500)});return r.ok;}catch{return false;}}
  async start(){
    if(!this.config.enabled){this.status='off';return;}
    if(await this.health()){this.ready=true;this.status='ready';return;}
    // The game's own voice/.venv (installed by start-game.cmd) wins; config.python is a fallback for development.
    const local=path.join(root,'voice/.venv/Scripts/python.exe'),ready=fs.existsSync(path.join(root,'voice/.venv/ready.txt'));
    const candidates=[ready?local:null,this.config.python?path.resolve(root,this.config.python):null].filter(Boolean);
    const python=candidates.find(p=>fs.existsSync(p));
    if(!python){this.status='missing';return;} // shown on /control; the console keeps only the two URL lines
    this.status='loading';
    const env={...process.env,PYTHONUTF8:'1',PYTHONIOENCODING:'utf-8',HF_HUB_DISABLE_SYMLINKS_WARNING:'1'};
    this.child=spawn(python,[path.join(root,'voice/tts_server.py'),String(this.config.port),path.join(root,'voice/cache'),this.config.voice],{cwd:root,env,stdio:['ignore','pipe','pipe'],windowsHide:true});
    // Keep the console to the two URL lines: only voice errors are printed.
    const log=chunk=>String(chunk).split(/\r?\n/).filter(line=>line.startsWith('[voice] Lỗi')).forEach(line=>console.log(line));
    this.child.stdout.on('data',log);this.child.stderr.on('data',log);
    this.child.on('exit',code=>{this.ready=false;this.child=null;if(this.status!=='stopped'){this.status='error';console.log(`Giọng nói VieNeu đã dừng (mã ${code}).`);}});
    for(let i=0;i<180&&this.child;i++){if(await this.health()){this.ready=true;this.status='ready';return;}await new Promise(r=>setTimeout(r,1000));}
  }
  stop(){this.status='stopped';if(this.child)this.child.kill();}
  setVoice(voice){if(!FEMALE_VOICES.includes(voice))throw new Error('Giọng không hợp lệ.');this.config.voice=voice;fs.writeFileSync(configFile,JSON.stringify(this.config,null,2)+'\n');}
  info(){return{status:this.status,voice:this.config.voice,voices:FEMALE_VOICES};}
  // prio: higher is generated first (gift thanks 6 … prepared lines 0). ttl: seconds the game will still use the line.
  async speak(text,prio=1,ttl=60){
    const clean=cleanSpeech(text);if(!clean)throw Object.assign(new Error('Không có nội dung để đọc'),{code:400});
    if(!this.ready)throw Object.assign(new Error('Giọng nói chưa sẵn sàng'),{code:503});
    const p=Math.max(0,Math.min(9,Math.round(Number(prio)||0))),t=Math.max(2,Math.min(120,Number(ttl)||60));
    let r;try{r=await fetch(`${this.base}/tts?text=${encodeURIComponent(clean)}&voice=${encodeURIComponent(this.config.voice)}&prio=${p}&ttl=${t}`,{signal:AbortSignal.timeout((t+35)*1000)});}
    catch{throw Object.assign(new Error('Tạo giọng quá thời gian'),{code:504});}
    if(!r.ok)throw Object.assign(new Error('Tạo giọng thất bại'),{code:r.status===504?504:502});
    return Buffer.from(await r.arrayBuffer());
  }
}
module.exports={VoiceService,cleanSpeech,FEMALE_VOICES};
