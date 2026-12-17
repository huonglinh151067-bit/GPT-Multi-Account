(function(style,board){
'use strict';
if(window.top!==window||!document.body)return -3;
if(globalThis.__silkUi)return globalThis.__silkUi(style,board);
const weatherInitial=style>=256?(style>>>8)-1:19;style&=255;
let quality=Math.floor(weatherInitial/36)%3,glassBusy=false;
const backgroundPlane=()=>document.querySelector('main[data-app-shell-main-surface="default"]');
const working=()=>glassBusy||scrolling||!budget||quality===1||!front()||!!(mode&160);
const host=document.createElement('div');host.id='silk-flow-4';
const root=host.attachShadow({mode:'closed'});
const make=(p,t,c,v)=>{const el=document.createElement(t);if(c)el.className=c;if(t==='button')el.type='button';if(v!=null)el.textContent=v;p.append(el);return el};
const svg=(p,t,a)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)el.setAttribute(k,a[k]);p.append(el);return el};
const icon=(p,d)=>svg(svg(p,'svg',{viewBox:'0 0 20 20',width:16,height:16,fill:'none',stroke:'currentColor','stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}),'path',{d});
const btn=(p,c,name,fn,text)=>{const b=make(p,'button',c,text);b.title=name;b.setAttribute('aria-label',name);b.onclick=e=>{if(e.isTrusted)fn(e)};return b};
const palettes=[['冰川','#82ebfa','#7088ff','#bb92ff'],['极光','#91fff5','#218cce','#34deb0'],['幻境','#ffd1bc','#bb66a3','#c697ff'],['黑曜石','#ebf0f8','#76869b','#abbacf'],['绒夜','#ffdaaf','#b74964','#fa8c73'],['落日','#ffe1a7','#e06a41','#ff9f6c'],['森林','#e3f6b1','#318c78','#6dc8ac'],['深空','#a8caff','#4553b9','#906ff4'],['玫瑰','#ffd6e2','#cd5086','#eb98ba']];
const names=['未连接','待机','处理中','思考中','执行中','已完成','出现错误','待确认'];
const waveColor=['','','#94daff','#c592ff','#71ecff','#55eeb5','#ffad69','#ffce75'];
make(root,'style','',":host{all:initial;display:inline-flex;flex:none;position:relative;align-self:center;z-index:3;-webkit-app-region:no-drag;font:12px/1.45 \"Segoe UI\",\"Microsoft YaHei UI\",sans-serif;font-variant-numeric:tabular-nums;\n --ink:#18253d;--muted:#536583;--surface:#f7faff;--edge:#233c691c;--shine:#fff;--tile:#ffffffa8;--accent:#304e9c;--warn:#a34a16;--wash:#395c9712;--good:#167562;color:var(--ink)}\n:host([data-dark]){--ink:#eff5ff;--muted:#abb9d1;--surface:#111725;--edge:#d9ebff26;--shine:#f2faff2a;--tile:#e5f0ff08;--accent:var(--ice);--warn:#ffc48e;--wash:#accaff16;--good:#77edcf}\n:host([data-float]){position:fixed;right:14px;bottom:12px;z-index:90}\n*{box-sizing:border-box;-webkit-app-region:no-drag}\nbutton{cursor:pointer;position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;padding:0 9px;min-height:28px;border-radius:10px;background:none;font:inherit;color:inherit;white-space:nowrap}\nbutton:hover,button[aria-expanded=true]{background-color:var(--wash)}\nbutton:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}\nsvg{display:block;flex:none}\n[hidden]{display:none!important}\n.row,.rail,.strip,.line,.title,.controls,.bottom,.status,.preview{display:flex;align-items:center}\n.rail{height:32px;gap:2px;padding:2px 3px;border-radius:17px;background:linear-gradient(136deg,var(--tile),var(--wash)),color-mix(in srgb,var(--surface) 80%,transparent);box-shadow:inset 0 1px var(--shine),inset 0 0 0 1px var(--edge),0 2px 5px #1223490a}\n.strip{position:relative;gap:1px}\n.pill{position:absolute;left:0;height:26px;border-radius:15px;pointer-events:none;background:linear-gradient(113deg,var(--ice),color-mix(in srgb,var(--lilac) 65%,#fff));box-shadow:inset 0 1px #fffa,0 2px 8px #080e341c}\n.chip{height:26px;min-height:0;padding:0 10px;border-radius:15px;gap:5px}\n.chip em{font-style:normal;font-weight:500;font-size:11px;letter-spacing:-.2px}\n.chip b{font-weight:600}\n.chip[aria-current=true]{color:#101c32}\n.chip[aria-current=true] .gauge{color:#253a61}\n.chip[aria-current=true] .gauge circle:first-child{stroke:#15254630}\n.chip[data-warn]:not([aria-current=true]){color:var(--warn)}\n.chip .dot{position:absolute;right:4px;top:3px}\n.gauge{color:var(--accent);transform:rotate(-90deg)}\n.gauge circle:first-child{stroke:var(--edge)}\n[data-warn] .gauge,.metric[data-low] .gauge{color:var(--warn)}\n.toggle,.orb{min-height:26px;border-radius:15px;color:var(--muted)}\n.toggle{gap:6px;padding:0 10px}\n.toggle svg{width:10px}\n.toggle[aria-expanded=true] svg{transform:rotate(180deg)}\n.orb{padding:0 6px;min-width:39px;background:linear-gradient(120deg,#121e35,#1e203d);box-shadow:inset 0 0 0 1px #e5faff31}\n.orb svg{width:34px;height:24px}\n.orb span{color:white;font-size:11px;padding-right:4px}\n:host(:not([data-wide])) .strip,:host([data-wide]) .short,:host(:not([data-room])) .orb span{display:none}\n:host([data-wide]) .toggle{border-left:1px solid var(--edge);margin-left:3px;border-radius:4px 13px 13px 4px}\n:host([data-wide]) .toggle[aria-expanded=true]{color:var(--accent)}\n:host([data-tight]) .chip em{display:none}\n:host([data-run]) .orb g{transform-origin:center;animation:hum 2.25s ease-in-out infinite alternate}\n:host([data-run][data-active]) .orb g{animation-duration:.63s}\n:host([data-run]) .orb g+g{animation-delay:-.55s;animation-direction:alternate-reverse}\n@keyframes hum{from{transform:translateX(-1.5px) scaleY(.45)}to{transform:translateX(1.5px) scaleY(1.05)}}\n.sheet{position:fixed;inset:auto;margin:0;padding:17px;border-radius:24px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;\n width:min(468px,calc(100vw - 16px));max-height:calc(100vh - 16px);border:1px solid var(--edge);\n font:inherit;line-height:1.5;color:var(--ink);color-scheme:inherit;\n background:radial-gradient(ellipse 68% 185px at 1% -10%,color-mix(in srgb,var(--ice) 34%,transparent),transparent),\n radial-gradient(ellipse 65% 210px at 105% -10%,color-mix(in srgb,var(--lilac) 32%,transparent),transparent),\n color-mix(in srgb,var(--surface) 96%,transparent);\n box-shadow:inset 0 1px var(--shine),0 18px 65px #03091b45,0 3px 10px #03091b18}\n.sheet::backdrop{background:transparent}\n.title{gap:6px;margin-bottom:13px}\n.title strong{font-weight:650;letter-spacing:.03em;font-size:17px;margin-right:auto}\n.close,.refresh{width:30px;color:var(--muted);border:1px solid var(--edge);border-radius:50%}\n.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}\n.card,.swatch{background:linear-gradient(135deg,#ffffff07,transparent),var(--tile);box-shadow:inset 0 1px var(--shine);border:1px solid var(--edge);border-radius:17px;min-width:0;overflow:hidden}\n.card{padding:12px;display:flex;flex-direction:column;gap:7px}\n.card[aria-current=true]{border-color:color-mix(in srgb,var(--accent) 68%,transparent);background:linear-gradient(140deg,color-mix(in srgb,var(--ice) 14%,transparent),var(--wash)),var(--tile)}\n.row,.bottom,.line{justify-content:space-between;gap:5px}\n.row strong{font-size:14px;font-weight:650;overflow-wrap:anywhere}\n.row button,.tag{padding:3px 10px;font-size:11px;min-height:24px;border-radius:13px}\n.row button{background:var(--ink);color:var(--surface)}\n.tag{background:var(--wash);color:var(--accent)}\n.status,.message,.detail,.bottom,.preview span{color:var(--muted);font-size:11.5px}\n.status{gap:6px}\n.dot{display:block;width:6px;height:6px;border-radius:50%;background:var(--muted)}\n.dot[data-kind=\"2\"],.dot[data-kind=\"3\"],.dot[data-kind=\"4\"]{background:var(--accent);box-shadow:0 0 7px var(--sky)}\n.dot[data-kind=\"5\"]{background:var(--good)}\n.dot[data-kind=\"6\"],.dot[data-kind=\"7\"]{background:var(--warn)}\n.metric{display:grid;grid-template-columns:36px minmax(0,1fr);gap:9px;align-items:center;padding:3px 0}\n.metric b{font-size:15px;font-weight:600;letter-spacing:-.2px}\n.metric span{font-size:11.5px;color:var(--muted)}\n.metric[data-low] b,.message[data-warn]{color:var(--warn)}\n.text{font-size:14px;font-weight:550;overflow-wrap:anywhere;padding:3px 0}\n.detail{white-space:pre-line;overflow-wrap:anywhere;margin-top:auto}\n.detail:not(:empty){border-top:1px solid var(--edge);padding-top:7px}\n.bottom{margin-top:12px;flex-wrap:wrap}\n.bottom button{background:var(--wash);font-size:12px;color:var(--ink);border-radius:13px}\n.message{color:var(--accent);overflow-wrap:anywhere}\n.message:not(:empty){margin:6px 0}\n.look{width:min(358px,calc(100vw - 16px))}\n.preview{height:67px;border-radius:15px;padding:0 14px;justify-content:space-between;gap:8px;margin-bottom:12px;background:linear-gradient(120deg,#0d182d,#201c38);color:#fff;overflow:hidden}\n.preview svg{width:48%;height:56px}\n.preview strong{font-size:15px;letter-spacing:.06em}\n.preview span{display:block;color:#c7d7ee;margin-top:2px}\n.choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}\n.swatch{display:block;border-radius:12px;padding:4px 4px 5px;font-size:11.5px}\n.swatch i{display:block;height:26px;border-radius:8px;margin-bottom:3px}\n.swatch[aria-pressed=true]{border-color:var(--accent);background-color:var(--wash)}\n.controls{margin-top:13px;flex-direction:column}\n.opt{width:100%;justify-content:space-between;padding:5px 3px;font-size:13px;min-height:34px}\n.opt i{background:var(--wash);border-radius:12px;padding:3px;width:32px;box-shadow:inset 0 0 0 1px var(--edge)}\n.opt i:before{content:'';display:block;height:13px;width:13px;background:var(--muted);border-radius:50%}\n.opt[aria-checked=true] i{background:linear-gradient(115deg,var(--ice),var(--lilac))}\n.opt[aria-checked=true] i:before{transform:translateX(13px);background:#15203c}\n.toast{position:fixed;inset:auto;margin:0;border:1px solid var(--edge);border-radius:16px;padding:6px 13px;color:var(--ink);background:var(--surface);font:inherit;pointer-events:none;box-shadow:0 6px 20px #06122d33}\n@media(max-width:430px){.sheet{padding:12px}.grid{grid-template-columns:minmax(0,1fr)}.card{padding:10px}.title strong{font-size:15px}}\n@media(prefers-reduced-motion:no-preference){\n :host([data-run]) .pill{transition:transform .29s cubic-bezier(.21,.86,.28,1.14),width .23s}\n :host([data-run]) .sheet:popover-open{animation:open .21s cubic-bezier(.16,.75,.23,1)}\n :host([data-run]) button,:host([data-run]) .card,:host([data-run]) .opt i:before,:host([data-run]) .toggle svg{transition:transform .19s ease,background-color .18s}\n :host([data-run]) button:active{transform:scale(.95)}\n :host([data-run]) .card:hover,:host([data-run]) .swatch:hover{transform:translateY(-2px)}\n :host([data-run]) .chip[data-warn] .gauge{animation:breathe 1.9s ease-in-out alternate infinite}\n @keyframes breathe{from{opacity:.65}to{opacity:1}}\n @keyframes open{from{opacity:.2;transform:translateY(-4px) scale(.985)}to{opacity:1;transform:none}}\n}\n@media(forced-colors:active){.pill{border:2px solid Highlight}.sheet,.rail,.card,.orb{background:Canvas;color:CanvasText;border:1px solid ButtonText}}\n@media(prefers-reduced-transparency:reduce){.sheet,.rail{background:var(--surface)}}");
const rail=make(root,'div','rail'),strip=make(rail,'div','strip'),pill=make(strip,'i','pill');
const toggle=btn(rail,'toggle','账号与额度',()=>open(quota,toggle));
const short=make(toggle,'b','short');make(toggle,'span','','额度');icon(toggle,'M3 7l7 7 7-7');
const orb=btn(rail,'orb','流光外观',()=>open(look,orb));
const toast=make(root,'div','toast');toast.popover='manual';toast.setAttribute('role','status');
const quota=make(root,'section','sheet quota'),look=make(root,'section','sheet look');
const cssVar=(el,key,val)=>el.style.setProperty(key,val);
let mode=style,pending=-1,action=0,last='',state={},signal=1,successUntil=0,oldKey=null,lastTurn=null;
let anchor=null,shown=null,hideTimer=0,cycle=0,ready=false,budget=true,scrolling=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),force=matchMedia('(forced-colors: active)'),systemDark=matchMedia('(prefers-color-scheme: dark)');
const front=()=>document.hasFocus()&&!document.hidden;
const allowed=()=>quality!==1&&!glassBusy&&front()&&!(mode&160)&&!reduce.matches&&!force.matches&&document.documentElement.dataset.reducedMotion!=='true';
const active=(el)=>el.matches(':popover-open');
function position(el,button){
 if(!active(el))return;
 const rect=button.getBoundingClientRect(),vv=window.visualViewport;
 const x=(vv?.offsetLeft||0)+8,y=(vv?.offsetTop||0)+8,w=(vv?.width||innerWidth)-16,h=(vv?.height||innerHeight)-16;
 const above=rect.top-y-7,below=y+h-rect.bottom-7,room=Math.max(above,below),full=room<Math.min(218,h*.8);
 el.style.maxHeight=Math.max(0,Math.floor(full?h:Math.min(room,h)))+'px';el.style.maxWidth=Math.max(0,w)+'px';
 el.style.left=Math.max(x,Math.min(x+w-el.offsetWidth,rect.right-el.offsetWidth))+'px';
 el.style.top=Math.max(y,Math.min(y+h-el.offsetHeight,full?y:above>below?rect.top-el.offsetHeight-7:rect.bottom+7))+'px';
}
function reposition(){if(shown)position(shown,anchor);if(active(toast))position(toast,toggle)}
function tell(s,ms=2100){
 if(!host.isConnected||!front()||!s)return;
 if(shown===quota){message.textContent=s;return}
 toast.textContent=s;if(!active(toast))toast.showPopover();position(toast,toggle);
 clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(active(toast))toast.hidePopover()},ms)
}
function dismiss(){if(shown&&active(shown)){shown.hidePopover();anchor.focus({preventScroll:true})}shown=null}
function open(el,b){
 if(active(el)){dismiss();return}
 dismiss();if(active(toast))toast.hidePopover();
 shown=el;anchor=b;if(el===quota)ticks();
 el.showPopover();el.scrollTop=0;position(el,b);el.querySelector('button').focus({preventScroll:true});
}
function title(el,button,text){
 el.popover='auto';el.setAttribute('role','dialog');el.setAttribute('aria-label',text);
 button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
 el.ontoggle=()=>{button.setAttribute('aria-expanded',String(active(el)));if(!active(el)&&shown===el)shown=null};
 el.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();dismiss()}};
 const h=make(el,'div','title');make(h,'strong','',text);
 if(el===quota)icon(btn(h,'refresh','刷新额度',()=>{if(send(1))tell('正在刷新额度')}),'M16 8a6.3 6.3 0 1 0 0 5M16 3v5h-5');
 icon(btn(h,'close','关闭',dismiss),'M5 5l10 10M15 5 5 15')
}
title(quota,toggle,'账号与额度');title(look,orb,'流光外观');
const grid=make(quota,'div','grid'),message=make(quota,'div','message'),bottom=make(quota,'div','bottom');
message.setAttribute('role','status');


const manager=(()=>{
 const pane=make(root,'section','sheet flow-res'),entry=btn(bottom,'add res-open','资源管理',()=>{draw();open(pane,toggle)},'资源管理');
 title(pane,entry,'资源管理');
 make(root,'style','',`
 .flow-res{width:min(492px,calc(100vw - 20px));padding:16px;overflow:auto}
 .res-total,.res-row,.res-note{font-size:12px;line-height:1.55}
 .res-total{margin:10px 0 6px;display:flex;gap:8px}
 .res-total div{border-radius:12px;flex:1;background:var(--wash);padding:9px 12px;min-width:0;color:var(--muted)}
 .res-total b{display:block;color:var(--ink);font-size:17px;font-variant-numeric:tabular-nums}
 .res-row{display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--edge);padding:11px 0;flex-wrap:wrap}
 .res-row>div{flex:1;min-width:164px}.res-row b{font-size:14px}.res-row span{margin-left:9px;color:var(--muted)}
 .res-row[data-alert] span,.res-open[data-alert]{color:var(--ice);font-weight:650}
 .res-row small,.res-note{display:block;color:var(--muted);font-size:11.5px;font-variant-numeric:tabular-nums}
 .res-row button,.res-back{border-radius:9px;font:inherit;padding:7px 10px;min-height:30px;background:var(--wash);color:var(--ink)}
 .res-row button[aria-pressed=true],.res-row .review{background:linear-gradient(118deg,var(--ice),var(--lilac));color:#15203c}
 .res-row button:disabled{opacity:.52;cursor:default}.res-row button:hover:not(:disabled),.res-back:hover{box-shadow:inset 0 0 0 1px var(--ice)}
 .res-note{margin:10px 0}.flow-res .message{margin-top:7px;min-height:0}.res-back{font-size:12px}
 .bottom{flex-wrap:wrap}
 `);
 const total=make(pane,'div','res-total'),labels=['运行账号','进程','私有提交'].map(s=>{const box=make(total,'div','',s);return make(box,'b')});
 const list=make(pane,'div'),status=make(pane,'div','message');
 status.setAttribute('role','status');
 make(pane,'div','res-note','后台满 15 分钟仅提醒。退出前请核对全部任务和草稿。');

 const rows=new Map();
 const mb=n=>n>=1024?(n/1024).toFixed(2)+' GB':n+' MB';
 let stamp='',lastCheck=-1,guard=0;
 function check(now,force=false){
  if(document.hidden){guard=0;return 0}
  if(!force&&now-lastCheck<450&&lastCheck>=0)return guard;
  lastCheck=now;
  try{
   if(signal===7||signal>=2&&signal<=4||document.querySelector('[data-codex-approval-surface=true],[data-talvt-turn-state=in_progress],[data-testid="stop-button"]:not([disabled]),[data-live-response-surface=true]'))return guard=2;
   const boxes=document.querySelectorAll('[data-codex-composer-root]');
   if(!boxes.length||!main?.isConnected||!composer?.isConnected||!composer.getClientRects().length)return guard=0;
   let found=false;
   for(const box of boxes){
    if(Array.from(box.querySelectorAll('input[type=file]')).some(f=>f.files?.length)||box.querySelector('[data-attachment-id],[data-testid*="attachment-preview"],[data-file-chip],input[type=file]:valid[required],img[src^="blob:"]'))return guard=3;
    for(const el of box.querySelectorAll('textarea,input[type=text],input:not([type]),[contenteditable=true],[contenteditable=plaintext-only]')){
     if(box===composer)found=true;
     if(el.tagName==='TEXTAREA'||el.tagName==='INPUT'?el.value.length:el.textContent.trim().length||el.querySelector('img,video,[data-mention],[contenteditable=false]'))return guard=3;
    }
   }
   if(!found||signal!==1&&signal!==5)return guard=0;
   return guard=1;
  }catch{return guard=0}
 }
 function request(cmd){
  if(!front()||action||switching||state.switching||state.resources?.pending){status.textContent='当前操作尚未完成';return}
  if(cmd>=4000000&&check(performance.now(),true)!==1){status.textContent='状态已改变，已保留窗口';return}
  if(send(cmd)&&cmd>=3000000)dismiss()
 }
 function rowFor(id){
  if(rows.has(id))return rows.get(id);
  const line=make(list,'div','res-row'),left=make(line,'div');
  make(left,'b','',id+' 号');const info=make(left,'span'),detail=make(left,'small');
  const pin=btn(line,'','常驻 '+id+' 号',()=>request(2000000+id),'常驻');
  const act=btn(line,'review','',()=>request((id===state.current?4000000:3000000)+id));
  const more=make(line,'details','flow-parts');
  const summary=make(more,'summary','','进程构成'),parts=make(more,'div');
  const r={line,info,detail,pin,act,more,parts};rows.set(id,r);return r;
 }
 function draw(){
  if(state.resources)paintTrend(state.resources);
  const res=state.resources,items=res?.items||[],live=items.filter(x=>x.running),partial=live.some(x=>!x.count);
  labels[0].textContent=live.length+' / '+items.length;
  labels[1].textContent=partial?'采样中':String(live.reduce((a,x)=>a+x.count,0));
  labels[2].textContent=partial?'采样中':mb(live.reduce((a,x)=>a+x.mb,0));
  for(const [id,r] of rows)if(!items.some(x=>x.id===id)){r.line.remove();rows.delete(id)}
  for(const x of items){
   const {line,info,detail,pin,act,more,parts}=rowFor(x.id),self=x.id===state.current;
   const why=x.pin?'常驻保护':x.risk===2||[2,3,4,7].includes(x.signal)?'任务保护':x.risk===3?'有草稿或附件':x.risk===4?'多窗口保护':x.risk!==1||![1,5].includes(x.signal)?'状态待核实':'';
   info.textContent=!x.running?'未运行':(self?'当前':('后台 '+x.minutes+' 分钟'))+(why?' · '+why:'');
   detail.textContent=!x.running?'可从账号栏启动':x.count?x.count+' 进程  ·  '+mb(x.mb)+'  ·  CPU '+(x.cpu==null?'采样中':x.cpu.toFixed(1)+'%'):'等待采样';
   more.hidden=!x.running||!x.groups;
   if(x.groups){
    const breakdown=['客户端','Codex 工具','控制台','Node','其他'].map((name,index)=>name+' '+x.groups[index]).join('  ·  ');
    if(parts.textContent!==breakdown)parts.textContent=breakdown;
   }
   line.toggleAttribute('data-current',self);line.toggleAttribute('data-alert',!!x.remind);
   pin.setAttribute('aria-pressed',String(x.pin));pin.textContent=x.pin?'已常驻':'常驻';
   act.hidden=!x.running;act.textContent=self?'释放本号':'前往核对';act.setAttribute('aria-label',act.textContent+' '+x.id+' 号');
   pin.disabled=!!res.pending||!!state.switching;
   act.disabled=pin.disabled||!x.running||self&&(!!why||!x.seen);
  }
  status.textContent=res?.note||state.message||(res?.pending?'等待手动确认':'');
 }
 new ResizeObserver(reposition).observe(pane);
 function update(){
  const res=state.resources;if(!res)return;
  const count=res.items.filter(x=>x.remind).length;
  const text=count?'资源管理 · '+count+' 待核对':'资源管理';
  if(entry.textContent!==text){quick.title=count?text:"控制中心";entry.textContent=text;entry.toggleAttribute('data-alert',!!count);toggle.toggleAttribute('data-review',!!count)}
  if(active(pane)){const next=JSON.stringify([res,state.message,state.switching]);if(next!==stamp){stamp=next;draw()}}
 }
 make(root,'style','','.toggle[data-review]::after{content:"";width:6px;height:6px;position:absolute;top:2px;right:2px;border-radius:50%;background:var(--ice)}.toggle[data-review]{position:relative}');
 return {update,check,pane,draw};
})();

const preview=make(look,'div','preview'),previewText=make(preview,'div'),themeName=make(previewText,'strong'),hint=make(previewText,'span');
function wave(el){
 const s=svg(el,'svg',{viewBox:'0 0 104 52',fill:'none','aria-hidden':true,preserveAspectRatio:'none'});
 for(let k=0;k<2;k++){
  const g=svg(s,'g',{stroke:k?'var(--lilac)':'var(--wave)','stroke-linecap':'round'});
  for(let i=0;i<7;i++){
   const h=(k?1:-1)*(i*2.8+7);
   svg(g,'path',{d:'M4 26 C23 26 23 '+(26+h*1.55)+' 48 26 S75 '+(26-h/2)+' 100 26','stroke-width':i===6?2.9:1.45,opacity:i===6?1:.64-i*.048})
  }
 }
}
wave(orb);wave(preview);const waveLabel=make(orb,'span');
const choices=make(look,'div','choices'),controls=make(look,'div','controls');
const samples=palettes.map(([title,a,b,c],i)=>{
 const button=btn(choices,'swatch',title,()=>set((mode&96)|i));
 make(button,'i').style.background='radial-gradient(80% 145% at 7% 110%,'+a+',transparent),linear-gradient(145deg,#131833 8%,'+b+' 67%,'+c+')';
 make(button,'span','',title);return button
});
const options=[['九色流转',16],['柔光模式',64],['轻量办公',32],['启用流光',128]];
const opts=options.map(([label,bit])=>{const b=btn(controls,'opt',label,()=>set((mode^bit)&(bit===128?255:127)),label);b.setAttribute('role','switch');make(b,'i');return b});
const weatherUI=(()=>{
 const mount=(()=>{ function createField(canvas){
 const layer=canvas.cloneNode(false);
 delete layer.dataset.fluxSnow;layer.dataset.flurry='';
 const gl=layer.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);gl.deleteShader(sh);
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec4 pos;
 layout(location=1) in vec2 shape;
 uniform vec3 viewSize;
 out vec4 params;
 void main(){
 gl_Position=vec4(pos.xy/viewSize.xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 gl_PointSize=max(2.,pos.z*3.2*viewSize.z);
 params=vec4(pos.w,shape.x,cos(shape.y),sin(shape.y));
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision mediump float;
 in vec4 params; out vec4 color;
 void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float z=params.y;
 p=mat2(params.z,params.w,-params.w,params.z)*p;
 p.y*=1.+.32*abs(params.z);
 float r=length(p);
 float petal=.5+.5*cos(6.*atan(p.y,p.x+.0001));
 float core=1.-smoothstep(.18,.66,r-.18*petal);
 float sharp=mix(core,core*(.37+.63*petal*petal),smoothstep(.45,.88,z));
 float mist=exp(-4.8*r*r)*(1.-smoothstep(.7,1.,r));
 float a=params.x*mix(sharp*.86+mist*.14,mist,smoothstep(.86,.96,z));
 color=vec4(mix(vec3(.68,.82,1.),vec3(1.),core)*a,a);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const view=gl.getUniformLocation(program,'viewSize'),buffer=gl.createBuffer(),data=new Float32Array(MAX_PARTICLES*6);
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,24,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,24,16);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 canvas.after(layer);
 return {layer,draw(flakes,w,h,time){
  if(gl.isContextLost())return false;
  if(layer.width!==canvas.width||layer.height!==canvas.height){layer.width=canvas.width;layer.height=canvas.height}
  if(layer.style.cssText!==canvas.style.cssText)layer.style.cssText=canvas.style.cssText;
  gl.viewport(0,0,layer.width,layer.height);gl.uniform3f(view,w,h,layer.width/w);
  let k=0;for(const f of flakes){
   data[k++]=f.x;data[k++]=f.y;data[k++]=f.r;
   const central=Math.min(1,Math.abs(f.x/w-.56)*3.5);
   data[k++]=f.alpha*(.52+.48*central)*(.92+.08*Math.sin(f.phase+time*1.5));
   data[k++]=f.depth;data[k++]=f.phase+time*(.48+f.depth*.73)*Math.cos(f.phase);
  }
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,k);gl.drawArrays(gl.POINTS,0,flakes.length);
  return true;
 },dispose(){layer.remove();gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}};
}

const COMPOSER = '[data-codex-composer-root] [data-composer-appearance][data-composer-surface-variant]';
const ACTIVE_ROW = '[data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-active="true"]';
const IN_SIDEBAR = '[data-app-shell-leading-sidebar], [data-sidebar-navigation-root]';
const SHELL = '[data-app-shell-frame][data-app-shell-page-surface]';
const DEFAULT_MAIN = 'main[data-app-shell-main-surface="default"]';
const SHELL_FALLBACK = '[data-app-shell-frame]';
const INACTIVE = '[data-codex-inactive-chat-pane]';
const CONTEXTUAL = '[data-plugin-contextual-navigation], [data-plugin-contextual-sidebar]';
const TAU = Math.PI * 2;
const MAX_PIXELS = 5_400_000;
const MAX_EDGE_SAMPLES = 900;
const MAX_PARTICLES = 420;
const LAYOUT_INTERVAL = 1250;
const FRAME_INTERVAL = 1000 / 60;
const mounted = new WeakMap();
const noop = () => {};
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const number = (n, fallback, min, max) =>
  Number.isFinite(n) ? clamp(n, min, max) : fallback;

function intersect(a, b) {
  return {
    left: Math.max(a.left, b.left), right: Math.min(a.right, b.right),
    top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom),
  };
}

function area(rect) {
  return Math.max(0, rect.right - rect.left) * Math.max(0, rect.bottom - rect.top);
}

function sprites(doc, darkInk) {
  return [0, 1, 2].map((i) => {
    const buffer = doc.createElement('canvas');
    buffer.width = buffer.height = 32;
    const ctx = buffer.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(i === 2 ? 0.23 : 0.46, i === 2 ? '#f4faffb0' : '#f5faffed');
    if (darkInk) grad.addColorStop(0.7, '#6f8696a0');
    grad.addColorStop(1, darkInk ? '#6f869600' : '#e6f3ff00');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    return buffer;
  });
}

/**
 * Mount opt-in, visual-only snow over a connected renderer root.
 * @param {Document|Element} root app viewport; other anchors are scoped to it
 * @param {object} [options]
 * @returns {() => void} idempotent cleanup
 */
function mountSnow(root, options = {}) {
  if (!root || (root.nodeType !== 9 && root.nodeType !== 1)) {
    throw new TypeError('mountSnow expects a Document or a connected Element');
  }
  const doc = root.nodeType === 9 ? root : root.ownerDocument;
  const win = doc.defaultView;
  if (!win || !doc.body || !root.isConnected) {
    throw new TypeError('mountSnow requires a connected renderer with a body');
  }
  if (mounted.has(root)) return mounted.get(root);
  const config = options ?? {};
  const density = number(config.density, 1, 0, 1.5);
  if (config.enabled === false || density === 0) return noop;
  const particleLimit = Math.floor(number(config.maxParticles, 350, 0, MAX_PARTICLES));
  const dprLimit = number(config.maxDpr, 1.5, 0.5, 1.65);
  const zIndex = Math.trunc(number(config.zIndex, 40, -32768, 2147483647));
  const media = win.matchMedia('(prefers-reduced-motion: reduce)');
  const contrast = win.matchMedia('(forced-colors: active)');

  const canvas = doc.createElement('canvas');
  canvas.dataset.fluxSnow = '';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('role', 'presentation');
  canvas.setAttribute('inert', '');
  Object.assign(canvas.style, {
    position: 'fixed', left: '0px', top: '0px', width: '0px', height: '0px',
    margin: '0', padding: '0', border: '0', display: 'none',
    background: 'transparent', zIndex: String(zIndex), userSelect: 'none', contain: 'strict',
  });
  canvas.style.setProperty('pointer-events', 'none', 'important');
  const ctx = canvas.getContext('2d');
  if (!ctx) return noop;
  backgroundPlane()?.prepend(canvas);
  let since=0,draws=0;let field=null,quality=1,slow=0,good=0,dirty=true,lastFrost=-1000,lastMelt=0;
  if(config.gpu&&particleLimit)try{field=createField(canvas)}catch(e){console.warn('Flow snow 2D',e)}
  canvas.dataset.engine=field?'webgl2':'2d';

  let stopped = false;
  let handle = null;
  let layoutDirty = true;
  let nextLayout = 0;
  let lastTime = null;
  let elapsed = 0;
  let width = 0;
  let height = 0;
  let reduced = false;
  let edges = [];
  let flakes = [];
  let atlas = null;
  let sheetLooksLight = false;
  let observed = new Set();
  const rootElement = root.nodeType === 9 ? doc.documentElement : root;

  function schedule() {
    if (!stopped && !doc.hidden && handle === null) {
      handle = win.requestAnimationFrame(frame);
    }
  }

  function invalidate() {
    layoutDirty = true;
    schedule();
  }

  function suspendOrRefresh() {
    lastTime = null;
    if (doc.hidden && handle !== null) {
      win.cancelAnimationFrame(handle);
      handle = null;
    } else if (!doc.hidden) {
      invalidate();
    }
  }

  const resize = typeof win.ResizeObserver === 'function'
    ? new win.ResizeObserver(invalidate)
    : null;
  const mutations = typeof win.MutationObserver === 'function'
    ? new win.MutationObserver((records) => {
      if (records.some(({ target, type, addedNodes, removedNodes, attributeName: recordsAttribute }) => {
        if (target === canvas) return false;
        if (type === 'attributes') {
          return !['class', 'style'].includes(recordsAttribute)
            || target === rootElement || target.matches(anchorQuery);
        }
        return [...addedNodes, ...removedNodes].some((node) => node !== canvas
          && node.nodeType === 1 && (node.matches(anchorQuery) || node.querySelector(anchorQuery)));
      })) invalidate();
    })
    : null;
  const anchorQuery = [COMPOSER, ACTIVE_ROW, IN_SIDEBAR, SHELL_FALLBACK, DEFAULT_MAIN, INACTIVE, CONTEXTUAL].join(',');
  const attr = [
    'data-codex-composer-root', 'data-composer-appearance', 'data-composer-surface-variant',
    'data-app-action-sidebar-thread-row', 'data-app-action-sidebar-thread-active', 'data-app-shell-frame',
    'data-app-shell-leading-sidebar', 'data-sidebar-navigation-root', 'data-app-shell-page-surface',
    'data-reduced-motion', 'hidden', 'data-codex-inactive-chat-pane', 'data-app-shell-main-surface',
    'data-plugin-contextual-navigation', 'data-plugin-contextual-sidebar', 'class', 'style',
  ];

  function dispose() {
    if (stopped) return;
    stopped = true;
    if (handle !== null) win.cancelAnimationFrame(handle);
    handle = null;
    resize?.disconnect();
    mutations?.disconnect();
    doc.removeEventListener('visibilitychange', suspendOrRefresh);
    doc.removeEventListener('scroll', invalidate, true);
    win.removeEventListener('resize', invalidate);
    for (const query of [media, contrast]) {
      if (query.removeEventListener) query.removeEventListener('change', suspendOrRefresh);
      else query.removeListener?.(suspendOrRefresh);
    }
    field?.dispose();canvas.remove();
    canvas.width = canvas.height = 1;
    edges = [];
    flakes = [];
    atlas = null;
    observed.clear();
    if (mounted.get(root) === dispose) mounted.delete(root);
  }

  function findAnchor(selector, scope, clipAncestors = false, excluded = '', required = '') {
    let picked = null;
    let largest = 0;
    const elements = root.nodeType === 1 && root.matches(selector)
      ? [root, ...root.querySelectorAll(selector)] : root.querySelectorAll(selector);
    for (const element of elements) {
      if ((excluded && element.closest(excluded)) || (required && !element.closest(required))) continue;
      const rect = element.getBoundingClientRect();
      let visible = intersect(rect, scope);
      if (area(visible) <= largest) continue;
      const css = win.getComputedStyle(element);
      if (css.visibility !== 'visible' || css.opacity === '0') continue;
      if (clipAncestors) {
        for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
          const parentStyle = win.getComputedStyle(ancestor);
          if (parentStyle.opacity === '0') {
            visible.right = visible.left;
            break;
          }
          const clipX = /^(hidden|clip|scroll|auto|overlay)$/.test(parentStyle.overflowX);
          const clipY = /^(hidden|clip|scroll|auto|overlay)$/.test(parentStyle.overflowY);
          if (clipX || clipY) {
            const ar = ancestor.getBoundingClientRect();
            if (clipX) {
              visible.left = Math.max(visible.left, ar.left);
              visible.right = Math.min(visible.right, ar.right);
            }
            if (clipY) {
              visible.top = Math.max(visible.top, ar.top);
              visible.bottom = Math.min(visible.bottom, ar.bottom);
            }
          }
          if (ancestor === rootElement) break;
        }
        if (rect.top < visible.top - 0.5) continue;
      }
      const size = area(visible);
      if (size > largest) {
        largest = size;
        picked = { element, rect, visible, css };
      }
    }
    return picked;
  }

  function looksLight(start) {
    if (config.background === 'light') return true;
    if (config.background === 'dark') return false;
    for (let element = start; element; element = element.parentElement) {
      const color = win.getComputedStyle(element).backgroundColor;
      const rgb = /^rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?\)$/.exec(color);
      if (rgb && (rgb[4] === undefined || Number(rgb[4]) > 0.4)) {
        return +rgb[1] * 0.213 + +rgb[2] * 0.715 + +rgb[3] * 0.072 > 155;
      }
    }
    return false;
  }

  function makeEdge(previous, anchor, key, x, right, y, cap) {
    const length = right - x;
    if (length < 18 || y < 2 || y > height + 1) return null;
    const count = Math.min(MAX_EDGE_SAMPLES, Math.ceil(length / 2.7) + 1);
    const step = length / (count - 1);
    const phase = previous?.phase ?? Math.random() * TAU;
    const floor = key === 'bottom';
    let points = previous?.points;
    if (!points || points.length !== count) {
      const old = points;
      points = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        if (old) {
          points[i] = old[Math.round(i / (count - 1) * (old.length - 1))];
        } else {
          const p = i * step;
          const tone = 1 + Math.sin(p * (floor ? 0.018 : 0.035) + phase) * 0.24
            + Math.cos(p * 0.061 + 2 * phase) * 0.13 + Math.sin(p * 0.19 + phase) * 0.07;
          const taper = floor ? 1 : Math.min(1, p / 12, (length - p) / 12);
          points[i] = taper*((floor?4.65:2.95)+tone*cap*(floor?.32:.42)*(.66+.37*Math.sin(p*.023+phase)+.21*Math.cos(p*.071+phase)+.12*Math.sin(p*1.83)+.09*Math.cos(p*.373)));
        }
      }
    }
    return { anchor, key, x, right, y, cap, floor, points, phase, step };
  }

  function measure() {
    const viewport = { left: 0, top: 0, right: doc.documentElement.clientWidth,
      bottom: doc.documentElement.clientHeight };
    const scope = root.nodeType === 9 ? viewport : intersect(root.getBoundingClientRect(), viewport);
    if (area(scope) < 1 || (root.nodeType === 1 && win.getComputedStyle(root).visibility !== 'visible')) {
      canvas.style.display = 'none';if(field)field.layer.style.display='none';
      width = height = 0;
      return;
    }
    const nextWidth = scope.right - scope.left;
    const nextHeight = scope.bottom - scope.top;
    if (nextWidth !== width || nextHeight !== height) {
      if (width && height) {
        for (const f of flakes) {
          f.x *= nextWidth / width;
          f.y *= nextHeight / height;
        }
      } else flakes = [];
      width = nextWidth;
      height = nextHeight;
    }
    Object.assign(canvas.style, {
      display: 'block', left: scope.left + 'px', top: scope.top + 'px',
      width: width + 'px', height: height + 'px',
    });
    const dpr = Math.min(win.devicePixelRatio || 1, dprLimit,
      4096 / width, 4096 / height, Math.sqrt(MAX_PIXELS / (width * height)));
    const pixelsX = Math.max(1, Math.floor(width * dpr));
    const pixelsY = Math.max(1, Math.floor(height * dpr));
    if (canvas.width !== pixelsX) canvas.width = pixelsX;
    if (canvas.height !== pixelsY) canvas.height = pixelsY;
    ctx.setTransform(pixelsX / width, 0, 0, pixelsY / height, 0, 0);

    const shell = findAnchor(DEFAULT_MAIN, scope, false, CONTEXTUAL)
      ?? findAnchor(SHELL, scope, false, CONTEXTUAL)
      ?? findAnchor(SHELL_FALLBACK, scope, false, CONTEXTUAL);
    const composer = findAnchor(COMPOSER, scope, true, INACTIVE)
      ?? findAnchor('[data-codex-composer-root] [data-composer-appearance], [data-codex-composer-root]',scope,false,INACTIVE);
    const row = findAnchor(ACTIVE_ROW, scope, true, CONTEXTUAL, IN_SIDEBAR)
      ?? findAnchor('[data-app-action-sidebar-thread-active=true], [data-sidebar-destination][aria-current=page]',scope,true,CONTEXTUAL);
    const active = new Set([rootElement, shell?.element, composer?.element, row?.element].filter(Boolean));
    for (const old of observed) if (!active.has(old)) resize?.unobserve(old);
    for (const current of active) if (!observed.has(current)) resize?.observe(current);
    observed = active;

    const palette = looksLight(shell?.element ?? rootElement);
    if (!atlas || palette !== sheetLooksLight) atlas = sprites(doc, palette);
    sheetLooksLight = palette;
    const oldEdges = edges;
    const currentEdges = [];
    const drift = clamp(0.6 + density * 0.4, 0.6, 1.2);
    function add(key, target, cap) {
      const isFloor = key === 'bottom';
      const rect = target?.rect ?? scope;
      const vis = target?.visible ?? scope;
      const radius = parseFloat(target?.css.borderTopLeftRadius ?? '0') || 0;
      const margin = isFloor ? 0 : Math.min(key === 'composer' ? 19 : 9,
        rect.width * 0.12, Math.max(key === 'composer' ? 7 : 4, radius * 0.7));
      const anchor = target?.element ?? root;
      const previous = oldEdges.find((edge) => edge.key === key && edge.anchor === anchor);
      const edge = makeEdge(previous, anchor, key,
        Math.max(vis.left, rect.left + margin) - scope.left,
        Math.min(vis.right, rect.right - margin) - scope.left,
        (isFloor ? vis.bottom : vis.top + 0.6) - scope.top, cap * drift);
      if (edge) currentEdges.push(edge);
    }
    add('bottom', shell, clamp(height * 0.017, 7, 15));
    if (composer) add('composer', composer, 8.5);
    if (row) add('row', row, 6.3);
    edges = currentEdges;
  }

  function spawn(scatter) {
    const depth = Math.pow(Math.random(), 1.62);
    const soft = depth > 0.9;
    return {
      x: Math.random() * width,
      y: scatter ? Math.random() * height : -4 - Math.random() * 16,
      depth, soft,
      r: (0.75 + depth*depth*3.75) * (.78+Math.random()*.53) * (soft?1.63:1),
      alpha: (.42 + Math.random()*.52) * (soft?.52:depth<.25?.66:1),
      phase: Math.random() * TAU,
      fall: 13 + depth*depth*67 + Math.random()*13,
    };
  }

  function deposit(edge, index, flake) {dirty=true;
    for (let offset = -2; offset <= 2; offset++) {
      const i = index + offset;
      if (i < 0 || i >= edge.points.length) continue;
      const p = i * edge.step;
      const taper = edge.floor ? 1 : Math.min(1, p / 12, ((edge.points.length - 1) * edge.step - p) / 12);
      const limit = Math.max(edge.floor?5:3,edge.cap) * taper * (0.93 + 0.17 * Math.sin(p * 0.029 + edge.phase));
      if (limit <= 0 || edge.points[i] >= limit) continue;
      const amount = (1 - edge.points[i] / limit) * (0.3 + flake.r * 0.41)
        * (1 - Math.abs(offset) * 0.28) * (edge.floor ? 1.35 : 0.83);
      edge.points[i] = Math.min(limit, edge.points[i] + amount);
    }
  }

  function advance(dt) {
    elapsed += dt;
    if(elapsed-lastMelt>.65){lastMelt=elapsed;dirty=true;
     for(const e of edges)for(let j=0;j<e.points.length;j++) e.points[j]*=.9965;
    }
    const needed = Math.min(particleLimit, Math.round(width * height / (config.gpu?4350:3050) * density * quality));
    while (flakes.length < needed) flakes.push(spawn(true));
    flakes.length = needed;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const before = f.y;
      f.x += dt * (Math.sin(f.phase + elapsed * 0.79) * (10 + 18 * f.depth)
        + Math.sin(elapsed * 0.45 + f.y * 0.006) * 12 - 3);
      f.x+=dt*(Math.sin(elapsed*.64+f.y*.004)*15+Math.sin(f.x*.006+elapsed*.25)*8)*(.32+f.depth);
      f.y+=dt*f.fall*(.93+.12*Math.cos(elapsed+f.phase));
      if (f.x < -8) f.x += width + 16;
      else if (f.x > width + 8) f.x -= width + 16;
      let hit = null;
      for (const edge of edges) {
        if ((!edge.floor && f.depth > 0.86) || f.x < edge.x || f.x > edge.right) continue;
        const j = clamp(Math.round((f.x - edge.x) / edge.step), 0, edge.points.length - 1);
        const y = edge.y - edge.points[j] - f.r * 0.4;
        if (before <= y && f.y >= y && (!hit || y < hit.y)) hit = { edge, j, y };
      }
      if (hit) deposit(hit.edge, hit.j, f);
      if (hit || f.y > height + 7) flakes[i] = spawn(false);
    }
  }

  function paint(now) {
    if(field){
     if(reduced)field.layer.style.display='none';
     else if(!field.draw(flakes,width,height,elapsed)){field.dispose();field=null;canvas.dataset.engine='2d'}
     if(field&&!reduced&&(!dirty||now-lastFrost<90))return;
    }
    dirty=false;lastFrost=now;
    ctx.clearRect(0, 0, width, height);
    if (!reduced&&!field) {
      for (const f of flakes) {
        ctx.globalAlpha = f.alpha * (0.91 + 0.085 * Math.sin(elapsed * 1.36 + f.phase));
        ctx.drawImage(atlas[f.soft ? 2 : f.depth > 0.69 ? 1 : 0], f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
      ctx.globalAlpha = 1;
    }
    for (const edge of edges) {
      const { x, right, y, cap, points, step } = edge;
      const gradient = ctx.createLinearGradient(0, y - cap, 0, y);
      gradient.addColorStop(0, '#fbfdff');
      gradient.addColorStop(.58,'#e1f1ffed');gradient.addColorStop(.83,'#b2cfe5ba');
      gradient.addColorStop(1, sheetLooksLight ? '#8399acce' : '#6894bc42');
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 0; i < points.length; i++) ctx.lineTo(x + i * step, y - points[i]);
      ctx.lineTo(right, y);
      ctx.closePath();
      ctx.strokeStyle='#effaff85';ctx.lineWidth=.5;ctx.stroke();
      ctx.fillStyle = gradient;
      ctx.fill();
      if (sheetLooksLight) {
        ctx.strokeStyle = '#617b905e';
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffffbb';
      for (let i = 2; i < points.length - 2; i += 3) {
        if(points[i]>=1){
          const seed=Math.sin(i*78.23+edge.phase);
          ctx.fillRect(x+i*step,y-points[i]-.5-seed*1.35,.75+seed*.42,.82);
          if(seed>.46)ctx.fillRect(x+i*step+1.3,y-points[i]-2.5*seed,.65,.65);
        }
      }
    }
  }

  function frame(now) {
    handle = null;
    if (stopped || doc.hidden) return;
    if(working()){lastTime=null;schedule();return;}
    if (!root.isConnected || !canvas.isConnected) {
      dispose();
      return;
    }
    reduced = media.matches || doc.documentElement.getAttribute('data-reduced-motion') === 'true'
      || rootElement.getAttribute('data-reduced-motion') === 'true';
    if (contrast.matches) {
      canvas.style.display = 'none';if(field)field.layer.style.display='none';
      lastTime = null;
      return;
    }
    if (!reduced && lastTime !== null && now - lastTime < FRAME_INTERVAL - 2.0) {
      schedule();
      return;
    }
    if (layoutDirty || now >= nextLayout) {
      measure();dirty=true;lastFrost=-1000;
      layoutDirty = false;
      nextLayout = now + LAYOUT_INTERVAL;
    }
    if (!width || !height) {
      lastTime = null;
      return;
    }
    if (!reduced) {
      const dt = lastTime === null ? 0 : clamp((now - lastTime) / 1000, 0, 0.08);
      advance(dt * number(config.speed,1,0.4,2));
    }
    if(config.gpu&&lastTime!==null&&!reduced){
      const span=now-lastTime;
      slow=span>25?slow+1:Math.max(0,slow-1);good=span<21?good+1:0;
      if(slow>12){quality=Math.max(.52,quality-.12);slow=0}
      if(good>125){quality=Math.min(1,quality+.06);good=0}
    }
    paint(now);
    if(!reduced&&config.stats){
      if(!since||!lastTime){draws=0;since=now}
      else if(++draws&&now-since>=1000){
        config.stats(Math.round(draws*1000/(now-since)),field?'WebGL 2':'Canvas 2D');
        draws=0;since=now;
      }
    }
    lastTime = reduced ? null : now;
    if (!reduced && particleLimit > 0) schedule();
  }

  mounted.set(root, dispose);
  resize?.observe(rootElement);
  observed.add(rootElement);
  mutations?.observe(rootElement, { subtree: true, childList: true, attributes: true, attributeFilter: attr });
  if (rootElement !== doc.documentElement) {
    mutations?.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-reduced-motion'] });
  }
  doc.addEventListener('visibilitychange', suspendOrRefresh);
  doc.addEventListener('scroll', invalidate, { passive: true, capture: true });
  win.addEventListener('resize', invalidate, { passive: true });
  for (const query of [media, contrast]) {
    if (query.addEventListener) query.addEventListener('change', suspendOrRefresh);
    else query.addListener?.(suspendOrRefresh);
  }
  schedule();
  return dispose;
}


 return mountSnow})();
 let connectedPlane=null,current=weatherInitial%36, draft=null, key='', clear=()=>{};
 const bar=make(look,'div','weather');
 make(root,'style','',`
 .weather{display:grid;gap:7px;border-block:1px solid var(--edge);padding:12px 0;margin-top:8px}
 .weather>div{display:flex;gap:4px;align-items:center}
 .weather span{font-size:12px;color:var(--muted);width:42px}
 .weather button{flex:1;font-size:12px;min-height:30px;border-radius:9px;color:var(--ink);background:var(--wash)}
 .weather button[aria-pressed="true"]{background:linear-gradient(118deg,var(--ice),var(--lilac));color:#112036;font-weight:650}
 .weather button:focus-visible{outline:2px solid var(--ice)}
 .weather small{color:var(--muted);font-size:11px}
 `);
 const choices=[];
 for(const [title,labels,step] of [['窗景',['关闭','落雪','雨窗','玻璃'],1],['密度',['疏','适中','密'],4],['速度',['慢','自然','快'],12]]){
  const row=make(bar,'div');make(row,'span','',title);
  labels.forEach((label,i)=>{
   const selected=()=>Math.floor(current/step)%labels.length;
   const b=btn(row,'',title+' · '+label,()=>{
    current+=(i-selected())*step;draft=current+quality*36;refresh();
   },label);
   choices.push(()=>{b.setAttribute('aria-pressed',String(selected()===i));b.disabled=step>1&&(current%4===0||current%4===3)});
  });
 }
 const note=make(bar,'small');
 function rain(glass,density,speed,still){
  const layer=document.createElement('div');layer.dataset.flowWindow=glass?'glass':'rain';
  layer.inert=true;layer.setAttribute('aria-hidden','true');
  layer.style.cssText='position:fixed;inset:0;pointer-events:none!important;z-index:-1;overflow:hidden';
  const ns='http://www.w3.org/2000/svg',uid='flow'+Math.random().toString(36).slice(2);
  const defs=svg(layer,'svg',{width:0,height:0,'aria-hidden':'true'});
  defs.style.position='absolute';
  function lens(name,edge){
   const map=document.createElement('canvas');map.width=map.height=96;
   const ctx=map.getContext('2d'),im=ctx.createImageData(96,96);
   for(let y=0;y<96;y++)for(let x=0;x<96;x++){
    const u=(x-47.5)/48,v=(y-47.5)/48,k=(y*96+x)*4;
    const r=Math.min(1,Math.hypot(u,v));
    const power=1.9*Math.sqrt(1-r*r);
    const dx=edge?Math.sign(u)*Math.pow(Math.abs(u),15):u*power;
    const dy=edge?Math.sign(v)*Math.pow(Math.abs(v),15):v*power;
    im.data[k]=128-dx*122;im.data[k+1]=128-dy*122;im.data[k+3]=255;
   }
   ctx.putImageData(im,0,0);
   const f=svg(defs,'filter',{id:uid+name,x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'});
   svg(f,'feImage',{href:map.toDataURL(),x:'0%',y:'0%',width:'100%',height:'100%',preserveAspectRatio:'none',result:'flow'});
   svg(f,'feDisplacementMap',{in:'SourceGraphic',in2:'flow',scale:edge?9:7,xChannelSelector:'R',yChannelSelector:'G'});
   return 'url("#'+uid+name+'")';
  }
  const filter=quality===2?lens('optic',false):'';
  const drops=[],rand=(lo,hi)=>lo+(hi-lo)*Math.random();
  let w=innerWidth,h=innerHeight,frame=0,prev=0,clock=0;
  const trails=make(layer,'canvas');trails.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  const c=trails.getContext('2d');
  const resize=()=>{w=innerWidth;h=innerHeight;trails.width=w;trails.height=h};
  resize();
  function spawn(d,first){
   const large=d.large;
   d.x=rand(0,w);d.y=first?rand(0,h):large?-15:rand(0,h);
   d.r=large?rand(4,7.8):rand(.65,3.4);
   d.v=0;d.phase=rand(0,6.28);d.next=clock+rand(.1,3.8);
   const s=d.el.style;
   s.cssText='display:block;position:absolute;left:0;top:0;pointer-events:none;border-radius:48% 52% 51% 49% / 58% 56% 44% 42%;box-shadow:0 1px 2px #0004,inset 0 -.8px .8px #daefffb0,inset .45px 1px 1px #07162966;background:radial-gradient(ellipse at 30% 21%,#fff 0%,#d6edffa8 5%,transparent 15%),radial-gradient(ellipse at 60% 84%,#d4f1ff8f,transparent 39%),linear-gradient(145deg,#1d375a4d,transparent 53%,#accfff30)';
   s.opacity=large?.52:rand(.12,.32);
   if(large&&quality===2)s.backdropFilter=filter+' saturate(1.2)';
   place(d);
  }
  function place(d){
   const s=d.el.style;
   s.width=s.height=d.r*2+'px';
   s.transform='translate3d('+(d.x-d.r)+'px,'+(d.y-d.r)+'px,0) scaleY('+(1+Math.min(.69,d.v*.0038))+')';
  }
  const count=Math.min(quality===2?110:52,Math.round(w*h*density/19000)+9);
  for(let i=0;i<count;i++){const d={el:make(layer,'i'),large:i%13===0};drops.push(d);spawn(d,true)}
  function loop(now){
   if(document.hidden)return;
   if(working()||now-prev<(quality===2?27:48)){frame=requestAnimationFrame(loop);return}
   const dt=Math.min(.045,(now-prev)/1000)*speed;prev=now;clock+=dt;
   c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,'+Math.min(1,dt*1.5)+')';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';
   for(const d of drops){
    if(!d.large||clock<d.next)continue;
    const ox=d.x,oy=d.y;
    d.v=Math.min(210,d.v+dt*(48+2*d.r*d.r));
    d.y+=d.v*dt;d.x+=Math.sin(d.phase+d.y*.037)*d.v*.13*dt;
    if(d.y>h+18){spawn(d,false);continue}
    for(const b of drops){
     if(b===d||Math.abs(d.x-b.x)>d.r+b.r||Math.hypot(d.x-b.x,d.y-b.y)>d.r+b.r)continue;
     d.r=Math.min(10,Math.cbrt(d.r**3+b.r**3));d.x+=(b.x-d.x)*.14;spawn(b,false)
    }
    c.beginPath();c.moveTo(ox,oy);c.lineTo(d.x,d.y);c.strokeStyle='#b4daff10';c.lineWidth=d.r*.8;c.lineCap='round';c.stroke();
    if(Math.random()<dt*.93){d.next=clock+rand(.4,2.2);d.v=0;d.r=Math.max(3.9,d.r*.91)}
    place(d);
   }
   frame=requestAnimationFrame(loop);
  }
  function resume(){cancelAnimationFrame(frame);prev=performance.now();if(!document.hidden&&!still)frame=requestAnimationFrame(loop)}
  backgroundPlane()?.prepend(layer);resume();document.addEventListener('visibilitychange',resume);window.addEventListener('resize',resize);
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',resume);window.removeEventListener('resize',resize);layer.remove()};
 }

 function refresh(){
  try{
   const type=current%4, density=[.45,1,1.5][Math.floor(current/4)%3], speed=[.55,1,1.65][Math.floor(current/12)];
   const off=!!(mode&128)||force.matches||document.hidden, paused=!!(mode&32), still=reduce.matches||document.documentElement.dataset.reducedMotion==='true';
   const next=[current,quality,off,paused,still,!!backgroundPlane()].join('/');
   if(next===key&&connectedPlane===backgroundPlane())return;connectedPlane=backgroundPlane();
   key=next;clear();clear=()=>{};choices.forEach(fn=>fn());
   note.textContent=off?'流光已关闭或系统开启了高对比度':paused?'已暂停动效':still?'跟随系统减少动态':'所有账号共用 · 各窗口独立显示';
   if(off||!type||paused||quality===1||still||!backgroundPlane())return;
   if(type===1)clear=mount(document,{density,speed,maxParticles:Math.round((quality===2?170:85)*density),maxDpr:quality===2?1.5:1.1,gpu:true,zIndex:41,stats(fps,engine){if(active(look))note.textContent="5.0.0 · "+engine+" · 本窗落雪 "+fps+" 帧/秒"}});
   else if(type===2)clear=rain(false,density,speed,still);
   else{const bg=backgroundPlane();bg.setAttribute('data-crystal','');clear=()=>bg.removeAttribute('data-crystal')}
  }catch{note.textContent='窗景暂不可用，仍可正常切号'}
 }
 return {quality(q){quality=q;draft=current+36*q;refresh()},
 sync(v){if(draft===null&&Number.isInteger(v)&&v>=0&&v<108){current=v%36;const q=Math.floor(v/36);if(q!==quality){quality=q;applyQuality();notifyQuality()}}refresh()},
 take(){const v=draft;draft=null;return v}};
})();

make(look,'div','bottom','外观自动保存，所有流光账号共用');
function set(m){pending=mode=m;poor=0;budget=true;sampleAt=performance.now()+2600;theme()}
function theme(){
 const idx=mode&15,[name,a,b,c]=palettes[idx]||palettes[0];
 const html=document.documentElement,scheme=html.dataset.theme||html.style.colorScheme;
 const dark=html.classList.contains('dark')||scheme==='dark'||(!html.classList.contains('light')&&scheme!=='light'&&systemDark.matches);
 host.toggleAttribute('data-dark',dark);host.toggleAttribute('data-lite-ui',!!(mode&32));
 if(mode&128||force.matches)html.removeAttribute('data-silk-tone');
 else html.setAttribute('data-silk-tone',dark?'dark':'light');
 for(const [k,v] of Object.entries({ice:a,sky:b,lilac:c,wave:waveColor[signal]||a}))cssVar(host,'--'+k,v);

 samples.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx&&!(mode&144))));
 opts.forEach((b,i)=>b.setAttribute('aria-checked',String(!!(mode&options[i][1])!==(i===3))));
 sync()
}
function send(n){if(front()&&!action){action=n;return true}tell('请稍后重试');return false}
const refs=new Map();
let switching=0,switchTimer=0;
function choose(id){
 if(id===state.current){open(quota,toggle);return}
 if(!front()||!refs.has(id))return;
 if(action||switching||state.switching){tell('上一次操作还在进行，请稍候');return}
 dismiss();switching=id;movePill(state.current);send(100+id);tell('正在切换到 '+id+' 号');
 clearTimeout(switchTimer);switchTimer=setTimeout(()=>{switching=0;movePill(state.current);if(!state.switching)tell("未收到切换反馈，请重试")},5000)
}
function movePill(id){
 const item=refs.get(id)?.chip;
 if(!item||!host.hasAttribute('data-wide'))return;
 pill.style.width=item.offsetWidth+'px';pill.style.transform='translateX('+item.offsetLeft+'px)'
}
make(root,'style','',".card{position:relative;isolation:isolate}\n.halo{position:absolute;top:0;left:0;display:block;pointer-events:none;width:136px;height:136px;background:radial-gradient(closest-side,color-mix(in srgb,var(--ice) 13%,transparent),transparent);opacity:0;z-index:-1}\n:host([data-run]) .card:hover .halo{opacity:1;transition:opacity .15s}\n:host([data-run]) .preview g{transform-origin:center;animation:hum 1.55s ease infinite alternate}\n:host([data-run]) .preview g+g{animation-delay:-.8s}\n:host([data-run]) .preview:not(:hover) g{animation-duration:2.3s}\n:host([data-dark]) .sheet{background-color:color-mix(in srgb,var(--surface) 98%,transparent)}\n@media(prefers-reduced-transparency:reduce){:host([data-dark]) .sheet{background:var(--surface)}}");
function gauge(p,pct,size=34){
 const s=svg(p,'svg',{width:size,height:size,viewBox:'0 0 40 40',class:'gauge',fill:'none','aria-hidden':'true'});
 const attr={cx:20,cy:20,r:16,stroke:'currentColor','stroke-width':size<22?5:3.5};
 svg(s,'circle',attr);svg(s,'circle',{...attr,pathLength:100,'stroke-linecap':'round','stroke-dasharray':Math.max(0,Math.min(pct,100))+' 100'})
}
function highlight(card){
 let frame=0,rect,x=0,y=0;
 const glow=make(card,'i','halo');glow.setAttribute('aria-hidden','true');
 card.onpointerenter=()=>{rect=card.getBoundingClientRect()};
 card.onpointermove=e=>{
  if(!rect||!budget||!allowed())return;
  x=e.clientX-rect.left;y=e.clientY-rect.top;
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;glow.style.transform='translate3d('+(x-68)+'px,'+(y-68)+'px,0)'})
 }
}
function account(id){
 const chip=btn(strip,'chip','',()=>choose(id)),meter=make(chip,'span'),label=make(chip,'b'),num=make(chip,'em'),led=make(chip,'i','dot');
 const card=make(grid,'div','card'),row=make(card,'div','row'),title=make(row,'strong'),tag=make(row,'span','tag','当前');
 const change=btn(row,'switch','切换到 '+id+' 号',()=>choose(id),'切换'),status=make(card,'div','status'),dot=make(status,'i','dot'),info=make(status,'span');
 const values=make(card,'div','values'),detail=make(card,'div','detail');
 highlight(card);return {chip,meter,label,num,led,card,title,tag,change,dot,info,values,detail}
}
function ticks(){
 for(const node of grid.querySelectorAll('[data-until]')){
  const m=Math.ceil((Number(node.dataset.until)*1000-Date.now())/60000);
  const text=m<=0?'等待刷新':m>=1440?Math.floor(m/1440)+'天 '+Math.floor(m%1440/60)+'小时后重置':m>=60?Math.floor(m/60)+'时 '+m%60+'分后重置':m+' 分钟后重置';
  if(node.textContent!==text)node.textContent=text
 }
}
setInterval(()=>{if(active(quota)&&front())ticks()},15000);
function render(next){
 const prev=state;state={...next};
 const ids=new Set();
 for(const [i,a] of (state.accounts||[]).entries()){
  const id=Number(a.id);if(!Number.isInteger(id)||id<1||id>=1e6)continue;ids.add(id);
  const r=refs.get(id)||account(id);refs.set(id,r);
  const current=id===state.current,kind=current?signal:(state.signals?.[i]||0);
  const l=a.lines||[],name=id+'号',p=Number.isInteger(a.remaining)?[a.remaining+'%',a.remaining]:null;

  r.dot.dataset.kind=r.led.dataset.kind=kind;r.led.hidden=false;
  r.quotaState=a.status;r.info.textContent=names[kind]+(a.status?' · '+a.status:'');
  r.change.disabled=!!state.switching;r.chip.disabled=!!state.switching&&!current;
  r.change.textContent=id===state.switching?'切换中…':'切换';
  r.tag.hidden=!current;r.change.hidden=current;if(current)short.textContent=p&&!a.stale?p[0]+'%':name;
  for(const el of [r.card,r.chip]){el.setAttribute('aria-current',String(current));el.toggleAttribute('data-warn',!!a.warn)}
  r.chip.title=(current?'查看额度':'切换到 '+name)+' · '+names[kind]+(a.status?' · '+a.status:'')+(p?' · 取剩余比例较低的周期':'')+'\n'+l.join('\n');
  r.chip.setAttribute('aria-label',r.chip.title);
  const key=JSON.stringify(a);if(key===r.key)continue;r.key=key;
  r.title.textContent=a.title;r.label.textContent=name;r.num.textContent=(a.stale&&p?(a.status==='刷新中'?'…':'旧 '):'')+(p?a.period+' '+p[0]:'—');
  r.meter.replaceChildren();r.meter.hidden=!p||a.stale;if(p&&!a.stale)gauge(r.meter,Number(p[1]),15);
  r.values.replaceChildren();
  for(const [j,line] of l.entries()){
   const match=line.match(/^(.*?)\s+(\d+(?:\.\d+)?)%$/);
   if(!match){make(r.values,'div','text',line);continue}
   const metric=make(r.values,'div','metric');metric.toggleAttribute('data-low',Number(match[2])<=20);
   gauge(metric,Number(match[2]));const body=make(metric,'div'),lineRow=make(body,'div','line');
   make(lineRow,'span','',match[1]);make(lineRow,'b','',match[2]+'%');
   if(a.resets?.[j]>0){const t=make(body,'span');t.dataset.until=a.resets[j];t.title=new Date(a.resets[j]*1000).toLocaleString()}
  }
  const detail=(a.detail||'').split('\n').filter(s=>!l.some((v,k)=>a.resets?.[k]>0&&s.startsWith(v+'  '))).join('\n');
  r.detail.textContent=detail
 }
 for(const [n,r] of refs)if(!ids.has(n)){r.chip.remove();r.card.remove();refs.delete(n)}
 message.textContent=(state.accounts?.some(x=>x.status==='刷新中')?'正在刷新额度…':state.message)||(state.switching?'正在切换到 '+state.switching+' 号…':'');
 if(next.message&&next.message!==prev.message&&front()&&!shown)tell(next.message);
 if(next.switching||prev.switching||next.current!==prev.current||next.message){switching=0;clearTimeout(switchTimer)}
 if(active(quota))ticks();schedule()
}
const fx=document.createElement('div');fx.id='silk-tide';fx.inert=true;fx.setAttribute('aria-hidden','true');
const lights=[make(fx,'i','mist'),make(fx,'i','mist')];
const ribbon=svg(fx,'svg',{viewBox:'0 0 1200 260',preserveAspectRatio:'none',class:'silk',fill:'none'});
const ramp=svg(svg(ribbon,'defs',{}),'linearGradient',{id:'silk-spectrum-4'});
['var(--sl-a)','var(--sl-a)','var(--sl-b)','currentColor','var(--sl-c)','var(--sl-c)'].forEach((color,i)=>svg(ramp,'stop',{offset:[0,.19,.43,.64,.85,1][i],'stop-color':color,'stop-opacity':i===0||i===5?0:1}));
for(let n=0;n<20;n++)svg(ribbon,'path',{d:'M0 '+(97+n*4)+' C250 '+(300-n*11)+' 315 '+(28+n*9)+' 595 '+(161+n*2)+' S980 '+(9+n*8)+' 1200 '+(114+n*5),stroke:'url(#silk-spectrum-4)','stroke-width':n===5?1.6:1,opacity:n===5?.6:.26-Math.abs(n-6)*.014});
// A common 44.1 s time base for all visible surfaces. Focus affects cost only.
const tones=palettes.map(p=>p.slice(1).map(v=>[1,3,5].map(k=>parseInt(v.slice(k,k+2),16))));
const layer=new CSSStyleSheet();
document.adoptedStyleSheets=[...document.adoptedStyleSheets,layer];
layer.replaceSync(':root:root {}');
const rule=layer.cssRules[0].style;
let held=null,delayMs=0,previous='',formerMode=-1;
function useMotion(){return quality!==1&&!(mode&160)&&!reduce.matches&&!force.matches&&document.documentElement.dataset.reducedMotion!=='true'}
function tint(){
 const now=Date.now(),auto=!!(mode&16),moving=useMotion(),disabled=!!(mode&128)||force.matches;
 if(!auto){held=null;delayMs=0}
 else if(!moving&&held===null)held=now;
 else if(moving&&held!==null){delayMs+=now-held;held=null}
 const pos=auto?((held===null?now:held)-delayMs)/4900:mode&15;
 const index=((Math.floor(pos)%9)+9)%9,next=(index+1)%9;
 let t=pos-Math.floor(pos);t=t*t*(3-2*t);
 const trio=tones[index].map((row,j)=>'rgb('+row.map((v,k)=>Math.round(v+(tones[next][j][k]-v)*t)).join(',')+')');
 const stamp=trio.join('/')+mode;
 if(previous!==stamp){
  ['--sl-a','--sl-b','--sl-c'].forEach((key,j)=>{
   if(disabled)rule.removeProperty(key);else rule.setProperty(key,trio[j],'important');
   cssVar(fx,'--p'+j,trio[j]);
  });
  previous=stamp
 }
 for(const [k,v] of Object.entries({ice:trio[0],sky:trio[1],lilac:trio[2],wave:waveColor[signal]||trio[0]}))
   if(host.style.getPropertyValue('--'+k)!==v)cssVar(host,'--'+k,v);
 const caption=disabled?'原生界面':auto?'九色流转 · '+palettes[t>.5?next:index][0]:palettes[index][0];
 if(themeName.textContent!==caption)themeName.textContent=caption;
 if(formerMode!==mode){formerMode=mode;fx.removeAttribute('data-next')}
}
function pulseTint(){
 cycle=0;
 if(!document.hidden&&(!glassBusy&&!scrolling||formerMode!==mode))tint();
 if((mode&16)&&useMotion()&&!document.hidden&&!glassBusy&&!scrolling)
  cycle=setTimeout(pulseTint,front()&&budget?(quality===2?155:320):1200);
}
function notifyQuality(){sync()}
function sync(){
 applyQuality();
 const run=allowed()&&!scrolling;
 host.toggleAttribute('data-run',run);fx.toggleAttribute('data-soft',!!(mode&64)||!budget);
 if(mode&160||force.matches||quality===1)fx.remove();
 else if(!fx.isConnected){
  const m=document.querySelector('main[data-app-shell-main-surface="default"]');
  if(m&&getComputedStyle(m).position!=='static')m.prepend(fx);
 }
 fx.toggleAttribute('data-lite',!budget);
 fx.toggleAttribute('data-run',useMotion()&&!working()&&fx.isConnected);
 clearTimeout(cycle);pulseTint();
 hint.textContent=mode&128?'皮肤已关闭':mode&32?'动效已暂停':reduce.matches||document.documentElement.dataset.reducedMotion==='true'?'跟随系统减少动态':!budget?'低负载 · 配色继续流转':names[signal]
}
let lastBubble=null,previousThread=null;
function animateNew(el){
 if(!el||!allowed()||scrolling||!budget)return;
 el.animate([{opacity:.52,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:215,easing:'cubic-bezier(.2,.75,.2,1)'})
}
function showSignal(v){
 if(v===signal&&ready)return;
 signal=v;fx.dataset.state=v;host.dataset.state=v;host.toggleAttribute('data-active',v>=2&&v<=4);
 waveLabel.textContent=names[v];orb.title='流光外观 · '+names[v];orb.setAttribute('aria-label',orb.title);
 cssVar(host,'--wave',waveColor[v]||palettes[mode&15][1]);
 const r=refs.get(state.current);if(r){r.info.textContent=names[v]+(r.quotaState?' · '+r.quotaState:'');r.dot.dataset.kind=v}
 if(v===5&&allowed()&&budget&&fx.isConnected)ribbon.animate([{opacity:.4},{opacity:1},{opacity:.5}],{duration:1150});
 sync()
}
let main=null,composer=null,timeline=null,scanAt=0,sampleAt=performance.now()+3500,poor=0;
function observe(now){
 if(document.hidden||now<scanAt)return;
 scanAt=now+(front()?500:3000);
 if(!main?.isConnected)main=document.querySelector('main[data-app-shell-main-surface="default"]');
 if(!main){oldKey=null;showSignal(1);return}
 if(!composer?.isConnected||composer.closest('[data-codex-inactive-chat-pane]'))composer=Array.from(main.querySelectorAll('[data-codex-composer-root]')).find(x=>!x.closest('[data-codex-inactive-chat-pane]'));
 if(!timeline?.isConnected||timeline.closest('[data-codex-inactive-chat-pane]'))timeline=Array.from(main.querySelectorAll('[data-app-action-timeline-scroll]')).find(x=>!x.closest('[data-codex-inactive-chat-pane]'));
 const view=timeline||main;
 const turns=view.querySelectorAll('[data-turn-key],[data-talvt-turn-state]');
 const turn=turns[turns.length-1]||view;
 const key=turn.closest('[data-turn-key]')||turn;
 const thread=document.querySelector('[data-app-action-sidebar-thread-row][data-app-action-sidebar-thread-active=true]');
 const same=previousThread===thread&&key===oldKey;
 const raw=turn.getAttribute('data-talvt-turn-state')||turn.querySelector('[data-talvt-turn-state]')?.getAttribute('data-talvt-turn-state');
 const current=sel=>turn.matches(sel)||!!turn.querySelector(sel);
 const stop=composer?.querySelector('button:is([aria-label="Stop"],[aria-label="Stop generation"],[aria-label="Stop generating"],[aria-label="停止生成"],[aria-label="停止"],[aria-label="停止生成内容"],[aria-label="停止生成回覆"],[data-testid="stop-button"]):not([disabled])');
 const pulse=current('[data-live-response-surface]:not([data-live-response-surface=false]),[role=status][data-shimmer-visibility-root]');
 const busy=raw==='in_progress'||!!stop||pulse;
 const final=current('[data-local-conversation-final-assistant=true],[data-final-response=true]');
 const working=signal>=2&&signal<=4;
 let next=1;
 if(raw==='failed'||raw==='error'||current('[data-turn-error=true]'))next=6;
 else if(current('[data-codex-approval-surface=true]')||composer?.querySelector('[data-codex-approval-surface=true]'))next=7;
 else if(raw!=='cancelled'&&raw!=='complete'&&busy){
  if(current('[data-live-response-surface]:not([data-live-response-surface=false]) [data-activity-icon-slot],[data-turn-activity-window][data-open=true] [role=status][data-shimmer-visibility-root]'))next=4;
  else if(current('[data-thinking=true]'))next=3;
  else next=2
 }
 if(!same)successUntil=0;
 if(next===1&&same&&raw!=='cancelled'&&working&&(raw==='complete'||final&&!lastTurn))successUntil=now+3100;
 if(next!==1||raw==="cancelled")successUntil=0;else if(same&&successUntil>now)next=5;
 if(ready&&same&&!lastTurn&&final&&working)animateNew(turn.querySelector('[data-local-conversation-final-assistant=true],[data-final-response=true]'));
 if(ready&&previousThread!==thread&&thread&&allowed()&&budget)thread.animate([{opacity:.65},{opacity:1}],{duration:205});
 const bubble=turn.querySelector('[data-user-message-bubble]');
  if(ready&&bubble&&bubble!==lastBubble&&previousThread===thread&&busy){
  animateNew(bubble);
  if(composer&&allowed()&&budget&&!scrolling){
   const button=composer.querySelector('[data-composer-trailing-controls] button.bg-neutral-solid');
   button?.animate([{scale:1},{scale:.9},{scale:1.04},{scale:1}],{duration:290,easing:'ease-out'})
  }
 }
 lastBubble=bubble;previousThread=thread;oldKey=key;lastTurn=final;showSignal(next);ready=true;
 if(now>=sampleAt&&front()&&allowed()&&!scrolling&&fx.isConnected){sampleAt=now+13000;sample()}
}
// A short burst, not a permanent JS animation loop. Restore automatically after recovery.
function sample(){
 const start=performance.now();let prev=start,count=0,slow=0;
 function frame(t){
  if(!front()||scrolling||!allowed())return;
  if(t-prev>29)slow++;prev=t;count++;
  if(t-start<680)return requestAnimationFrame(frame);
  const good=count>=24&&slow<6;
  poor=good?0:poor+1;sampleAt=performance.now()+(good?13000:3700);if((poor<2)!==budget){budget=poor<2;sync()}
 }
 requestAnimationFrame(frame)
}
let endScroll=0,scrollStart=0;
document.addEventListener('scroll',e=>{
 if(!front()||!main?.contains(e.target))return;
 const now=performance.now();
 if(!scrolling&&now-scrollStart<85){scrolling=true;sync()}
 scrollStart=now;
 if(scrolling){clearTimeout(endScroll);endScroll=setTimeout(()=>{scrolling=false;sync()},190)}
},{capture:true,passive:true});
let toolbar=null,layoutPending=false,nextLayout=0;
const resize=new ResizeObserver(schedule);
function schedule(){if(!layoutPending){layoutPending=true;requestAnimationFrame(layout)}}
function layout(){
 layoutPending=false;
 if(!document.body)return;
 const target=Array.from(document.querySelectorAll('[data-app-shell-header-toolbar]')).find(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden');
 if(!target&&!document.querySelector('[data-app-shell-frame],[data-codex-composer-root]')){host.remove();return}
 if(toolbar!==target){resize.disconnect();toolbar=target;if(target)resize.observe(target);if(main?.isConnected)resize.observe(main)}
 let floating=!target||innerWidth<535;
 const parent=floating?document.body:target;
 if(host.parentNode!==parent){
  if(host.isConnected&&parent.moveBefore)parent.moveBefore(host,parent.firstChild);else parent.prepend(host)
 }
 const pane=document.querySelector('main[data-app-shell-main-surface="default"]')?.getBoundingClientRect();
 const room=Math.min(innerWidth,pane?.width||innerWidth);
 const reserved=260, available=room-reserved;
 host.toggleAttribute('data-float',floating);
 host.toggleAttribute('data-wide',!floating&&refs.size>0&&available>=145+refs.size*48);
 host.toggleAttribute('data-room',!floating&&room>=980);host.removeAttribute('data-tight');
 const fits=()=>{const r=rail.getBoundingClientRect();return r.left>=(pane?.left||0)&&r.width<=Math.max(156,available)&&r.right<=innerWidth-125&&r.top>=0&&r.bottom<Math.max(118,innerHeight*.22)&&target.scrollWidth<=target.clientWidth+2};
 if(!floating&&!fits())host.removeAttribute('data-room');
 if(!floating&&!fits())host.setAttribute('data-tight','');
 if(!floating&&!fits()){host.removeAttribute('data-wide');host.removeAttribute('data-tight')}
 if(!floating&&!fits()){
  host.setAttribute('data-float','');
  if(host.parentNode!==document.body){if(document.body.moveBefore)document.body.moveBefore(host,document.body.firstChild);else document.body.append(host)}
 }
 movePill(state.current);reposition()
}
new ResizeObserver(reposition).observe(quota);new ResizeObserver(reposition).observe(look);
for(const e of ['resize','pageshow'])window.addEventListener(e,schedule);
for(const e of ['focus','blur','pageshow'])window.addEventListener(e,()=>{scanAt=0;sync()});
document.addEventListener('visibilitychange',sync);
window.visualViewport?.addEventListener('resize',schedule);
window.visualViewport?.addEventListener('scroll',reposition);
for(const q of [reduce,force,systemDark])q.addEventListener('change',theme);
new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['class','style','data-theme','data-reduced-motion']});
make(root,'style','',`button:disabled{cursor:progress;opacity:.65}.sheet{scrollbar-gutter:stable}.message{overflow-wrap:anywhere}.toast{pointer-events:none;white-space:normal;overflow-wrap:anywhere}@media(max-width:440px){.grid{grid-template-columns:minmax(0,1fr)}.bottom{flex-wrap:wrap}.sheet{padding:12px}} `);
const settings=make(root,'section','sheet prefs');
title(settings,toggle,'工作台设置');
settings.append(controls);
make(settings,'div','res-note','外观由流光账号共用。轻量办公可随时暂停特效。');
const guide=make(settings,'div','guide');
for(const [a,b] of [['资源采样','查看资源时每 8 秒采样，收起后每 30 秒。'],['任务保护','后台满 15 分钟仅提醒。切回目标账号核对任务和草稿，手动确认后才可释放。'],['常驻账号','在资源页点「常驻」，保留需要持续工作的账号。']]){
 make(guide,'strong','',a);make(guide,'p','',b)
}
root.querySelector('.res-open').remove();const pages=[quota,manager.pane,look,settings];
for(const [k,page] of pages.entries()){
 const heading=page.querySelector('.title'),label=heading.querySelector('strong');
 label.textContent='流光';make(label,'small','','5.0');
 const logo=svg(heading,'svg',{width:24,height:24,viewBox:'0 0 32 32',fill:'none',stroke:'var(--accent)','stroke-width':3,'stroke-linecap':'round'});
 svg(logo,'path',{d:'M4 20Q10 4 16 16T28 12 M4 14Q10 -2 16 10T28 6 M4 26Q10 10 16 22T28 18'});
 heading.prepend(logo);
 const tabs=make(page,'div','flow-tabs');heading.after(tabs);
 for(const [i,name] of ['账号','资源','外观','设置'].entries()){
  const b=btn(tabs,'',i===1&&k===0?'资源管理':i===0&&k===1?'返回账号与额度':name,()=>{if(i===k)return;if(i===1)manager.draw();open(pages[i],i===2?orb:toggle)},name);
  b.setAttribute('aria-pressed',String(k===i));
 }
}
new ResizeObserver(reposition).observe(settings);
const quick=btn(rail,'quick','控制中心',()=>{manager.draw();open(manager.pane,quick)});
icon(quick,'M1 10h4l3-7 4 14 3-7h4');make(quick,'span','','控制中心');
const trend=make(manager.pane,'div','flow-chart');
manager.pane.querySelector('.res-total').after(trend);
const caption=make(trend,'div','flow-caption');
make(caption,'span','','私有提交趋势');
const detailCPU=make(caption,'span');
const chart=svg(trend,'svg',{viewBox:'0 0 360 56',preserveAspectRatio:'none',width:'100%',height:56});
svg(chart,'path',{d:'M0 14H360M0 32H360M0 50H360',stroke:'var(--edge)','stroke-dasharray':'3 4'});
const area=svg(chart,'path',{fill:'var(--accent)',opacity:.09});
const line=svg(chart,'path',{fill:'none',stroke:'var(--accent)','stroke-linejoin':'round','stroke-width':1.8});
const lastMark=svg(chart,'circle',{r:3,fill:'var(--accent)'});
const legend=make(trend,'div','flow-caption');
const startLabel=make(legend,'span'),endLabel=make(legend,'span');
const compact=make(look,'div','flow-caption','窗景只在底层显示 · 画质在设置中切换');
look.querySelector('.weather')?.before(compact);
let trendKey='';
function paintTrend(res){
 const points=res.history||[],live=res.items.filter(x=>x.running),valid=live.length&&live.every(x=>x.cpu!=null);
 detailCPU.textContent=valid?'CPU  '+live.reduce((n,x)=>n+x.cpu,0).toFixed(1)+'%':'CPU  —';
 const next=JSON.stringify(points);if(next===trendKey)return;trendKey=next;
 const values=points.map(p=>p.mb),lo=Math.min(...values),hi=Math.max(...values),span=Math.max(128,hi-lo),t=points.at(-1)?.sec||0;
 const range=Math.max(60,t-(points[0]?.sec||0));
 const path=points.map(p=>[355-350*(t-p.sec)/range,28-37*(p.mb-(lo+hi)/2)/span]);
 const d=path.length?'M'+path.map(p=>p.join(' ')).join(' L'):'';
 line.setAttribute('d',d);area.setAttribute('d',d?d+' V54 H'+path[0][0]+' Z':'');
 lastMark.style.display=d?'':'none';
 if(d){lastMark.setAttribute('cx',355);lastMark.setAttribute('cy',path.at(-1)[1])}
 startLabel.textContent=points.length<2?'等待连续采样':'最近 '+(t-points[0].sec>=60?Math.round((t-points[0].sec)/60)+' 分钟':(t-points[0].sec)+' 秒');
 endLabel.textContent=values.length?(values.at(-1)/1024).toFixed(2)+' GB':'—';
}
make(root,'style','',`
:host{--accent:#116c64;--surface:#f7faf9;--ink:#172f31;--muted:#54696c;--edge:#28494322;--wash:#266b6910;--tile:#ffffffba}
:host([data-dark]){--surface:#131c34;--ink:#eff3ff;--muted:#adbbd9;--edge:#bbd4ff28;--wash:#bbd0ff12;--accent:#a9ccff;--tile:#d6e5ff0c}
.rail{padding:3px 5px;height:34px;gap:3px;background:color-mix(in srgb,var(--surface) 88%,transparent)}
.chip{padding:0 9px;min-width:36px}.chip em,.chip>span,.res-open{display:none!important}
.chip .dot{position:static;order:-1;width:6px;height:6px;flex:none}
.chip .dot[data-kind="0"]{background:#929caf}.chip .dot[data-kind="1"],.chip .dot[data-kind="5"]{background:#36c49f}
.chip .dot[data-kind="2"],.chip .dot[data-kind="4"]{background:#549eff}.chip .dot[data-kind="3"]{background:#ae87ff}
.chip .dot[data-kind="6"]{background:#fb747b}.chip .dot[data-kind="7"]{background:#ffae58}
.quick{display:flex;gap:6px;align-items:center;min-height:26px;padding:0 10px;background:var(--wash);color:var(--accent);border-radius:14px;font-size:12px;font-weight:600}
.quick svg{width:16px;height:16px}.orb span{display:none!important}
:host([data-tight]) .quick span,:host([data-float]) .quick span{display:none}
.sheet{width:min(434px,calc(100vw - 16px));border-radius:21px;padding:17px 18px 18px;scrollbar-gutter:auto;background:radial-gradient(100% 55% at 10% 0%,#8fb9f724,transparent),radial-gradient(110% 65% at 100% 100%,#8e77ed1f,transparent),color-mix(in srgb,var(--surface) 90%,transparent);backdrop-filter:blur(24px) saturate(135%);box-shadow:inset 0 1px var(--shine),0 22px 55px #0003,0 2px 6px #02061012}
.title{margin:0 0 12px;gap:8px}.title strong{font-size:16px}.title small{font:11px "Segoe UI";color:var(--muted);padding:1px 6px;margin-left:8px;border:1px solid var(--edge);border-radius:6px;vertical-align:middle}
.flow-tabs{display:flex;gap:4px;padding:4px;background:var(--wash);border-radius:13px;border:1px solid var(--edge);margin-bottom:14px}
.flow-tabs button{flex:1;min-height:30px;border-radius:9px;color:var(--muted);font-size:13px;padding:5px}
.flow-tabs button[aria-pressed=true]{background:var(--surface);box-shadow:0 1px 5px #0001,inset 0 0 0 1px var(--edge);color:var(--accent);font-weight:650}
:host([data-dark]) .flow-tabs button[aria-pressed=true]{background:#afcaff29;color:white}
.res-total{gap:0;margin:10px 0 14px}.res-total div{border-radius:0;background:none;padding:0 10px}.res-total div+div{border-left:1px solid var(--edge)}.res-total b{font-size:20px;letter-spacing:-.5px}
.flow-chart,.res-row,.guide{border:1px solid var(--edge);background:var(--tile);border-radius:13px;padding:10px 12px;margin:7px 0}
.flow-chart{padding:10px 13px}.flow-caption{display:flex;align-items:center;justify-content:space-between;color:var(--muted);font-size:11.5px}
.flow-chart svg{display:block;margin:2px 0}.res-row{padding:8px 10px;gap:3px 6px}
.res-row[data-current]{background:color-mix(in srgb,var(--accent) 10%,transparent);border-color:color-mix(in srgb,var(--accent) 42%,transparent)}
.flow-parts{flex-basis:100%;color:var(--muted);font-size:11px}.flow-parts summary{cursor:pointer}.flow-parts div{margin-top:6px;line-height:1.7}.res-row b{font-size:13px}.res-row span{font-size:11.5px}.res-row small{margin-top:3px}
.res-row button{padding:6px 9px}.res-row[data-alert] span{color:var(--warn)}.res-row .review[disabled]{background:var(--wash);color:var(--muted)}
.res-note{margin:12px 2px}.guide p{color:var(--muted);margin:4px 0 14px}.guide p:last-child{margin-bottom:0}
.prefs .controls{display:grid;grid-template-columns:1fr}.prefs .opt{border-bottom:1px solid var(--edge);padding:10px 6px}
:host([data-lite-ui]) .sheet{background:var(--surface);backdrop-filter:none;animation:none!important;box-shadow:0 8px 25px #0002}
:host([data-lite-ui]) .orb g{animation:none!important}
@media(max-height:880px){.flow-chart svg{height:38px}.res-row{padding:6px 8px;margin:5px 0}.sheet{padding:13px}.res-total b{font-size:17px}.flow-tabs,.res-total,.title{margin-bottom:8px}}
@media(max-width:460px){.chip{min-width:25px;padding:0 5px}.quick span,.toggle span,.orb{display:none!important}.res-row>div{min-width:135px}.res-row button{padding:5px}.res-row{gap:4px}.sheet{padding:12px}}
@media(forced-colors:active),(prefers-reduced-transparency:reduce){.sheet{backdrop-filter:none;background:var(--surface)}}
`);


// Only the 20px refraction strip at the top of the panel is displaced.
const edgeSvg=svg(root,'svg',{width:0,height:0,'aria-hidden':true});
edgeSvg.style.position='absolute';
const lensFilter=svg(svg(edgeSvg,'defs',{}),'filter',{id:'silkMicroLens',x:'0%',y:'0%',width:'100%',height:'100%'});
svg(lensFilter,'feTurbulence',{type:'fractalNoise',baseFrequency:'.025 .11',numOctaves:'1',seed:'7',result:'micro'});
svg(lensFilter,'feDisplacementMap',{in:'SourceGraphic',in2:'micro',xChannelSelector:'R',yChannelSelector:'G',scale:'5'});
const glassSelect=make(settings,'div','glass-select');
settings.querySelector('.flow-tabs').after(glassSelect);
const modeButtons=make(glassSelect,'div','glass-modes');
const modeHelp=make(glassSelect,'small');
const modeLabels=['均衡','节能','极致'],modeDescriptions=['局部磨砂 · 输入与滚动时自动减负','静态柔光 · 暂停流转和窗景','增强折射和指针高光 · 忙碌时自动降档'];
const qualityButtons=[];
for(const i of [1,0,2]){
 const button=btn(modeButtons,'','画质 · '+modeLabels[i],()=>{weatherUI.quality(i);sync()},modeLabels[i]);
 qualityButtons[i]=button;
}
function applyQuality(){
 const html=document.documentElement;
 const disabled=!!(mode&128)||force.matches;
 const q=quality;
 const quiet=glassBusy||scrolling||!budget||document.hidden||!document.hasFocus()||!!(mode&32)||q===1;
 if(host.dataset.quality!==String(q)){
   host.dataset.quality=String(q);
   qualityButtons.forEach((button,k)=>button.setAttribute('aria-pressed',String(q===k)));
   modeHelp.textContent=modeDescriptions[q]
 }
 host.toggleAttribute('data-quiet',quiet);
 if(disabled){html.removeAttribute('data-silk-quality');html.removeAttribute('data-silk-quiet')}
 else{
  if(html.dataset.silkQuality!==String(q))html.dataset.silkQuality=String(q);
  html.toggleAttribute('data-silk-quiet',quiet);
 }
}
let releaseTimer=0,composing=false;
function restGlass(){
 clearTimeout(releaseTimer);
 if(!glassBusy){glassBusy=true;sync()}
 if(!composing)releaseTimer=setTimeout(()=>{glassBusy=false;sync()},480)
}
document.addEventListener('compositionstart',()=>{composing=true;restGlass()},true);
document.addEventListener('compositionend',()=>{composing=false;restGlass()},true);
document.addEventListener('beforeinput',restGlass,{capture:true,passive:true});
document.addEventListener('paste',restGlass,{capture:true,passive:true});
let glossRAF=0,glossAt=0;
root.addEventListener('pointermove',e=>{
 if(quality!==2||!allowed()||host.hasAttribute('data-quiet')||glossRAF||performance.now()-glossAt<48)return;
 const el=e.target.closest?.('.sheet,.rail');if(!el)return;
 const x=e.clientX;glossRAF=requestAnimationFrame(()=>{
  glossRAF=0;glossAt=performance.now();
  if(!el.getClientRects().length)return;
  const rect=el.getBoundingClientRect();
  el.style.setProperty('--glint',Math.round(100*(x-rect.x)/Math.max(1,rect.width))+'%')
 })
},{passive:true});

make(root,'style','',"/* 5.0. Local glass surfaces, no filters on the document, text or media. */\n:host{--surface:#f5f8fc;--wash:#31547a0c;--edge:#273e5e1c;--ink:#172537;--muted:#485a70;--accent:#18586a;--veil:#f7fbffb8;--lit:#ffffffd9;--rim:#ffffffb0;--pool:#1e486118;--shadow:#21365320;--cut:#1f37551a;--veil-strong:#f5f9fff2;--lens:blur(19px) saturate(150%);--glint:19%}\n:host([data-dark]){--surface:#192130;--wash:#e6f3ff0b;--edge:#e3f4ff20;--ink:#f5f8ff;--muted:#c1cddd;--accent:color-mix(in srgb,var(--ice) 73%,white);--veil:#121926b9;--lit:#ffffff68;--rim:#e7f6ff30;--pool:#02081536;--shadow:#00081648;--cut:#00051442;--veil-strong:#171f30f7}\n:host([data-quality=2]){--lens:blur(26px) saturate(170%)}\n:host([data-quiet]),:host([data-quality=1]),:host([data-lite-ui]){--lens:none;--veil:var(--veil-strong);--lit:var(--rim)}\n:host .sheet,:host([data-dark]) .sheet,:host .rail{\n background:radial-gradient(ellipse 86% 17% at var(--glint) -4%,var(--lit),transparent 85%),linear-gradient(128deg,color-mix(in srgb,var(--ice) 10%,transparent),transparent 42%,color-mix(in srgb,var(--lilac) 9%,transparent)),var(--veil)!important;\n backdrop-filter:var(--lens)!important;\n border:1px solid var(--rim)!important;\n box-shadow:inset 0 1px 0 var(--lit),inset 1px 0 0 var(--edge),inset 0 -1px 0 var(--cut),inset 0 -2px 5px var(--edge),0 1px 2px var(--cut),0 18px 53px var(--shadow),0 4px 12px var(--shadow)!important;\n color:var(--ink)\n}\n:host .rail{border-radius:20px;box-shadow:inset 0 1px var(--lit),inset 0 -1px var(--edge),0 3px 8px var(--shadow)!important}\n:host .sheet{border-radius:26px;scrollbar-width:thin;scrollbar-color:var(--rim) transparent}\n.title strong{font-size:17px;font-weight:650;letter-spacing:.04em}\n.title small{border:none;background:var(--wash);font-variant-numeric:tabular-nums}\n.title svg{filter:drop-shadow(0 2px 4px var(--pool))}\n.flow-tabs,.glass-modes{display:flex;gap:3px;padding:3px;background:var(--pool);box-shadow:inset 0 1px 2px var(--cut),0 1px 0 var(--edge);border:none;border-radius:17px}\n.flow-tabs button,.glass-modes button{color:var(--muted);flex:1;border-radius:14px;min-height:29px;padding:4px 7px;font-weight:500}\n:host .flow-tabs button[aria-pressed=true],:host .glass-modes button[aria-pressed=true],:host .quick{\n color:var(--ink);background:linear-gradient(155deg,#ffffff29,#ffffff04 55%,var(--edge)),color-mix(in srgb,var(--surface) 39%,var(--wash));box-shadow:inset 0 1px var(--lit),inset 0 0 0 1px var(--rim),0 2px 6px var(--shadow);font-weight:600}\n:host .pill{background:linear-gradient(154deg,#ffffff98,transparent 54%),linear-gradient(112deg,var(--ice),color-mix(in srgb,var(--lilac) 52%,white));box-shadow:inset 0 1px 1px white,inset 0 -1px 2px #192a452f,0 2px 7px var(--shadow)}\n:host .chip[aria-current=true]{color:#102031}\n:host .orb{border:none;background:transparent;box-shadow:none}\n:host .res-total{margin:14px 0 16px}\n:host .res-total b{font-size:22px;letter-spacing:-.5px;font-weight:600}\n.flow-chart,.guide,.preview{border:0;background:var(--wash);box-shadow:inset 0 1px 0 var(--edge);border-radius:16px}\n:host .flow-chart{padding:11px 14px}\n.flow-chart svg{overflow:visible}\n:host .res-row,:host .card{border:0;background:transparent;box-shadow:none;border-radius:0;margin:0;padding:11px 10px}\n:host .res-row+.res-row{border-top:1px solid var(--edge)}\n:host .res-row[data-current],:host .card[data-current]{border-color:transparent;border-radius:15px;background:linear-gradient(108deg,color-mix(in srgb,var(--ice) 17%,transparent),var(--wash));box-shadow:inset 0 1px var(--rim),inset 0 0 0 1px var(--edge)}\n:host .res-row[data-current]+.res-row{border-color:transparent}\n:host .res-row button{border-radius:14px;padding:6px 11px}\n:host .flow-caption,.res-note,.guide p{color:var(--muted);line-height:1.52}\n:host .res-row small{color:var(--muted)}\n.glass-select{margin-bottom:12px}.glass-select small{display:block;font-size:11.5px;color:var(--muted);margin:7px 4px 0}\n:host button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}\n@media(max-height:790px){:host .res-row{padding:8px 9px}:host .res-total{margin:9px 0 12px}}\n@media(max-width:460px){:host .res-row{padding:7px 4px}:host .res-row button{padding:5px 7px}}\n@media(prefers-reduced-transparency:reduce),(forced-colors:active){:host .sheet,:host([data-dark]) .sheet,:host .rail{backdrop-filter:none!important;background:var(--surface)!important}}\n@media(prefers-reduced-motion:no-preference){:host(:not([data-quiet])) .flow-tabs button,:host(:not([data-quiet])) .res-row button{transition:background-color .18s,box-shadow .18s}:host(:not([data-quiet])) .flow-tabs button:hover{background-color:var(--wash)}}\n\n:host([data-quality=\"2\"]:not([data-quiet])) .sheet::after{\n content:\"\";position:absolute;pointer-events:none;inset:0 0 auto;height:20px;border-radius:25px 25px 0 0;\n backdrop-filter:url(\"#silkMicroLens\");background:linear-gradient(180deg,var(--edge),transparent);\n mask-image:linear-gradient(black,transparent)}\n:host([data-quiet]) .sheet::after{content:none}\n:host([data-quiet]) .orb g,:host([data-quiet]) .preview g{animation-play-state:paused!important}\n");
theme();
globalThis.__silkUi=(flags,data)=>{
 const wx=flags>=256?(flags>>>8)-1:weatherInitial;flags&=255;
 const now=performance.now();
 if((!host.isConnected||!toolbar||!toolbar.isConnected)&&now>nextLayout){nextLayout=now+2200;layout()}
 if(mode!==flags&&pending<0){mode=flags;theme()}
 if(quality!==1&&!document.hidden&&!fx.isConnected&&!(mode&160)&&!force.matches)sync();
 weatherUI.sync(wx);
 const serialized=JSON.stringify(data);if(serialized!==last){render(data);last=serialized}
 observe(now);
 try{manager.update()}catch{}
 if(action){const n=action;action=0;if(n<4000000||manager.check(now,true)===1)return 1000+n}
 if(pending>=0){const m=pending;pending=-1;return m}
 const changed=weatherUI.take();if(changed!==null)return 300+changed;
 const usable=host.isConnected&&!!host.getClientRects().length&&!!main?.isConnected&&!!composer?.isConnected&&!!composer.getClientRects().length&&!!state.current;
 const reply=host.isConnected?(front()?-10:-20)-signal-(usable?30:0):-2;
 return usable?reply-100*manager.check(now)-(active(manager.pane)&&front()?1000:0):reply
};
return globalThis.__silkUi(style,board)
})
