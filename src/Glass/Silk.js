(function(style,board){
'use strict';
const slotLabel=id=>id;
if(window.top!==window||!document.body)return -3;
if(globalThis.__silkUi)return globalThis.__silkUi(style,board);
const q04initial=style>>>16;style&=65535;const weatherInitial=style>=256?(style>>>8)-1:19;style&=255;
let quality=Math.floor(weatherInitial/36)%3,glassBusy=false;
const invalidPane='[hidden],[inert],[aria-hidden="true"],[data-codex-inactive-chat-pane]:not([data-codex-inactive-chat-pane="false"])';
const surfaceQuery='main[data-app-shell-main-surface],[data-app-shell-main-surface="default"]';
const composerQuery='[data-codex-composer-root]',streamQuery='[data-app-action-timeline-scroll]';
function visiblePane(e){
 if(!e?.isConnected||e.closest(invalidPane))return false;
 if(e.checkVisibility&&!e.checkVisibility({visibilityProperty:true,contentVisibilityAuto:true}))return false;
 const r=e.getBoundingClientRect();
 return r.width>4&&r.height>3&&r.bottom>0&&r.right>0&&r.left<innerWidth&&r.top<innerHeight
}
function visibleChild(parent,selector){
 if(!parent)return null;
 const active=document.activeElement?.closest(selector);
 if(active&&active!==parent&&parent.contains(active)&&visiblePane(active))return active;
 const first=parent.querySelector(selector);
 if(!first||visiblePane(first))return first;
 for(const e of parent.querySelectorAll(selector))if(e!==first&&visiblePane(e))return e;
 return null
}
let cachedSurface=null,routeAt=-1;
function backgroundPlane(refresh=false){
 const t=performance.now();
 if(refresh!==true&&t<routeAt&&(cachedSurface===null||cachedSurface.isConnected))return cachedSurface;
 routeAt=t+310;
 let best=null,score=-1;
 const candidates=new Set(document.querySelectorAll(surfaceQuery));
 for(const ed of document.querySelectorAll(composerQuery)){
  const container=ed.closest(surfaceQuery)||ed.closest('main,[data-app-shell-main-pane]');
  if(container)candidates.add(container)
 }
 for(const node of candidates){
  if(!visiblePane(node))continue;
  const input=visibleChild(node,composerQuery),scroll=visibleChild(node,streamQuery);
  if(!input&&!scroll&&node.getAttribute('data-app-shell-main-surface')!=='default')continue;
  const v=(node.contains(document.activeElement)?8:0)+(input?4:0)+(scroll?2:0)+(node===cachedSurface?1:0);
  if(v>score){best=node;score=v}
 }
 cachedSurface=best;return best
}

const working=()=>glassBusy||scrolling||!budget||quality===1||!front()||!!(mode&128);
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
const quick=btn(rail,'quick','控制中心',()=>open(look,quick));
const toast=make(root,'div','toast');toast.popover='manual';toast.setAttribute('role','status');
const quota=make(root,'section','sheet quota'),look=make(root,'section','sheet look');
const cssVar=(el,key,val)=>el.style.setProperty(key,val);
let mode=style,pending=-1,action=0,last='',state={},signal=1,successUntil=0,oldKey=null,lastTurn=null;
let anchor=null,shown=null,hideTimer=0,ready=false,budget=true,scrolling=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),force=matchMedia('(forced-colors: active)'),systemDark=matchMedia('(prefers-color-scheme: dark)');
const front=()=>document.hasFocus()&&!document.hidden;
const allowed=()=>quality!==1&&!glassBusy&&front()&&!(mode&128)&&!reduce.matches&&!force.matches&&document.documentElement.dataset.reducedMotion!=='true';
const active=(el)=>el.matches(':popover-open');
const lightShell=()=>document.documentElement.dataset.silkTone==='light';
// An auto popover is light-dismissed on pointerup, before the trusted click.
// Remember the opener only for that same gesture, never for keyboard clicks.
for(const trigger of [toggle,quick]){
 let closeOnClick=false;
 trigger.addEventListener('pointerdown',event=>{
  closeOnClick=event.isPrimary&&event.button===0&&lightShell()&&anchor===trigger&&!!shown&&active(shown)
 },true);
 trigger.addEventListener('pointercancel',()=>{closeOnClick=false});
 trigger.addEventListener('click',event=>{
  const closing=closeOnClick&&event.isTrusted&&event.detail>0&&lightShell();
  closeOnClick=false;
  if(!closing)return;
  event.stopImmediatePropagation();
  if(shown&&active(shown))dismiss();
  else shown=null;
  trigger.focus({preventScroll:true})
 },true)
}
function position(el,button){
 if(!active(el))return;
 const rect=button.getBoundingClientRect(),vv=window.visualViewport;
 const x=(vv?.offsetLeft||0)+8,y=(vv?.offsetTop||0)+8,w=(vv?.width||innerWidth)-16,h=(vv?.height||innerHeight)-16;
 const above=rect.top-y-7,below=y+h-rect.bottom-7,room=Math.max(above,below),full=room<Math.min(218,h*.8);
 el.style.maxHeight=Math.max(0,Math.floor(full?h:Math.min(room,h)))+'px';el.style.maxWidth=Math.max(0,w)+'px';
 const ew=el.offsetWidth,eh=el.offsetHeight;
 const sheet=el.classList.contains('sheet');
 const offset=sheet&&lightShell()?Math.round(rect.left+(rect.width-ew)/2):sheet?x+w-ew-4:rect.right-ew;
 el.style.left=Math.max(x,Math.min(x+w-ew,offset))+'px';
 el.style.top=Math.max(y,Math.min(y+h-eh,full?y:above>below?rect.top-eh-7:rect.bottom+7))+'px';
}
function reposition(){if(shown)position(shown,anchor);if(active(toast))position(toast,toggle)}
function tell(s,ms=2100){
 if(!host.isConnected||!front()||!s)return;
 if(shown===quota){message.textContent=s;return}
 toast.textContent=s;if(!active(toast))toast.showPopover();position(toast,toggle);
 clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(active(toast))toast.hidePopover()},ms)
}
function dismiss(restore=true){
 if(shown&&active(shown)){
  shown.hidePopover();
  if(restore&&anchor?.isConnected)anchor.focus({preventScroll:true})
 }
 shown=null
}
function open(el,b){
 if(active(el)){dismiss();return}if(el===look)light52.home();
 const changing=lightShell()&&shown&&active(shown)&&anchor?.isConnected;
 const origin=changing?anchor:b;
 dismiss(!changing);if(active(toast))toast.hidePopover();
 shown=el;anchor=origin;if(el===quota)ticks();
 el.showPopover();position(el,origin);el.scrollTop=0;
 const target=lightShell()?el.querySelector('.flow-tabs button[aria-pressed=true]'):null;
 (target||el.querySelector('button')).focus({preventScroll:true});
}
function title(el,button,text){
 el.popover='auto';el.setAttribute('role','dialog');el.setAttribute('aria-label',text);
 button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
 el.ontoggle=()=>{if(!active(el)&&shown===el)shown=null;quick.setAttribute('aria-expanded',String(!!shown&&(lightShell()?anchor===quick:shown!==quota)));toggle.setAttribute('aria-expanded',String(lightShell()?!!shown&&anchor===toggle:shown===quota))};
 el.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){e.stopPropagation();e.preventDefault();dismiss();return}
  if(!lightShell()||e.ctrlKey||e.altKey||e.metaKey||!e.target.closest?.('.flow-tabs'))return;
  const options=Array.from(el.querySelectorAll('.flow-tabs button')),i=options.indexOf(e.target);
  const n=options.length;
  if(i<0||!n)return;
  const k=({ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1})[e.key];
  if(!Number.isInteger(k))return;
  e.preventDefault();e.stopPropagation();
  if(k!==i)selectPage(k)
 };
 const h=make(el,'div','title');make(h,'strong','',text);
 if(el===quota)icon(btn(h,'refresh','刷新额度',()=>{if(send(1))tell('正在刷新额度')}),'M16 8a6.3 6.3 0 1 0 0 5M16 3v5h-5');
 icon(btn(h,'close','关闭',dismiss),'M5 5l10 10M15 5 5 15')
}
title(quota,toggle,'账号与额度');title(look,quick,'流光外观');
const grid=make(quota,'div','grid'),message=make(quota,'div','message'),bottom=make(quota,'div','bottom');
message.setAttribute('role','status');
make(bottom,'span','','在工作台主面板添加账号');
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
 make(pane,'style','', '.res-total{flex-wrap:wrap}.res-total div{box-sizing:border-box;flex:1 0 24%}.res-total div b{white-space:nowrap;font-size:15px}.res-row small{overflow-wrap:anywhere}@media(max-width:460px){.res-total div{flex-basis:45%}}');
 const total=make(pane,'div','res-total'),labels=['运行账号','进程','私有驻留','私有提交'].map(s=>{const box=make(total,'div','',s);return make(box,'b')});
 const list=make(pane,'div'),status=make(pane,'div','message');
 status.setAttribute('role','status');
 pane.querySelector('.res-total').before(status);status.style.cssText='position:sticky;top:0;z-index:4;background:var(--surface);color:var(--ink);border-radius:8px';
 make(pane,'div','res-note','内存含该账号启动的工具。驻留指私有物理内存，提交还包含未驻留部分。');

 const rows=new Map();
 const mb=n=>n>=1024?(n/1024).toFixed(2)+' GB':n+' MB';
 let lastNote='',stamp='',lastCheck=-1,guard=0;
 function check(now,force=false){

  if(!force&&!document.hidden&&now-lastCheck<220&&lastCheck>=0)return guard;
  lastCheck=now;
  try{
   if(signal===7||signal>=2&&signal<=4||document.querySelector('[data-codex-approval-surface=true],[data-talvt-turn-state=in_progress],[data-testid="stop-button"]:not([disabled]),[data-live-response-surface=true]'))return guard=2;
   const boxes=document.querySelectorAll('[data-codex-composer-root]');
   if(!boxes.length||!main?.isConnected||!composer?.isConnected||(!document.hidden&&!composer.getClientRects().length))return guard=0;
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
  make(left,'b','',slotLabel(id)+' 号');const info=make(left,'span'),detail=make(left,'small');
  const pin=btn(line,'','常驻 '+slotLabel(id)+' 号',()=>request(2000000+id),'常驻');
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
  labels[2].textContent=partial||live.some(x=>x.resident==null)?'—':mb(live.reduce((a,x)=>a+x.resident,0));
  labels[3].textContent=partial?'采样中':mb(live.reduce((a,x)=>a+x.mb,0));
  for(const [id,r] of rows)if(!items.some(x=>x.id===id)){r.line.remove();rows.delete(id)}
  for(const x of items){
   const {line,info,detail,pin,act,more,parts}=rowFor(x.id),self=x.id===state.current;
   const why=x.pin?'常驻保护':x.risk===2||[2,3,4,7].includes(x.signal)?'任务保护':x.risk===3?'有草稿或附件':x.risk===4?'多窗口保护':x.risk!==1||![1,5].includes(x.signal)?'状态待核实':'';
   info.textContent=!x.running?'未运行':(self?'当前':('后台 '+x.minutes+' 分钟'))+(why?' · '+why:'');
   detail.textContent=!x.running?'可从账号栏启动':x.count?x.count+' 进程 · 驻留 '+(x.resident==null?'—':mb(x.resident))+' · 提交 '+mb(x.mb)+' · CPU '+(x.cpu==null?'采样中':x.cpu.toFixed(1)+'%'):'等待采样';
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
  status.textContent=res?.note||state.message||(res?.pending?'等待 '+slotLabel(res.pending)+' 号复检或确认':'');
 }
 new ResizeObserver(reposition).observe(pane);
 function update(){
  const res=state.resources;if(!res)return;
  if(!res.note)lastNote='';else if(res.note!==lastNote&&front()){lastNote=res.note;if(!active(pane)&&!res.pending)tell(res.note,6000)}
  const count=res.items.filter(x=>x.remind).length;
  const text=count?'资源管理 · '+count+' 待核对':'资源管理';
  if(entry.textContent!==text){quick.title=count?"控制中心 · "+text:"控制中心";entry.textContent=text;entry.toggleAttribute('data-alert',!!count);toggle.toggleAttribute('data-review',!!count)}
  if(active(pane)){const next=JSON.stringify([res,state.message,state.switching]);if(next!==stamp){stamp=next;draw()}}
 }
 make(root,'style','','.toggle[data-review]::after{content:"";width:6px;height:6px;position:absolute;top:2px;right:2px;border-radius:50%;background:var(--ice)}.toggle[data-review]{position:relative}');
 return {update,check,pane,draw,warn(){status.textContent='状态改变，已取消释放'}};
})();

const themeName=document.createElement('strong');

const choices=make(look,'div','choices'),controls=make(look,'div','controls');
const samples=palettes.map(([title,a,b,c],i)=>{
 const button=btn(choices,'swatch',title,()=>set(i));
 make(button,'i').style.background='radial-gradient(80% 145% at 7% 110%,'+a+',transparent),linear-gradient(145deg,#131833 8%,'+b+' 67%,'+c+')';
 make(button,'span','',title);return button
});
const master=btn(controls,'opt','启用流光',()=>set(mode^128),'启用流光');master.setAttribute('role','switch');make(master,'i');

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
  let handle = null, idleWake = 0;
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
    if (!stopped && !doc.hidden && !idleWake && handle === null) {
      handle = win.requestAnimationFrame(frame);
    }
  }

  function invalidate() {
    layoutDirty = true;
    schedule();
  }

  function suspendOrRefresh() {
    win.clearTimeout(idleWake);idleWake=0;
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
    win.clearTimeout(idleWake);idleWake=0;
    if (handle !== null) win.cancelAnimationFrame(handle);
    handle = null;
    resize?.disconnect();
    mutations?.disconnect();
    doc.removeEventListener('visibilitychange', suspendOrRefresh);
    doc.removeEventListener('scroll', invalidate, true);
    win.removeEventListener('resize', invalidate);
    win.removeEventListener('focus', suspendOrRefresh);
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
    if(working()){
      lastTime=null;
      idleWake=win.setTimeout(()=>{idleWake=0;schedule()},front()?150:700);
      return;
    }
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
  win.addEventListener('focus', suspendOrRefresh);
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
  let w=innerWidth,h=innerHeight,frame=0,prev=0,clock=0,idleRain=0;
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
   if(working()){idleRain=setTimeout(resume,front()?150:700);return}
   if(now-prev<(quality===2?27:48)){frame=requestAnimationFrame(loop);return}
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
  function resume(){clearTimeout(idleRain);cancelAnimationFrame(frame);prev=performance.now();if(!document.hidden&&!still)frame=requestAnimationFrame(loop)}
  window.addEventListener('focus',resume);
  backgroundPlane()?.prepend(layer);resume();document.addEventListener('visibilitychange',resume);window.addEventListener('resize',resize);
  return ()=>{window.removeEventListener('focus',resume);clearTimeout(idleRain);cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',resume);window.removeEventListener('resize',resize);layer.remove()};
 }

 function refresh(){
  try{
   const type=current%4, density=[.45,1,1.5][Math.floor(current/4)%3], speed=[.55,1,1.65][Math.floor(current/12)];
   const off=!!(mode&128)||force.matches||document.hidden, paused=quality===1, still=reduce.matches||document.documentElement.dataset.reducedMotion==='true';
   const surface=off||paused||still||!type?null:backgroundPlane();
   const next=[current,quality,off,paused,still].join('/');
   if(next===key&&connectedPlane===surface)return;connectedPlane=surface;
   key=next;clear();clear=()=>{};choices.forEach(fn=>fn());
   note.textContent=off?'流光已关闭或系统开启了高对比度':paused?'节能画质已暂停窗景':still?'跟随系统减少动态':'所有账号共用 · 各窗口独立显示';
   if(!surface)return;
   if(type===1)clear=mount(document,{density,speed,maxParticles:Math.round((quality===2?170:85)*density),maxDpr:quality===2?1.5:1.1,gpu:true,zIndex:41,stats(fps,engine){if(active(look))note.textContent="6.8.6 · "+engine+" · 本窗落雪 "+fps+" 帧/秒"}});
   else if(type===2)clear=rain(false,density,speed,still);
   else{const bg=backgroundPlane();bg.setAttribute('data-crystal','');clear=()=>bg.removeAttribute('data-crystal')}
  }catch{note.textContent='窗景暂不可用，仍可正常切号'}
 }
 return {reset(){current=0;draft=36*quality;refresh()},quality(q){quality=q;draft=current+36*q;refresh()},
 sync(v){if(draft===null&&Number.isInteger(v)&&v>=0&&v<108){current=v%36;const q=Math.floor(v/36);if(q!==quality){quality=q;applyQuality();notifyQuality()}}refresh()},
 take(){const v=draft;draft=null;return v}};
})();

make(look,'div','bottom','外观已自动保存 · 账号共用');
function set(m){pending=mode=m;poor=0;budget=true;sampleAt=performance.now()+2600;theme()}
let lastTheme='';
function theme(){
 const idx=mode&15,[name,a,b,c]=palettes[idx]||palettes[0];
 const html=document.documentElement,scheme=html.dataset.theme||html.style.colorScheme;
 const dark=html.classList.contains('dark')||scheme==='dark'||(!html.classList.contains('light')&&scheme!=='light'&&systemDark.matches);
 const stamp=[mode,dark,force.matches,reduce.matches,html.dataset.reducedMotion].join('/');
 if(stamp===lastTheme&&html.getAttribute('data-silk-tone')===(mode&128||force.matches?null:dark?'dark':'light'))return;
 lastTheme=stamp;
 host.toggleAttribute('data-dark',dark);
 if(mode&128||force.matches)html.removeAttribute('data-silk-tone');
 else html.setAttribute('data-silk-tone',dark?'dark':'light');
 for(const [k,v] of Object.entries({ice:a,sky:b,lilac:c,wave:waveColor[signal]||a}))cssVar(host,'--'+k,v);

 samples.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx&&!(mode&128))));
master.setAttribute('aria-checked',String(!(mode&128)));
 sync()
}
function send(n){if(front()&&!action){action=n;return true}tell('请稍后重试');return false}
const refs=new Map();
let switching=0,switchTimer=0;
function choose(id){
 if(id===state.current){open(quota,toggle);return}
 if(!front()||!refs.has(id))return;
 if(action||switching||state.switching){tell('上一次操作还在进行，请稍候');return}
 dismiss();switching=id;movePill(state.current);send(100+id);tell('正在切换到 '+slotLabel(id)+' 号');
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
 const change=btn(row,'switch','切换到 '+slotLabel(id)+' 号',()=>choose(id),'切换'),status=make(card,'div','status'),dot=make(status,'i','dot'),info=make(status,'span');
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
let lastRail=null;
function render(next){
 const prev=state;state={...next};
 const signature=JSON.stringify([next.accounts,next.signals,next.current,next.switching,signal]);
 if(signature!==lastRail){
 const ids=new Set();
 for(const [i,a] of (state.accounts||[]).entries()){
  const id=Number(a.id);if(!Number.isInteger(id)||id<1||id>=1e6)continue;ids.add(id);
  const r=refs.get(id)||account(id);refs.set(id,r);
  const current=id===state.current,kind=current?signal:(state.signals?.[i]||0);
  const key=JSON.stringify(a),badge=JSON.stringify([current,kind,state.switching]);
  if(r.key===key&&r.badge===badge)continue;
  r.badge=badge;
  const l=a.lines||[],name=id+'号',p=Number.isInteger(a.remaining)?[a.remaining+'%',a.remaining]:null;

  r.dot.dataset.kind=r.led.dataset.kind=kind;r.led.hidden=false;
  r.quotaState=a.status;r.info.textContent=names[kind]+(a.status?' · '+a.status:'');
  r.change.disabled=!!state.switching;r.chip.disabled=!!state.switching&&!current;
  r.change.textContent=id===state.switching?'切换中…':'切换';
  r.tag.hidden=!current;r.change.hidden=current;if(current)short.textContent=p&&!a.stale?p[0]:name;
  for(const el of [r.card,r.chip]){el.setAttribute('aria-current',String(current));el.toggleAttribute('data-warn',!!a.warn)}
  r.chip.title=(current?'查看额度':'切换到 '+name)+' · '+names[kind]+(a.status?' · '+a.status:'')+(p?' · 取剩余比例较低的周期':'')+'\n'+l.join('\n');
  r.chip.setAttribute('aria-label',r.chip.title);
  if(key===r.key)continue;r.key=key;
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
 lastRail=signature;schedule();
 }
 const notice=(state.accounts?.some(x=>x.status==='刷新中')?'正在刷新额度…':state.message)||(state.switching?'正在切换到 '+slotLabel(state.switching)+' 号…':'');
 if(message.textContent!==notice)message.textContent=notice;
 if(next.message&&next.message!==prev.message&&front()&&!shown)tell(next.message);
 if(next.switching||prev.switching||next.current!==prev.current||next.message){switching=0;clearTimeout(switchTimer)}
 if(active(quota))ticks()
}
const fx=document.createElement('div');fx.id='silk-tide';fx.inert=true;fx.setAttribute('aria-hidden','true');
// A cloned chat pane can contain an inert copy. Remove only a copy tagged by this instance.
const flowInstance=Math.random().toString(36).slice(2);
function forgetCopies(parent,original){
 for(const e of Array.from(parent.children))if(e!==original&&e.id===original.id&&e.inert&&e.dataset.flowInstance===flowInstance)e.remove();
}
fx.dataset.flowInstance=flowInstance;
const lights=[make(fx,'i','mist'),make(fx,'i','mist')];
const ribbon=svg(fx,'svg',{viewBox:'0 0 1200 260',preserveAspectRatio:'none',class:'silk',fill:'none'});
const ramp=svg(svg(ribbon,'defs',{}),'linearGradient',{id:'silk-spectrum-4'});
['var(--sl-a)','var(--sl-a)','var(--sl-b)','currentColor','var(--sl-c)','var(--sl-c)'].forEach((color,i)=>svg(ramp,'stop',{offset:[0,.19,.43,.64,.85,1][i],'stop-color':color,'stop-opacity':i===0||i===5?0:1}));
for(let n=0;n<20;n++)svg(ribbon,'path',{d:'M0 '+(97+n*4)+' C250 '+(300-n*11)+' 315 '+(28+n*9)+' 595 '+(161+n*2)+' S980 '+(9+n*8)+' 1200 '+(114+n*5),stroke:'url(#silk-spectrum-4)','stroke-width':n===5?1.6:1,opacity:n===5?.6:.26-Math.abs(n-6)*.014});

const styleLayers=[];
function adoptSheet(sheet){styleLayers.push(sheet);document.adoptedStyleSheets.push(sheet)}
const layer=new CSSStyleSheet();
adoptSheet(layer);
layer.replaceSync(':root:root {}');
const rule=layer.cssRules[0].style;
let previous='';
function useMotion(){return quality!==1&&!(mode&128)&&!reduce.matches&&!force.matches&&document.documentElement.dataset.reducedMotion!=='true'}
function tint(){
 const index=mode&15,trio=(palettes[index]||palettes[0]).slice(1),disabled=!!(mode&128)||force.matches;

 const stamp=trio.join('/')+mode+disabled;
 if(previous!==stamp){
  ['--sl-a','--sl-b','--sl-c'].forEach((key,j)=>{
   if(disabled)rule.removeProperty(key);else rule.setProperty(key,trio[j],'important');
   cssVar(fx,'--p'+j,trio[j]);
  });
  previous=stamp
 }
 for(const [k,v] of Object.entries({ice:trio[0],sky:trio[1],lilac:trio[2],wave:waveColor[signal]||trio[0]}))
   if(host.style.getPropertyValue('--'+k)!==v)cssVar(host,'--'+k,v);
 const caption=disabled?'原生界面':palettes[index][0];if(themeName.textContent!==caption)themeName.textContent=caption;
}

function notifyQuality(){sync()}
function sync(){
 applyQuality();
 const run=allowed()&&!scrolling;
 host.toggleAttribute('data-run',run);fx.toggleAttribute('data-soft',!budget);
 if(mode&128||force.matches||quality===1)fx.remove();
 else {
  const m=backgroundPlane();
  if(m&&fx.parentNode!==m&&getComputedStyle(m).position!=='static')m.prepend(fx);
 }
 fx.toggleAttribute('data-lite',!budget);
 fx.toggleAttribute('data-run',useMotion()&&!working()&&fx.isConnected);
 tint()

}
let lastBubble=null,previousThread=null;
function animateNew(el){
 if(!el||!allowed()||scrolling||!budget)return;
 el.animate([{opacity:.52,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:215,easing:'cubic-bezier(.2,.75,.2,1)'})
}
function showSignal(v){
 if(v===signal&&ready)return;
 signal=v;fx.dataset.state=v;host.dataset.state=v;host.toggleAttribute('data-active',v>=2&&v<=4);

 cssVar(host,'--wave',waveColor[v]||palettes[mode&15][1]);
 const r=refs.get(state.current);if(r){r.info.textContent=names[v]+(r.quotaState?' · '+r.quotaState:'');r.dot.dataset.kind=v}
 if(v===5&&allowed()&&budget&&fx.isConnected)ribbon.animate([{opacity:.4},{opacity:1},{opacity:.5}],{duration:1150});
 sync()
}
let main=null,composer=null,timeline=null,scanAt=0,sampleAt=performance.now()+3500,poor=0;
// Preserve measured heights when revisiting cached long conversations.
// Never detach messages. Native find, accessibility and selection keep the DOM.
const historyCSS=new CSSStyleSheet();
historyCSS.replaceSync('@media screen { :root[data-silk-tone] [data-turn-key][data-flow-rest]{content-visibility:auto;contain-intrinsic-block-size:auto var(--flow-block)} }');
adoptSheet(historyCSS);
const sleeping='[data-turn-key][data-flow-rest]';
const watched=new Set(),widths=new WeakMap();
const rests=new Map();
let batchID=0,prepareID=0,preparedFor=null,lastRows=null;
// Do not rewrite every off-screen turn in the frame that mounts the chat.
// Only cache measured sizes. Never estimate row height or write scrollTop.
function cacheRows(){
 batchID=0;
 const selection=getSelection(),focus=document.activeElement,updates=[];
 const selected=selection&&!selection.isCollapsed;
 for(const [e,height] of rests){
  rests.delete(e);
  if(!e.isConnected||!watched.has(e)||dimensions.get(e)!==height||e.contains(focus)||selected&&selection.containsNode(e,true))continue;
  updates.push([e,height]);if(updates.length===48)break
 }
 // Complete all geometry and selection reads before invalidating style.
 for(const [el,h] of updates){el.style.setProperty('--flow-block',h+'px');el.setAttribute('data-flow-rest','')}
 if(rests.size)batchID=requestAnimationFrame(cacheRows)
}

let historyView=null;
function wakeTurn(el){
 if(!el)return;
 rests.delete(el);
 if(!el.hasAttribute('data-flow-rest'))return;
 el.removeAttribute('data-flow-rest');el.style.removeProperty('--flow-block')
}
// CSS serialization rounds fractional pixels, which shifts the scroll anchor over many turns.
const dimensions=new WeakMap();
const measureRows=new ResizeObserver(entries=>{
 for(const {target,contentRect:r} of entries){
  if(r.width&&r.height&&!target.hasAttribute('data-flow-rest'))dimensions.set(target,r.height)
 }
});
const nearby=new IntersectionObserver(entries=>{
 const writes=[],selection=getSelection();
 for(const {target:e,boundingClientRect:r,isIntersecting} of entries){
  if(!watched.has(e)||!e.isConnected||!r.width||!r.height)continue;
  if(isIntersecting){writes.push(()=>wakeTurn(e));continue}
  if(e.hasAttribute('data-flow-rest')||r.height<48||e.contains(document.activeElement)||selection&&!selection.isCollapsed&&selection.containsNode(e,true))continue;
  if(e.querySelector('[data-live-response-surface=true],[data-talvt-turn-state=in_progress],[contenteditable=true],input,textarea,iframe,video,canvas,[data-codex-approval-surface=true],[role=dialog]'))continue;
  const css=getComputedStyle(e);
  if(css.display!=='block'||css.contentVisibility!=='visible'||css.position!=='static'||css.transform!=='none'||css.writingMode!=='horizontal-tb')continue;
  const height=dimensions.get(e);
  if(height>0)rests.set(e,height)
 }
 for(const apply of writes)apply();
 if(rests.size&&!batchID)batchID=requestAnimationFrame(cacheRows)
},{rootMargin:'1400px 0px',scrollMargin:'1400px 0px'});
function stopWatching(){
 cancelAnimationFrame(batchID);cancelAnimationFrame(prepareID);batchID=prepareID=0;
 rests.clear();lastRows=preparedFor=null;
 measureRows.disconnect();nearby.disconnect();watched.clear();historyView=null
}
function watchHistory(view,turns){
 const on=!(mode&128)&&!force.matches&&turns.length>=18;
 if(!on&&!watched.size&&!view.querySelector(sleeping)){if(historyView)stopWatching();return}
 const width=view.clientWidth,prior=widths.get(view);
 if(!width)return;
 const reflow=prior&&prior!==width;
 if(view!==historyView||reflow){stopWatching();historyView=view}
 widths.set(view,width);
 if(reflow||!on){
  stopWatching();view.querySelectorAll(sleeping).forEach(wakeTurn);return
 }
 if(lastRows?.length===turns.length&&lastRows.every((el,i)=>el===turns[i]))return;
 lastRows=Array.from(turns);
 const rows=lastRows.filter(e=>e.hasAttribute('data-turn-key'));
 const eligible=new Set(rows.length>=18?rows.slice(0,-3):[]);
 for(const e of watched)if(!eligible.has(e)){measureRows.unobserve(e);nearby.unobserve(e);watched.delete(e);wakeTurn(e)}
 for(const e of rows.slice(-3))wakeTurn(e);
 for(const e of eligible){
  if(watched.has(e)||e.parentElement.closest('[data-turn-key]'))continue;
  watched.add(e);measureRows.observe(e);nearby.observe(e)
 }
}
function prepareHistory(view,turns){
 if(preparedFor&&(preparedFor!==view||turns.length<18))stopWatching();
 if(historyView===view||turns.length<18||widths.has(view)){
  watchHistory(view,turns);return
 }
 if(preparedFor===view)return;
 stopWatching();preparedFor=view;
 // The title, composer and wallpaper must be ready before indexing history.
 prepareID=requestAnimationFrame(()=>{prepareID=requestAnimationFrame(()=>{
  prepareID=0;preparedFor=null;
  if(!document.hidden&&view.isConnected&&view===(timeline||main))
   watchHistory(view,view.querySelectorAll('[data-turn-key],[data-talvt-turn-state]'))
 })})
}
function revealHistory(event){wakeTurn(event.target.closest?.(sleeping))}
for(const event of ['focusin','beforematch','load'])document.addEventListener(event,revealHistory,true);


let bayMain=null,bayList=null,bayFrame=0,baySize='';
function measureBay(){
 bayFrame=0;
 if(!bayMain||!bayList||!bayList.isConnected)return;
 const w=bayList.clientWidth;
 if(!w)return;
 const left=Math.min(124,Math.max(56,Math.round(w*.063)));
 const reserve=Math.max(0,w-736-left*2);
 const stamp=w+'/'+reserve;
 if(stamp===baySize)return;
 baySize=stamp;
 bayMain.style.setProperty('--sf-reserve',reserve+'px');
 bayMain.style.setProperty('--sf-left',left+'px');
 bayMain.toggleAttribute('data-sf-wide',reserve>0)
}
const bayResize=new ResizeObserver(()=>{
 if(!bayFrame)bayFrame=requestAnimationFrame(measureBay)
});
function syncBay(){
 const ok=document.documentElement.dataset.silkTone==='light'&&main&&timeline&&main.contains(timeline)&&!timeline.closest('[data-app-shell-focus-area="right-panel"],[data-app-shell-docked-side-chat],[data-artifact-chat-pane]');
 const next=ok?main:null,list=ok?timeline:null;
 if(next===bayMain&&list===bayList)return;
 bayResize.disconnect();
 if(bayFrame)cancelAnimationFrame(bayFrame);
 bayFrame=0;baySize='';
 if(bayMain){
  bayMain.removeAttribute('data-sf-wide');
  bayMain.style.removeProperty('--sf-reserve');bayMain.style.removeProperty('--sf-left');
  bayList.removeAttribute('data-sf-lane')
 }
 bayMain=next;bayList=list;
 if(next){
  list.setAttribute('data-sf-lane','');
  bayResize.observe(list);measureBay()
 }
}
function observe(now){
 if(now<scanAt)return;
 scanAt=now+(front()?500:3000);
 main=backgroundPlane();composer=visibleChild(main,composerQuery);timeline=visibleChild(main,streamQuery);syncBay();
 if(!main){stopWatching();oldKey=null;showSignal(1);return}

 const view=timeline||main;
 const turns=view.querySelectorAll('[data-turn-key],[data-talvt-turn-state]');
 prepareHistory(view,turns);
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
let toolbar=null,layoutPending=false,nextLayout=0,panelSurface=null;
const resize=new ResizeObserver(schedule);
const headerChanges=new MutationObserver(changes=>{
 if(changes.some(c=>c.type!=="attributes"||c.oldValue!==c.target.getAttribute(c.attributeName)))schedule()
});
function schedule(){if(!layoutPending){layoutPending=true;requestAnimationFrame(layout)}}
// Keep the controls outside the app's flex layout. Native controls may occupy
// either end, and a right inspector can have its own unrelated toolbar.
const titleQuery='[data-app-shell-titlebar],header:has([data-app-shell-header-toolbar]),[data-app-shell-main-titlebar]';
function headerSlot(surface){
 const p=surface?.getBoundingClientRect(),left=Math.max(0,p?.left||0),right=Math.min(innerWidth,p?.right||innerWidth);
 let best=null;
 for(const bar of document.querySelectorAll(titleQuery)){
  if(!visiblePane(bar)||bar.parentElement?.closest("[data-app-shell-titlebar]"))continue;
  const r=bar.getBoundingClientRect();
  if(r.height<35||r.bottom>Math.max(120,innerHeight*.22)||r.top<0)continue;
  const lo=Math.max(left,r.left)+6,hi=Math.min(right,r.right)-6;
  if(hi-lo<120)continue;
  const occupied=[];
  for(const el of bar.querySelectorAll('button,a,input,select,[role=button],[role=tab],[contenteditable=true],[data-app-shell-page-header],h1,h2,[data-app-shell-tab-controller]')){
   if(el.closest(invalidPane)||el.matches('[data-app-shell-page-header]')&&el.querySelector('button,[role=button],a'))continue;
   let b=el.getBoundingClientRect();
   // A flex title may stretch across the row although its text is short.
   if(b.width>(hi-lo)/2&&el.matches('div[data-app-shell-page-header],h1,h2')&&!el.matches('[role=button]')){
    const text=document.createRange();text.selectNodeContents(el);
    const ink=text.getBoundingClientRect();if(ink.width&&ink.width<b.width)b=ink
   }
   if(!b.width||b.bottom<=r.top||b.top>=r.bottom||b.right<=lo||b.left>=hi||getComputedStyle(el).visibility==='hidden')continue;
   occupied.push([b.left-8,b.right+8])
  }
  let x=lo;
  for(const [a,b] of occupied.sort((a,b)=>a[0]-b[0]).concat([[hi,hi]])){
   const width=Math.min(a,hi)-x;
   if(width>(best?.width||0))best={bar,width,x,y:r.top+(r.height-35)/2};
   x=Math.max(x,b)
  }
  if(best&&best.width>450&&bar.matches('[data-app-shell-titlebar]'))break
 }
 return best
}
make(root,'style','',':host([data-pin]){position:fixed;z-index:90;width:max-content;pointer-events:auto}:host([data-float]) .quick span{display:inline}');
function layout(){
 layoutPending=false;
 if(!document.body)return;
 const surface=backgroundPlane(),slot=headerSlot(surface);
 const target=slot?.bar||document.querySelector(titleQuery);
 if(!target&&!document.querySelector('[data-app-shell-frame],[data-codex-composer-root],[data-app-shell-header-toolbar]')){host.remove();return}
 if(toolbar!==target||panelSurface!==surface){
  resize.disconnect();headerChanges.disconnect();toolbar=target;panelSurface=surface;
  if(target){resize.observe(target);headerChanges.observe(target,{childList:true,subtree:true,characterData:true,attributes:true,attributeOldValue:true,attributeFilter:['hidden','inert','aria-hidden','class']})}
  if(surface)resize.observe(surface)
 }
 // Preserve existing inline placement for an expansive flex toolbar with spare width.
 const tools=target?.querySelector('[data-app-shell-header-toolbar]');
 const inline=slot&&tools&&visiblePane(tools)&&tools.getBoundingClientRect().right<=(surface?.getBoundingClientRect().right||innerWidth)+1&&Number(getComputedStyle(tools).flexGrow)>0&&tools.clientWidth>Math.max(610,refs.size*60+250)&&tools.getBoundingClientRect().left>=(surface?.getBoundingClientRect().left||0)&&[...tools.children].reduce((w,c)=>w+(c===host?0:c.offsetWidth+12),0)+480<tools.clientWidth;
 const container=inline?tools:document.body;
 if(host.parentNode!==container){
  if(host.isConnected&&container.moveBefore)container.moveBefore(host,inline?container.firstChild:null);
  else if(inline)container.prepend(host);else container.append(host)
 }
 host.toggleAttribute('data-pin',!inline&&!!slot&&slot.width>=145);
 if(inline){
  host.removeAttribute('data-float');host.removeAttribute('data-tight');host.toggleAttribute('data-wide',refs.size>0);
  host.toggleAttribute('data-room',(surface?.clientWidth||innerWidth)>=980);host.style.removeProperty('left');host.style.removeProperty('top');
  movePill(state.current);reposition();return
 }
 const available=slot?.width||0;
 let floating=available<145;
 host.toggleAttribute('data-float',floating);
 host.toggleAttribute('data-wide',available>=110+refs.size*36&&refs.size>0);
 host.toggleAttribute('data-room',available>=450);
 host.toggleAttribute('data-tight',available<390);
 if(!floating){
  const width=()=>rail.getBoundingClientRect().width;
  if(width()>available){host.removeAttribute('data-room');host.setAttribute('data-tight','')}
  if(width()>available)host.removeAttribute('data-wide');
  if(width()>available){host.setAttribute('data-float','');floating=true}
  else{
   host.style.left=Math.round(slot.x+(available-width())/2)+'px';
   host.style.top=Math.round(slot.y)+'px'
  }
 }
 if(floating){host.removeAttribute('data-pin');host.style.removeProperty('left');host.style.removeProperty('top')}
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
make(settings,'div','res-note','外观设置由所有流光账号共用。');
const guide=make(settings,'div','guide');
for(const [a,b] of [['资源采样','查看资源时每 8 秒采样，收起后每 30 秒。'],['任务保护','后台满 15 分钟仅提醒。切回目标账号核对任务和草稿，手动确认后才可释放。'],['常驻账号','在资源页点「常驻」，保留需要持续工作的账号。']]){
 make(guide,'strong','',a);make(guide,'p','',b)
}
root.querySelector('.res-open').remove();const pages=[quota,manager.pane,look,settings];
function selectPage(i){
 if(i===1)manager.draw();
 open(pages[i],i===0?toggle:quick)
}
for(const [k,page] of pages.entries()){
 const heading=page.querySelector('.title'),label=heading.querySelector('strong');
 label.textContent='控制中心';make(label,'small','','6.8.6');
 const logo=svg(heading,'svg',{width:24,height:24,viewBox:'0 0 32 32',fill:'none',stroke:'var(--accent)','stroke-width':3,'stroke-linecap':'round'});
 svg(logo,'path',{d:'M4 20Q10 4 16 16T28 12 M4 14Q10 -2 16 10T28 6 M4 26Q10 10 16 22T28 18'});
 heading.prepend(logo);
 const tabs=make(page,'div','flow-tabs');heading.after(tabs);
 for(const [i,name] of ['账号','资源','外观','设置'].entries()){
  const b=btn(tabs,'',i===1&&k===0?'资源管理':i===0&&k===1?'返回账号与额度':name,()=>{if(i!==k)selectPage(i)},name);
  b.setAttribute('aria-pressed',String(k===i));
 }
}
new ResizeObserver(reposition).observe(settings);
make(quick,'span','','控制中心');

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
const modeLabels=['均衡','节能','极致'],modeDescriptions=['动态壁纸与窗景 · 忙碌时降低采样频率','静态壁纸 · 暂停窗景和面板动效','动态壁纸与窗景 · 提高取色频率和玻璃细节'];
const qualityButtons=[];
for(const i of [1,0,2]){
 const button=btn(modeButtons,'','画质 · '+modeLabels[i],()=>{weatherUI.quality(i);sync()},modeLabels[i]);
 qualityButtons[i]=button;
}
function applyQuality(){
 const html=document.documentElement;
 const disabled=!!(mode&128)||force.matches;
 const q=quality;
 const quiet=glassBusy||scrolling||!budget||document.hidden||!document.hasFocus()||q===1;
 if(host.dataset.quality!==String(q)){
   host.dataset.quality=String(q);
   qualityButtons.forEach((button,k)=>button.setAttribute('aria-pressed',String(q===k)));
   modeHelp.textContent=modeDescriptions[q]
 }
 host.toggleAttribute('data-quiet',quiet);
 if(disabled){html.removeAttribute('data-silk-quality');html.removeAttribute('data-silk-quiet')}
 else{
  if(html.dataset.silkQuality!==String(q))html.dataset.silkQuality=String(q);
  // Inherited glass variables invalidate every message. Pause only local motion on input.
  html.toggleAttribute('data-silk-quiet',!budget||document.hidden||!document.hasFocus()||q===1);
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
window.addEventListener('blur',()=>{if(composing){composing=false;restGlass()}});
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
// Q04 appearance controls. No message, account or input data is read.
const q04=(()=>{
 const labels=['原版','冰透','雾彩','夜晶','柔霜'];
 const deck=make(look,'section','q-deck');
 look.querySelector('.flow-tabs').after(deck);
 const line=make(deck,'div','q-header');
 make(line,'strong','','玻璃材质');
 const state=make(line,'small');

 const pieces=[],html=document.documentElement;
 let code=-1,request=-1,hold=0,imagesReady=false;
 const sheets=["data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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"];
 const panelCSS=":host(:not([data-dark])) .preview{background:linear-gradient(125deg,#17253f,#272241);color:#fff}:host(:not([data-dark])) .preview span{color:#d8e7fc}:host(:not([data-dark])) .preview strong{color:white}" + ".q-deck{margin:0 0 13px;padding:11px 12px 12px;background:linear-gradient(119deg,#96b6fe0e,#bda4ff08),var(--wash);border-radius:17px;box-shadow:inset 0 1px var(--lit),inset 0 0 0 1px var(--edge)}\n.q-header,.q-row{display:flex;gap:6px;align-items:center}.q-header strong{font-weight:600;font-size:13px}.q-header small{color:var(--muted);font-size:11px;flex:1;padding-left:5px}.q-reset{font-size:11px;color:var(--accent);padding:0 6px;min-height:23px;border-radius:8px}\n.q-row{display:grid;grid-template-columns:30px repeat(5,minmax(0,1fr));margin-top:6px;gap:4px}.q-row b{font-size:12px;font-weight:500;color:var(--muted)}.q-option{gap:4px;display:flex;flex-direction:column;border:1px solid transparent;font-size:10.5px;font-weight:500;padding:5px 1px;color:var(--muted);line-height:1.12}.q-option[aria-pressed=true]{color:var(--ink);background:color-mix(in srgb,var(--ice) 15%,var(--tile));border-color:color-mix(in srgb,var(--accent) 63%,transparent);box-shadow:inset 0 1px var(--lit)}\n.q-option i{display:flex;align-items:center;justify-content:center;width:20px;height:20px;flex:none;background-repeat:no-repeat;background-position:0 50%;background-size:600% 100%;font-style:normal}\n.q-option i[data-button-sample]{width:27px;height:15px;border-radius:20px;box-shadow:inset .75px 1px 1px #fff7,inset -1px -1px 2px #ffffff42,0 1px 4px #08183735;border:1px solid #c9dafe52}\n.q-row:last-child i:not([data-button-sample]){height:15px}.q-option i[data-button-sample=\"1\"]{background:linear-gradient(126deg,#e7faff,#93b6df 63%,#afcce3)}\n.q-option i[data-button-sample=\"2\"]{background:radial-gradient(ellipse at 25% 48%,#70d9ff,transparent 65%),linear-gradient(130deg,#91b8ed,#683ac8 87%)}\n.q-option i[data-button-sample=\"3\"]{background:radial-gradient(ellipse at 48% 120%,#2ed5ff,transparent 60%),linear-gradient(128deg,#0c3d83,#191448)}\n.q-option i[data-button-sample=\"4\"]{background:linear-gradient(137deg,#fff1dd,#fcb3b5 45%,#c19efb)}\n@media(max-width:380px){.q-deck{padding:8px 6px}.q-row{gap:1px;grid-template-columns:26px repeat(5,minmax(0,1fr))}.q-header small{font-size:10px}}\n@media(forced-colors:none){\n:host([data-q04-icon]) .quick svg{background:var(--flow-q04-strip) 100% 50%/600% 100% no-repeat;filter:drop-shadow(0 1px 2px #16355940)}\n:host([data-q04-icon]) .quick svg path{opacity:0}\n:host([data-q04-button]) :is(.flow-tabs button[aria-pressed=true],.glass-modes button[aria-pressed=true],.quick,.pill,.opt[aria-checked=true] i){\n background:var(--q-primary);color:var(--q-text);box-shadow:var(--q-shadow)}\n:host([data-q04-button]) .chip[aria-current=true]{color:var(--q-text)}\n:host([data-q04-button]) .chip[aria-current=true] .gauge{color:currentColor}\n:host([data-q04-button]) .opt i{border-radius:99px;box-shadow:inset 0 1px 3px #0002,inset 0 -1px var(--lit);background:var(--pool)}\n:host([data-q04-button]) .opt i:before{background:linear-gradient(145deg,white,#d3e1fb);box-shadow:inset 0 1px white,0 1px 4px #070b214d}\n:host([data-q04-button]) .quick{background:var(--q-pane);color:var(--q-ink);box-shadow:var(--q-lip)}\n:host([data-q04-button]) .pill{border-radius:30px}\n:host([data-q04-button]) .pill:after{content:\"\";position:absolute;inset:1px;border-radius:inherit;pointer-events:none;background:linear-gradient(121deg,#ffffff29 29%,#ffffff05 31%,transparent 70%),radial-gradient(ellipse 59% 18% at 63% 102%,#fff6,transparent)}\n:host([data-q04-button=\"3\"]) .chip[aria-current=true] .dot{outline:1px solid #e6f1ff6b}\n:host([data-q04-button]) .orb{background:var(--q-pane);box-shadow:var(--q-lip)}\n:host([data-q04-button]) .orb svg{width:27px;height:20px}\n:host([data-run][data-q04-button]:not([data-quiet])) .opt:active i:before{scale:1.27;background:#ebf6ff8c}\n:host([data-run][data-q04-button]:not([data-quiet])) .pill{transition:transform .34s cubic-bezier(.21,.94,.29,1.09),width .25s}\n:host([data-run][data-q04-button]:not([data-quiet])) :is(.quick,.orb,.opt i:before){transition:scale .25s cubic-bezier(.24,1.43,.44,1),filter .2s,transform .26s cubic-bezier(.2,1.22,.4,1)}\n:host([data-run][data-q04-button]:not([data-quiet])) :is(.quick,.orb):hover{filter:brightness(1.12);scale:1.03}\n:host([data-run][data-q04-button]:not([data-quiet])) :is(.quick,.orb):active{scale:.96}\n}\n\n@media(forced-colors:none){\n :host([data-q04-icon][data-q04-button]) .quick svg{filter:drop-shadow(0 .6px .6px #102041a3) saturate(1.18)}\n :host([data-q04-button]) .orb{background:linear-gradient(154deg,#35405e,#1a2238 77%);box-shadow:inset 0 1px 1px #e3f5ff80,inset 0 -1.3px 3px #a4c3ea58,0 1px 3px #090d201f}\n :host([data-run][data-q04-button]:not([data-quiet])) .quick:hover{background-image:radial-gradient(75px 32px at 21% -10%,#ffffff5c,transparent),var(--q-pane)}\n :host([data-q04-button]) .opt[aria-checked=true] i{background:linear-gradient(122deg,#5398c7,#5275d5);box-shadow:inset 0 1px 1px #ffffff85,inset 0 -1px #fff3}\n :host([data-q04-button=\"2\"]) .opt[aria-checked=true] i{background:linear-gradient(110deg,#28c7de,#4266cc)}\n :host([data-q04-button=\"3\"]) .opt[aria-checked=true] i{background:linear-gradient(110deg,#16398e,#0c6bb9)}\n :host([data-q04-button=\"4\"]) .opt[aria-checked=true] i{background:linear-gradient(110deg,#c37c9d,#8161bb)}\n}\n";
 const destinations=[[["new", "new-chat", "new-thread", "new-conversation", "newChat", "newThread", "compose", "/new"], ["新对话", "新建对话", "新会话", "新聊天", "New chat", "New thread"]], [["search", "global-search", "search-threads", "/search"], ["搜索", "搜索对话", "Search", "Search chats"]], [["plugins", "plugin", "apps", "skills", "/plugins", "connectors"], ["插件", "应用", "Plugins", "Apps", "Skills"]], [["automations", "automation", "/automations", "schedules"], ["自动化", "自动化任务", "Automations"]]].map(([keys,words])=>{
  const nav=':is([data-sidebar-navigation-root],[data-app-shell-leading-sidebar]) button:not([data-app-action-sidebar-thread-row],[data-app-action-sidebar-project-row])';
  // Factor destination aliases without changing the most specific branch.
  const label=words.map(w=>'[aria-label="'+w+'"]').join(',');
  const title=words.map(w=>'[title="'+w+'"]').join(',');
  return '[data-sidebar-destination]:is('+keys.map(k=>'[data-sidebar-destination="'+k+'"]').join(',')+','+label+','+title+'),'+nav+':is('+label+')'
 });
 const pageCSS=`@media(forced-colors:none){
:root[data-silk-tone][data-q04-button]{
 --q-ink:light-dark(#11243f,#f7fbff);
 --q-text:#12233c;
 --q-primary:radial-gradient(ellipse 74% 56% at 23% 2%,#fff,transparent),linear-gradient(144deg,#f8ffff,#b9dcff 61%,#e7e8ff);
 --q-pane:radial-gradient(ellipse 59% 59% at 26% 2%,#ffffff52,transparent),radial-gradient(ellipse 57% 60% at 63% 114%,#99ceff55,transparent),linear-gradient(130deg,#c9e2ff31,#ddfaff0a 57%,#aedfff28),light-dark(#d5e2f3bb,#3a526077);
 --q-lip:inset .7px 1px 1.3px #fff7,inset -.6px -.75px 1px #f6fcff47,inset 0 -2px 5px #03182e1c,0 1px 3px #07183721;
 --q-shadow:inset 0 1.2px 1px #fffc,inset -1px -1px 3px #5c69944d,0 2px 7px #0d183136
}
:root[data-silk-tone][data-q04-button="2"]{
 --q-primary:radial-gradient(ellipse 65% 70% at 72% 100%,#8bdcffcf,transparent),linear-gradient(154deg,#f2ffff,#c0b5ff 58%,#f1e6ff);
 --q-pane:radial-gradient(ellipse at 19% 37%,#60ccff78,transparent 49%),radial-gradient(ellipse at 74% 77%,#9854fa80,transparent 71%),linear-gradient(142deg,#fff3,#b0a9ff1f),light-dark(#ebedff,#433675);
 --q-lip:inset .6px 1px 1.3px #fff9,inset -.8px -1px 3px #f2e3ff88,inset 0 2px 5px #ffffff38,0 2px 8px #21134925
}
:root[data-silk-tone][data-q04-button="3"]{
 --q-ink:#f3faff;--q-text:#f7fbff;
 --q-primary:radial-gradient(ellipse 71% 52% at 68% 108%,#38c6ffbb,transparent),linear-gradient(146deg,#525cd9,#15277a 68%);
 --q-pane:radial-gradient(ellipse 85% 42% at 43% 111%,#70dcffaf,transparent),radial-gradient(ellipse 56% 102% at 80% 92%,#5238ed67,transparent),linear-gradient(145deg,#1b365d,#0b112c 62%,#131c45);
 --q-lip:inset 1px 1px 1.6px #b6eaffb2,inset 0 -1px 4px #41afffbb,inset -1.4px -1px 5px #7963e963,0 2px 7px #070c3954;--q-shadow:var(--q-lip)
}
:root[data-silk-tone][data-q04-button="4"]{
 --q-text:#291b38;--q-ink:#321f45;
 --q-primary:radial-gradient(ellipse 61% 55% at 20% 2%,#ffffffab,transparent),linear-gradient(151deg,#fff0d6,#ffbfb6 56%,#efb3ff);
 --q-pane:radial-gradient(ellipse 50% 115% at 95% 93%,#ffa47782,transparent),radial-gradient(ellipse 54% 99% at 27% 50%,#c397ff91,transparent),linear-gradient(156deg,#ffffff,#e5b1e6);
 --q-lip:inset 1px 1px 3px white,inset -1px -2px 6px #ffedff66,0 2px 7px #220d382c
}
}

@media screen and (forced-colors:none){
:root[data-silk-tone][data-q04-icon] :is(${destinations[0]}):where([data-sidebar-destination],button[aria-label]) svg:first-of-type:not([data-state-icon],svg~svg,[data-sidebar-destination] button svg){background-image:var(--flow-q04-strip)!important;background-size:600% 100%!important;background-position:0% 50%!important;background-repeat:no-repeat!important;filter:drop-shadow(0 .7px .85px #09132a33)}
:root[data-silk-tone][data-q04-icon] :is(${destinations[0]}):where([data-sidebar-destination],button[aria-label]) svg:first-of-type:not([data-state-icon],svg~svg,[data-sidebar-destination] button svg) > *{opacity:0!important}
:root[data-silk-tone][data-q04-icon] :is(${destinations[1]}):where([data-sidebar-destination],button[aria-label]) svg:first-of-type:not([data-state-icon],svg~svg,[data-sidebar-destination] button svg){background-image:var(--flow-q04-strip)!important;background-size:600% 100%!important;background-position:20% 50%!important;background-repeat:no-repeat!important;filter:drop-shadow(0 .7px .85px #09132a33)}
:root[data-silk-tone][data-q04-icon] :is(${destinations[1]}):where([data-sidebar-destination],button[aria-label]) svg:first-of-type:not([data-state-icon],svg~svg,[data-sidebar-destination] button svg) > *{opacity:0!important}
:root[data-silk-tone][data-q04-icon] :is(${destinations[2]}):where([data-sidebar-destination],button[aria-label]) svg:first-of-type:not([data-state-icon],svg~svg,[data-sidebar-destination] button svg){background-image:var(--flow-q04-strip)!important;background-size:600% 100%!important;background-position:40% 50%!important;background-repeat:no-repeat!important;filter:drop-shadow(0 .7px .85px #09132a33)}
:root[data-silk-tone][data-q04-icon] :is(${destinations[2]}):where([data-sidebar-destination],button[aria-label]) svg:first-of-type:not([data-state-icon],svg~svg,[data-sidebar-destination] button svg) > *{opacity:0!important}
:root[data-silk-tone][data-q04-icon] :is(${destinations[3]}):where([data-sidebar-destination],button[aria-label]) svg:first-of-type:not([data-state-icon],svg~svg,[data-sidebar-destination] button svg){background-image:var(--flow-q04-strip)!important;background-size:600% 100%!important;background-position:60% 50%!important;background-repeat:no-repeat!important;filter:drop-shadow(0 .7px .85px #09132a33)}
:root[data-silk-tone][data-q04-icon] :is(${destinations[3]}):where([data-sidebar-destination],button[aria-label]) svg:first-of-type:not([data-state-icon],svg~svg,[data-sidebar-destination] button svg) > *{opacity:0!important}
:root[data-silk-tone][data-q04-icon] :is([data-app-action-sidebar-project-row] [data-sidebar-project-container-id] svg:first-child,[data-app-action-sidebar-project-row] > svg:first-child){background-image:var(--flow-q04-strip)!important;background-size:600% 100%!important;background-position:80% 50%!important;background-repeat:no-repeat!important;filter:drop-shadow(0 .7px .85px #09132a33)}
:root[data-silk-tone][data-q04-icon] :is([data-app-action-sidebar-project-row] [data-sidebar-project-container-id] svg:first-child,[data-app-action-sidebar-project-row] > svg:first-child) > *{opacity:0!important}
:root[data-silk-tone][data-q04-icon] [data-codex-composer-root] :is(button[data-composer-voice-start],button[aria-label="听写"],button[aria-label="语音输入"],button[aria-label="Dictate"],button[aria-label="Start voice mode"]):enabled:not([aria-busy=true],[aria-disabled=true],[aria-pressed=true],[data-state=active]) svg:first-of-type{background-image:var(--flow-q04-strip)!important;background-size:600% 100%!important;background-position:100% 50%!important;background-repeat:no-repeat!important;filter:drop-shadow(0 .7px .85px #09132a33)}
:root[data-silk-tone][data-q04-icon] [data-codex-composer-root] :is(button[data-composer-voice-start],button[aria-label="听写"],button[aria-label="语音输入"],button[aria-label="Dictate"],button[aria-label="Start voice mode"]):enabled:not([aria-busy=true],[aria-disabled=true],[aria-pressed=true],[data-state=active]) svg:first-of-type > *{opacity:0!important}
:root[data-silk-tone][data-q04-button] :is(${destinations[0]}):where([data-sidebar-destination],button[aria-label]){background:var(--q-pane)!important;color:var(--q-ink)!important;box-shadow:var(--q-lip)!important;border-radius:12px!important}
:root[data-silk-tone][data-q04-button] [data-codex-composer-root] button.bg-composer-primary:enabled:not([aria-disabled=true],[aria-busy=true],[data-composer-voice-start],[aria-pressed=true],.bg-neutral-solid,[aria-label*="Stop"],[aria-label*="停止"]){background:var(--q-primary)!important;box-shadow:var(--q-shadow)!important;--color-text-composer-primary:var(--q-text)!important;color:var(--q-text)!important;border-radius:100px!important}
:root[data-silk-tone][data-q04-button] [data-codex-composer-root] :is(button[data-composer-voice-start],button[aria-label="听写"],button[aria-label="语音输入"],button[aria-label="Dictate"],button[aria-label="Start voice mode"]):enabled:not([aria-busy=true],[aria-disabled=true],[aria-pressed=true],[data-state=active]){background:var(--q-pane)!important;color:var(--q-ink)!important;box-shadow:var(--q-lip)!important;border-radius:100px!important}
@media (prefers-reduced-motion:no-preference){
:root[data-silk-tone][data-q04-icon]:not([data-silk-quiet],[data-reduced-motion=true]) :is([data-sidebar-destination],[data-app-action-sidebar-project-row]):hover svg:first-child{scale:1.075;transition:scale .26s cubic-bezier(.18,1.35,.35,1)}
:root[data-silk-tone][data-q04-button]:not([data-silk-quiet],[data-reduced-motion=true]) :is([data-codex-composer-root] button.bg-composer-primary:enabled:not([aria-disabled=true],[aria-busy=true],[data-composer-voice-start],[aria-pressed=true],.bg-neutral-solid,[aria-label*="Stop"],[aria-label*="停止"]),[data-codex-composer-root] :is(button[data-composer-voice-start],button[aria-label="听写"],button[aria-label="语音输入"],button[aria-label="Dictate"],button[aria-label="Start voice mode"]):enabled:not([aria-busy=true],[aria-disabled=true],[aria-pressed=true],[data-state=active]),:is(${destinations[0]}):where([data-sidebar-destination],button[aria-label])):where(button,[data-sidebar-destination]){transition:filter .2s,scale .29s cubic-bezier(.18,1.4,.31,1),box-shadow .2s!important}
:root[data-silk-tone][data-q04-button]:not([data-silk-quiet],[data-reduced-motion=true]) :is([data-codex-composer-root] button.bg-composer-primary:enabled:not([aria-disabled=true],[aria-busy=true],[data-composer-voice-start],[aria-pressed=true],.bg-neutral-solid,[aria-label*="Stop"],[aria-label*="停止"]),[data-codex-composer-root] :is(button[data-composer-voice-start],button[aria-label="听写"],button[aria-label="语音输入"],button[aria-label="Dictate"],button[aria-label="Start voice mode"]):enabled:not([aria-busy=true],[aria-disabled=true],[aria-pressed=true],[data-state=active]),:is(${destinations[0]}):where([data-sidebar-destination],button[aria-label])):where(button,[data-sidebar-destination]):hover{filter:brightness(1.08);scale:1.015}
:root[data-silk-tone][data-q04-button]:not([data-silk-quiet],[data-reduced-motion=true]) :is([data-codex-composer-root] button.bg-composer-primary:enabled:not([aria-disabled=true],[aria-busy=true],[data-composer-voice-start],[aria-pressed=true],.bg-neutral-solid,[aria-label*="Stop"],[aria-label*="停止"]),[data-codex-composer-root] :is(button[data-composer-voice-start],button[aria-label="听写"],button[aria-label="语音输入"],button[aria-label="Dictate"],button[aria-label="Start voice mode"]):enabled:not([aria-busy=true],[aria-disabled=true],[aria-pressed=true],[data-state=active]),:is(${destinations[0]}):where([data-sidebar-destination],button[aria-label])):where(button,[data-sidebar-destination]):active{scale:.966!important;filter:brightness(.94);transition-duration:.09s!important}
}}`;
 make(root,'style','',panelCSS);
 const nativeLayer=new CSSStyleSheet();
 nativeLayer.replaceSync(pageCSS);
 adoptSheet(nativeLayer);
 function setAttr(node,name,n){if(n)node.setAttribute(name,String(n));else node.removeAttribute(name)}
 function apply(){
  const i=Math.floor(code/5),b=code%5,enabled=!(mode&128)&&!force.matches;
  const actualIcon=imagesReady&&enabled?i:0,actualButton=enabled?b:0;
  for(const x of [host,html]){
    setAttr(x,'data-q04-icon',actualIcon);setAttr(x,'data-q04-button',actualButton)
  }
  if(actualIcon){html.style.setProperty('--flow-q04-strip','url("'+sheets[i-1]+'")');host.style.setProperty('--flow-q04-strip','url("'+sheets[i-1]+'")')}
  else{html.style.removeProperty('--flow-q04-strip');host.style.removeProperty('--flow-q04-strip')}
  for(let r=0;r<2;r++)pieces[r].forEach((el,j)=>el.setAttribute('aria-pressed',String(j===(r?b:i))));
  state.textContent=enabled?labels[i]+'图标 · '+labels[b]+'按钮':'已暂停';

 }
 function select(n){if(!Number.isInteger(n)||n<0||n>24)return;code=request=n;hold=performance.now()+1700;apply();reposition()}
 for(let r=0;r<2;r++){
  const name=r?'按钮':'图标',row=make(deck,'div','q-row');
  make(row,'b','',name);row.setAttribute('role','group');row.setAttribute('aria-label',name+'材质');
  pieces.push(labels.map((s,j)=>{
   const title=name+' · '+(j?'R0'+j+' '+s:s);
   const x=btn(row,'q-option',title,()=>select(r?5*Math.floor(code/5)+j:j*5+code%5));
   const piece=make(x,'i');piece.setAttribute('aria-hidden','true');
   if(j&&!r)piece.style.backgroundImage='url("'+sheets[j-1]+'")';
   if(j&&r)piece.setAttribute('data-button-sample',String(j));
   if(!j)piece.textContent='–';
   make(x,'span','',s);return x
  }))
 }
 const images=sheets.map(s=>{const x=new Image();x.src=s;return x});
 Promise.all(images.map(x=>x.decode())).then(()=>{imagesReady=true;apply()}).catch(()=>{state.textContent='图标暂用原版'});
 let oldMode=-1,high=false;
 function syncFlags(n){
   const next=n>=1&&n<=25?n-1:11;
   const changed=oldMode!==(mode&128)||high!==force.matches;
   oldMode=mode&128;high=force.matches;
   if(next===code)hold=0;
   if(code!==next&&request===-1&&performance.now()>=hold){code=next;apply()}
   else if(changed)apply()
 }
 syncFlags(q04initial);
 return {select,sync:syncFlags,take(){let n=request;request=-1;return n}}
})();

make(root,'style','',".knob53{position:relative;display:block;padding:0;flex:none;height:27px;width:47px;border-radius:999px;background:#ffffff26;box-shadow:inset 0 0 0 1px #fff2;transition:background .22s}\n.knob53:before{content:\"\";position:absolute;left:3px;top:3px;height:21px;width:21px;border-radius:50%;background:linear-gradient(145deg,#fff,#dfeafc);box-shadow:0 1px 3px #08122740,inset 0 1px #fff;transition:transform .32s cubic-bezier(.22,1.44,.35,1),width .15s}\n.knob53[aria-checked=true]{background-color:#77d8c2}.knob53[aria-checked=true]:before{transform:translateX(20px)}.knob53:active:before{width:26px}\n.knob53[aria-checked=true]:active:before{transform:translateX(15px)}.knob53:hover:not(:disabled){box-shadow:0 0 0 3px #fff2,inset 0 1px #fff3}\ninput[type=range]{appearance:none;width:100%;min-width:45px;background:linear-gradient(90deg,var(--accent) var(--value),#f4f8ff30 var(--value));height:5px;border-radius:9px;margin:10px 0;cursor:pointer}\ninput[type=range]::-webkit-slider-thumb{appearance:none;background:linear-gradient(130deg,#fff9,#fff3);border:1px solid #fff9;box-shadow:0 2px 10px #040f271f,inset 1px 1px 2px #fff6;border-radius:99px;width:29px;height:19px;backdrop-filter:blur(10px);transition:transform .18s}\ninput[type=range]:active::-webkit-slider-thumb{transform:scale(1.24)}\n.slider{display:grid;align-items:center;grid-template-columns:68px minmax(66px,1fr) 42px;gap:10px;font-size:13px;padding:5px 0}.slider output{text-align:right;font:13px \"Segoe UI\",sans-serif}\n.tri{position:relative;display:inline-block;width:23px;height:22px;isolation:isolate;flex:none}\n.tri i{width:14px;height:14px;background:radial-gradient(ellipse 60% 49% at 36% 20%,#fffd,transparent),linear-gradient(#ffffff25,#00000012),var(--clr);position:absolute;left:0;bottom:1px;border-radius:50%;mix-blend-mode:screen;box-shadow:inset 0 1px .7px #fff9,0 1px 8px color-mix(in srgb,var(--clr) 48%,transparent)}\n.tri i:first-child{--clr:var(--probe0)}.tri i:nth-child(2){left:auto;right:0;--clr:var(--probe2)}.tri i:nth-child(3){left:4.5px;bottom:8px;--clr:var(--probe1)}\n#lightKnob{margin-right:3px}#sampleNote{color:var(--muted);font-size:11px;margin-left:2px}\n.lightDeck{padding:14px 15px;border-radius:18px;background:linear-gradient(127deg,color-mix(in srgb,var(--probe0) 17%,transparent),transparent 53%,color-mix(in srgb,var(--probe2) 14%,transparent)),#050c2044;box-shadow:inset 0 1px #ffffff38,inset 0 0 0 1px #ffffff1b}\n.spectra{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:15px 0 6px}\n.spectra>div{min-width:0}.spectra i{display:block;width:100%;height:27px;border-radius:9px;background:linear-gradient(128deg,#fff4,transparent 40%,#0001),var(--paint);box-shadow:inset .5px .9px 1px #fff9,inset 0 -2px 4px #18213b39,0 4px 14px color-mix(in srgb,var(--paint) 18%,transparent)}\n.spectra b,.spectra small{display:block;font-size:12px;font-weight:500;margin-top:6px}.spectra small{font:11px 'Consolas',monospace;color:#e1ebffbd;margin:2px 0 4px}\n.captionLight{font-size:11.5px}.lightDeck .slider{padding-block:2px 7px}.matrow{display:grid;grid-template-columns:44px repeat(4,1fr);gap:4px;align-items:center;font-size:12px;color:var(--muted);margin:5px 0}\n/* Control center. The native title bar keeps its drag and window controls. */\n:host{--probe0:#78bdea;--probe1:#6bb4ef;--probe2:#9aafcd;--cc-mix:#f7fbff;--cc-skim:#0e42640c;--cc-sky:#0d698a;--cc-shade:#172d5515;--cc-glow:#fff9;--cc-stroke:#25426527;--cc-pick:#508ec029;--cc-layer:linear-gradient(127deg,color-mix(in srgb,var(--probe0) 15%,transparent),transparent 53%,color-mix(in srgb,var(--probe2) 13%,transparent))}\n:host([data-dark]){--cc-mix:#101c30;--cc-skim:#edf4ff0d;--cc-sky:#b0edff;--cc-shade:#04081538;--cc-glow:#ffffff3b;--cc-stroke:#e8f1ff21;--cc-pick:#d6f4ff22}\n:host .sheet.sheet,:host([data-dark]) .sheet.sheet,:host .rail.rail{\n background:radial-gradient(ellipse 85% 37% at var(--xpos,18%) 0%,color-mix(in srgb,var(--probe1) 13%,transparent),transparent),linear-gradient(135deg,#ffffff09,transparent 45%,#ffffff08),color-mix(in srgb,var(--cc-mix) calc(51% + var(--f-density,48%)*.50),transparent)!important;\n backdrop-filter:blur(calc(var(--f-blur,25px) + 9px)) saturate(1.22)!important;\n box-shadow:inset .7px 1px 1px var(--cc-glow),inset 0 0 0 1px var(--cc-stroke),inset 0 -1px 3px #ffffff0e,0 14px 44px #03112938,0 3px 10px #0311291c!important;\n border:1px solid color-mix(in srgb,var(--probe0) 36%,var(--cc-stroke))!important}\n:host([data-flow-light]) :is(.sheet,.rail).inlight.inlight{\n background:radial-gradient(ellipse 60% 29% at var(--xpos) -3%,color-mix(in srgb,var(--beam) calc(.16 * var(--energy)),transparent),transparent),linear-gradient(138deg,color-mix(in srgb,var(--a1) calc(.66 * var(--s1)),transparent),transparent 45%,color-mix(in srgb,var(--a2) calc(.8 * var(--s2)),transparent)),color-mix(in srgb,var(--cc-mix) clamp(58%,calc(51% + var(--f-density,48%)*.42 + var(--shift,0%)*.24),94%),transparent)!important;\n border-color:color-mix(in srgb,var(--glow) calc(.67 * var(--rimAmt)),var(--cc-stroke))!important}\n:host .sheet.sheet{width:min(458px,calc(100vw - 16px));border-radius:25px;padding:19px;scrollbar-gutter:auto;font-size:13px;line-height:1.45}\n:host .sheet.look:popover-open{display:flex!important;flex-direction:column;overflow:hidden!important}\n.sheet .title,.sheet .flow-tabs{flex:none}\n.sheet .title{margin:0 1px 15px;min-height:34px;gap:10px}\n.sheet .title>strong{display:flex;align-items:center;gap:9px;font-size:17px;letter-spacing:.035em;line-height:1.4}\n.sheet .title small{font:500 11px 'Segoe UI',sans-serif;color:var(--muted);padding:0;margin:0;letter-spacing:0;background:none}\n.sheet .title .close{width:34px;height:34px;border-radius:50%;background:var(--cc-skim)}\n.sheet .flow-tabs{border-radius:24px;background:var(--cc-shade);padding:4px;margin:0 0 15px;border:1px solid var(--cc-stroke)}\n:host .sheet .flow-tabs button{color:var(--muted);border-radius:18px;min-height:32px;font-size:13px;font-weight:500}\n:host .sheet.sheet .flow-tabs button[aria-pressed=true]{color:var(--ink)!important;background:linear-gradient(155deg,var(--cc-pick),var(--cc-skim)),var(--cc-pick)!important;box-shadow:inset 0 1px var(--cc-glow),0 1px 6px #09112533!important}\n.lookBody,.library53{min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--edge) transparent;padding:1px 6px 6px 2px;margin:0 -10px 0 -2px}\n.look [hidden],.library53[hidden],.lookBody[hidden]{display:none!important}\n.source53,.lightLine,.barTitle,.libHead,.keys53,.foot53,.libHero{display:flex;align-items:center;gap:9px}\n.source53{border:1px solid var(--cc-stroke);background:var(--cc-skim);padding:13px;border-radius:17px;min-height:67px}\n.source53>div{flex:1;min-width:0}.source53 b{font-size:13.5px}.source53 small{display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;font-size:11.5px;color:var(--muted)}\n.source53 i{display:flex}.source53 svg,.mini53 svg{width:17px;height:17px;flex:none}\n:host .sheet .mini53,:host .sheet .q-reset{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:none;border-radius:16px;min-height:30px;padding:4px 10px;color:var(--ink);font-size:12px;font-weight:550;background:var(--cc-skim);border:1px solid var(--cc-stroke)}\n:host .sheet :is(.mini53,.q-reset,.key53):hover{background:var(--cc-pick)}\n.barTitle,.q-deck .q-header{margin:17px 0 10px;justify-content:space-between;font-size:13px;font-weight:600}\n.barTitle strong{font-size:12px;color:var(--muted);font-weight:500}\n.gem53{width:25px;height:25px;display:block;filter:drop-shadow(0 1px 5px #7a9fff66);transition:transform .38s}\n.orb:hover .gem53{transform:rotate(16deg) scale(1.13)}\n:host .rail.rail{height:35px;padding:2px 5px;gap:4px;box-shadow:inset .6px 1px 1px var(--cc-glow),0 3px 10px #07132326!important}\n:host .rail.rail .quick{border-radius:17px;background:var(--cc-skim)!important;color:var(--ink)!important;font-weight:500;box-shadow:inset 0 1px 1px var(--cc-glow)!important}\n.rail .quick svg{color:var(--probe1)}.rail .orb{background:none!important;box-shadow:none!important}\n.triBtn{height:28px;min-width:29px;display:flex;justify-content:center;align-items:center;border-radius:50%;background:var(--cc-skim);box-shadow:inset 0 1px var(--cc-glow)}\n.triBtn[aria-pressed=false] .tri{filter:grayscale(1);opacity:.55}\n:host([data-tight]) .triBtn,:host([data-float]) .triBtn{display:none}\n.lightDeck{margin-top:12px}.lightLine{min-height:37px}.sampleNote{font-size:11px;color:var(--muted)}.knob53{margin-left:auto}\n.look .lightDeck{background:var(--cc-layer),var(--cc-shade);box-shadow:inset 0 1px var(--cc-glow),inset 0 0 0 1px var(--cc-stroke)}\n.look .spectra small{color:var(--muted);white-space:nowrap}\n.keys53{gap:5px;color:var(--muted);font-size:11.5px;margin-top:2px;flex-wrap:wrap}\n.keys53 small{font-size:inherit}.keys53 button{color:var(--muted);font-size:11.5px;padding:2px 4px;border-radius:6px;background:var(--cc-skim)}\n.sheet .slider input{--accent:var(--cc-sky);background:linear-gradient(90deg,var(--cc-sky) var(--value),color-mix(in srgb,var(--muted) 32%,transparent) var(--value))}\n.slider output{color:var(--ink);font-family:'Segoe UI',sans-serif;font-variant-numeric:tabular-nums}\n.look .q-deck{background:none;box-shadow:none;padding:0;margin:0;border:none}\n.look .q-header small{display:none}.look .q-row{grid-template-columns:44px repeat(4,minmax(0,1fr));margin:5px 0;gap:4px}\n.look .q-row b{font-weight:500}.look .q-row .q-option:first-of-type{display:none!important}\n.look .q-deck .q-option{border-radius:12px;min-height:38px;min-width:0;display:flex;align-items:center;flex-direction:row;justify-content:center;gap:6px;background:var(--cc-skim);padding:7px 2px;border:1px solid transparent;font-size:12px;color:var(--muted);white-space:nowrap}\n.look .q-deck .q-option[aria-pressed=true],.wall53[aria-pressed=true],.mini53[aria-pressed=true]{background:var(--cc-pick)!important;border-color:color-mix(in srgb,var(--cc-sky) 50%,var(--cc-stroke))!important;color:var(--ink)}\n.look .q-option i[data-button-sample]{width:22px;height:13px}.look .q-row:first-of-type i{width:20px;height:20px}\n.look .choices.hues{display:flex;justify-content:space-between;align-items:center;gap:4px;padding:2px 0;border:0;margin:0}\n.look .choices.hues button.swatch{width:clamp(18px,7vw,30px);height:auto;min-height:0;aspect-ratio:1;max-width:30px;min-width:0;flex:1;padding:0;border:0;background:linear-gradient(135deg,var(--a),var(--b))!important;border-radius:50%;box-shadow:inset 0 1px #ffffffa3!important;position:relative}\n.look .choices.hues button.swatch[aria-pressed=true]::after{content:\"\";position:absolute;inset:-3px;border-radius:50%;border:1.5px solid var(--ink)}\n.look .weather{margin:0;padding:0;display:block;border:0}\n.look .weather>div{display:flex;align-items:stretch;gap:5px;flex-wrap:wrap;margin:0}\n.look .weather>div span{flex:0 0 100%;font-size:13px;font-weight:600;color:var(--ink);margin:17px 0 5px}\n:host .look .weather>div button{min-height:34px;border-radius:12px;flex:1;background:var(--cc-skim)!important;color:var(--ink)!important;box-shadow:none!important;font-size:12.5px}\n:host .look .weather>div button[aria-pressed=true]{color:var(--cc-sky)!important;background:var(--cc-pick)!important}\n.look .weather small{display:inline-block;margin:12px 8px 4px 0}\n.library53 .libHead{justify-content:space-between}.libHero{min-height:135px;border-radius:16px;background-size:cover;background-position:center;justify-content:space-between;align-items:end;color:#fff;padding:13px;margin-top:12px}\n:host .sheet .libHero .mini53{color:white;background:#132439a3}\n.libraryNote{font-size:12px;color:var(--muted);line-height:1.7}\n.wallGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}\n.wall53{min-width:0;border-radius:13px;overflow:hidden;border:1px solid transparent;display:block;text-align:left;padding:3px;background:var(--cc-skim)}\n.wall53 img{width:100%;display:block;aspect-ratio:16/9;object-fit:cover;border-radius:10px}\n.wall53 span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:5px 3px;font-size:11px}\n.foot53{margin:14px 0}.prefs .mini53{margin-top:12px}\n@media(max-height:745px){:host .sheet.sheet{padding:13px}.sheet .flow-tabs,.sheet .title{margin-bottom:9px}.barTitle,.q-deck .q-header{margin:10px 0 7px}.spectra i{height:20px}.look .lightDeck{margin-top:8px;padding-block:9px}.source53{min-height:54px;padding:8px 12px}}\n@media(max-width:460px){:host .sheet.sheet{padding:12px}.look .q-row{grid-template-columns:30px repeat(4,minmax(0,1fr));gap:2px}.look .q-deck .q-option{gap:3px;font-size:11px}.look .q-deck .q-option i{width:15px;height:15px}.look .q-deck .q-option i[data-button-sample]{height:11px}.look .spectra small{font-size:9px;letter-spacing:-.3px}.spectra{gap:4px}.lightDeck{padding-inline:10px}.slider{grid-template-columns:56px 1fr 35px;gap:6px;font-size:12px}.source53{padding:9px;gap:6px}.source53 b{font-size:12px}.wallGrid{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(forced-colors:active),(prefers-reduced-transparency:reduce){:host .sheet.sheet,:host([data-dark]) .sheet.sheet,:host .rail.rail{background:var(--surface)!important;backdrop-filter:none!important}}\n:host([data-quality=\"1\"]) .sheet.sheet,:host([data-quality=\"1\"]) .rail.rail{background:var(--surface)!important;backdrop-filter:none!important}\n\n");
make(root,'style','',":host .rail.rail .focus53{display:flex;align-items:center;justify-content:center;width:27px;height:27px;border-radius:50%;color:var(--ink);background:var(--cc-skim);box-shadow:inset 0 1px var(--cc-glow)}\n:host(:not([data-room])) .rail.rail .focus53,:host([data-tight]) .rail.rail .focus53,:host([data-float]) .rail.rail .focus53{display:none}\n.theater53{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;overflow:hidden;border:0;margin:0;padding:0;background:#0a1122;pointer-events:auto;-webkit-app-region:no-drag}\n.theater53::backdrop{background:#0a1122}.theater53 canvas{width:100%;height:100%;object-fit:cover}\n.theater53 .leave53{position:absolute;top:23px;right:28px;padding:9px 17px;background:#0a172dbd;color:#fff;border:1px solid #ffffff61;border-radius:50px;backdrop-filter:blur(18px);font-size:13px}\n.theater53 .leave53:hover{background:#22344ae8}\n.sheet .controls{border:1px solid var(--cc-stroke);background:var(--cc-skim);border-radius:17px;padding:1px 12px;gap:0}\n.sheet .controls button.opt{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:550;padding:12px 1px;gap:9px}\n.sheet .controls .opt:last-child{border:0}\n.optLabel{text-align:left}.optLabel small{font-size:11.5px;color:var(--muted);display:block;margin-top:3px;font-weight:400}\n:host .sheet .controls .opt i{height:27px;width:47px;flex:none;position:relative;border:0;padding:0;border-radius:99px;background:color-mix(in srgb,var(--muted) 27%,transparent)!important;box-shadow:inset 0 0 0 1px var(--cc-stroke)}\n:host .sheet .controls .opt[aria-checked=true] i{background:#65cbb6!important}\n:host .sheet .controls .opt i:before{content:\"\";position:absolute;top:3px;left:3px;height:21px;width:21px;transform:none;background:linear-gradient(145deg,#fff,#dfeafc);box-shadow:0 1px 3px #08122740,inset 0 1px #fff}\n:host .sheet .controls .opt[aria-checked=true] i:before{transform:translateX(20px)}\n:host .sheet .card:not([data-current]),:host .sheet .res-row:not([data-current]),:host .sheet .res-total,:host .sheet .flow-chart{background:var(--cc-skim);border:1px solid var(--cc-stroke);border-radius:17px}\n.libHead{flex-wrap:wrap}\n@media(max-width:420px){.libHead b{display:none}}\n@media(prefers-reduced-motion:reduce){.sheet *,.rail *{animation:none!important;transition:none!important}}\n");
make(root,'style','',"\n:host .sheet.sheet{width:min(448px,calc(100vw - 16px))}\n.look .q-deck .q-header{justify-content:flex-start;align-items:center;gap:7px}\n.look .q-deck .q-header svg{color:var(--cc-sky);flex:none}\n.look .q-header strong{font-size:13.5px;font-weight:650;letter-spacing:.015em}\n.look .probe b{font-size:11.5px;font-weight:600}\n.look .lightDeck .probe i{background:linear-gradient(122deg,#fff3,transparent 70%),color-mix(in srgb,var(--paint) 86%,white)}\n.look .lightDeck .probe:focus-visible{outline:2px solid var(--ink)}\n.look .advanced summary:hover{color:var(--cc-sky)}\n.look .sheet .buttons{font:inherit}\n@media(max-width:420px){.look .q-deck .q-option span{font-size:11px}.sheet .flow-tabs{gap:2px}}\n");
const light52=(()=>{
const html=document.documentElement,glass=make(look,'div','lookBody'),gallery=make(look,'section','library53');
const catalog=[],hues=[['冰川','#adebff','#8297ff'],['极光','#b2fbe4','#249eb7'],['幻境','#ffd2f5','#a687ff'],['黑曜石','#e0e5f6','#8793b0'],['绒夜','#ffb7cf','#c9746c'],['落日','#ffd394','#eb8466'],['森林','#c9f5cf','#62ae94'],['深空','#b8ceff','#6974ee'],['玫瑰','#ffc8df','#dd6daa']];
const gem="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgYXJpYS1oaWRkZW49InRydWUiPgo8ZGVmcz4KIDxsaW5lYXJHcmFkaWVudCBpZD0iY3J5c3RhbEZpbGwiIHgxPSIwIiB5MT0iMCIgeDI9IjAuNyIgeTI9IjEiPjxzdG9wIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9Ii4yNCIgc3RvcC1jb2xvcj0iI2EwZTZmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiM4Mzg3ZmYiIHN0b3Atb3BhY2l0eT0iLjc1Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZWM5N2ZmIi8+PC9saW5lYXJHcmFkaWVudD4KIDxsaW5lYXJHcmFkaWVudCBpZD0iY29yZSIgeDE9IjQiIHgyPSI0MiIgeTE9IjUiIHkyPSI0MyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9Ii4xOSIgc3RvcC1jb2xvcj0iIzY4ZTZmZiIvPjxzdG9wIG9mZnNldD0iLjQ0IiBzdG9wLWNvbG9yPSIjNjc3NGZiIi8+PHN0b3Agb2Zmc2V0PSIuNjEiIHN0b3AtY29sb3I9IiMzNDM4ODAiLz48c3RvcCBvZmZzZXQ9Ii43OCIgc3RvcC1jb2xvcj0iI2JkNjlmZCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZDdmZiIvPjwvbGluZWFyR3JhZGllbnQ+CiA8bGluZWFyR3JhZGllbnQgaWQ9InJpbSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9Ii44NyI+PHN0b3Agc3RvcC1jb2xvcj0iIzcyZjNmNCIvPjxzdG9wIG9mZnNldD0iLjQzIiBzdG9wLWNvbG9yPSIjZmZmIi8+PHN0b3Agb2Zmc2V0PSIuNjYiIHN0b3AtY29sb3I9IiM5NzlmZmQiLz48c3RvcCBvZmZzZXQ9Ii44OCIgc3RvcC1jb2xvcj0iI2U2OTZmZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZiIvPjwvbGluZWFyR3JhZGllbnQ+CiA8cmFkaWFsR3JhZGllbnQgaWQ9InNoZWxsIj48c3RvcCBzdG9wLWNvbG9yPSIjMjkzMzc2IiBzdG9wLW9wYWNpdHk9Ii4xIi8+PHN0b3Agb2Zmc2V0PSIuNzMiIHN0b3AtY29sb3I9IiM2ZTYzYzMiIHN0b3Atb3BhY2l0eT0iLjQ1Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZGNmMmZmIiBzdG9wLW9wYWNpdHk9Ii43Ii8+PC9yYWRpYWxHcmFkaWVudD4KPC9kZWZzPgo8ZyB0cmFuc2Zvcm09InJvdGF0ZSgtMTkgMjQgMjQpIj4KIDxwYXRoIGQ9Ik00IDI1UTQgMTkgMTMgMTRMMjEgN1EyNiAyIDMzIDZRNDAgMTAgNDIgMjFRNDQgMjkgMzQgMzVMMjMgNDJRMTcgNDUgMTAgMzlRNCAzNCA0IDI1WiIgZmlsbD0idXJsKCNzaGVsbCkiIHN0cm9rZT0idXJsKCNyaW0pIiBzdHJva2Utd2lkdGg9IjEuNiIvPgogPHBhdGggZD0iTTUgMjVDNyAxMiAyMSAyMSAyNSAyNlMzOCAzNCA0MiAyMUM0MyAzMCAzMyAzNSAyNyAzNkMyMCAzNCAxNyAyMCAxMCAyNVE2IDI4IDkgMzZRNCAzMSA1IDI1WiIgZmlsbD0idXJsKCNjb3JlKSIgc3Ryb2tlPSJ1cmwoI3JpbSkiIHN0cm9rZS13aWR0aD0iMS4yIi8+CiA8cGF0aCBkPSJNOCAyM0MxMiA3IDE5IDMgMjYgOUMzMiAxNCAyOCAyOSAzNSAzMFE0MiAyOSA0MiAyMkM0NCAzNiAzMyA0MCAyOCAzM0MyMiAyNiAyNCAxMiAxOCAxM1ExMyAxMyA4IDIzWiIgZmlsbD0idXJsKCNjb3JlKSIgc3Ryb2tlPSJ1cmwoI3JpbSkiIHN0cm9rZS13aWR0aD0iMS4zIi8+CiA8cGF0aCBkPSJNMTIgMzhDMjMgNDMgMjAgMTQgMzQgMTNDMzkgMTEgNDIgMTYgNDIgMjBRMzggMTQgMzMgMjFDMzAgMjYgMjkgNDAgMTggNDJRMTQgNDIgMTIgMzhaIiBmaWxsPSJ1cmwoI3JpbSkiIG9wYWNpdHk9Ii44NSIvPgogPHBhdGggZD0iTTkgMzBROCAyMCAxOCAyMU0zMCA5UTM0IDExIDMzIDEyTTI1IDM1UTIwIDQzIDE2IDQwIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjEuMiIvPgo8L2c+PGcgY2xhc3M9ImdsaW50Ij48cGF0aCBkPSJNMzkgM1E0MCA5IDQ1IDEwUTQwIDExIDM5IDE2UTM4IDExIDMzIDEwUTM4IDkgMzkgM1oiIGZpbGw9IiNmZmYiLz48L2c+PC9zdmc+";
function gemImg(p){const img=make(p,'img','gem53');img.src=gem;img.alt='';return img}
for(const page of pages){
 const title=page.querySelector('.title');title.querySelector(':scope>svg')?.remove();title.prepend(gemImg(title));
}
quick.prepend(gemImg(quick));
const chapter=make(glass,'div','chapter');icon(chapter,'M3 4h14v12H3z M3 13l5-5 4 4 2-2 3 3 M13 7h.1');make(chapter,'span','','壁纸与环境光');


const head=make(glass,'div','source53'),infoIcon=make(head,'i'),heading=make(head,'div');
icon(infoIcon,'M3 3h14v14H3z M3 14l5-5 4 4 2-2 3 3 M13 6h.1v.1');
make(heading,'b','','壁纸 · 本地与桌面');const info=make(heading,'small','','正在载入');
const openLib=btn(head,'mini53','壁纸库',()=>library(true));icon(openLib,'M7 3h10v10H7z M3 7v10h10 M7 11l4-4 3 3 3-2');make(openLib,'span','','壁纸库');
const bar=make(gallery,'div','libHead'),back=btn(bar,'mini53','返回外观',()=>library(false),'‹  返回外观');
make(bar,'b','','壁纸库');
const follow=btn(bar,'mini53','跟随桌面',()=>pickWall(20),'跟随桌面');
const poster=make(gallery,'div','libHero'),posterName=make(poster,'strong'),motion=btn(poster,'mini53','暂停或播放壁纸',pause,'暂停');
const rotation=make(gallery,'div','auto61'),autoLabel=make(rotation,'div');
make(autoLabel,'b','','自动轮播');make(autoLabel,'small','','每分钟换一张本地或内置壁纸。');
const automatic=btn(rotation,'knob53','自动轮播',()=>pickWall(autoMode?Math.max(1,catalog.findIndex(x=>x.key===key)+1):0));automatic.setAttribute('role','switch');
let autoMode=true,rotated=false;
make(gallery,'p','libraryNote','在工作台「外观」打开壁纸文件夹，最多读取 16 个本地文件。跟随桌面需运行兼容的 Wallpaper Engine。各窗口共用选图。');
make(root,'style','', '.auto61{display:flex;align-items:center;gap:10px;margin:14px 0 0;padding:10px 12px;border:1px solid var(--cc-stroke);background:var(--cc-skim);border-radius:14px}.auto61 small{display:block;color:var(--muted);font-size:11px;margin-top:3px}.libraryNote{font-size:11px;margin-top:8px}');
gallery.hidden=true;
const cards=[];
let missing=false;const grid=make(gallery,'div','wallGrid');
function showCards(list){
 catalog.splice(0,catalog.length,...list);cards.length=0;grid.replaceChildren();
 list.forEach((item,i)=>{
  const b=btn(grid,'wall53',item.title,()=>pickWall(i+1));
  const thumb=make(b,'img');thumb.alt='';thumb.src=item.thumb;make(b,'span','',item.title+(['mp4','webm'].includes(item.kind)?' · 视频':''));cards.push(b);
 });lastDisplay='';
}
make(gallery,'small','libraryNote','场景请将高清录制视频放入壁纸目录的 Scenes 子目录，文件名使用工坊编号。低分辨率工坊预览会自动跳过。');

let savedScroll=0,choice=-1,selection=0;
function library(show){
 if(show)savedScroll=glass.scrollTop;
 gallery.hidden=!show;glass.hidden=show;
 if(show){gallery.scrollTop=0;back.focus({preventScroll:true})}
 else{glass.scrollTop=savedScroll;openLib.focus({preventScroll:true})}
 reposition()
}
function pickWall(i){
 choice=i;txt(posterName,i===20?'正在跟随桌面':i?'正在载入 · '+catalog[i-1].title:'正在恢复轮播');
 if(still)save(strength,false);
}
const panel=make(glass,'section','lightDeck'),line=make(panel,'div','lightLine');
panel.prepend(head);make(line,'strong','','自适应环境光');
const status=make(line,'span','sampleNote');
const on=btn(line,'knob53','自适应环境光',flip);on.setAttribute('role','switch');
const spectra=make(panel,'div','spectra'),swatches=['侧栏','账号栏','输入框'].map(title=>{
 const box=make(spectra,'div','probe');box.tabIndex=0;box.dataset.area=title;make(box,'i');make(box,'b','',title);return box
});
function range53(parent,name,min,max,value,unit){
 const wrap=make(parent,'label','slider');make(wrap,'span','',name);const input=make(wrap,'input');input.type='range';input.min=min;input.max=max;input.setAttribute('aria-label',name);
 const output=make(wrap,'output');
 input.paint=n=>{if(+input.value!==n)input.value=n;input.style.setProperty('--value',((n-min)/(max-min)*100)+'%');output.textContent=n+unit};
 input.paint(value);return input
}
const slider=range53(panel,'反射强度',0,100,72,'%');
const material=look.querySelector('.q-deck');glass.append(material);
const mh=material.querySelector('.q-header');mh.querySelector('strong').textContent='玻璃与材质';mh.prepend(icon(mh,'M2 7l8-4 8 4-8 4zM2 10l8 4 8-4M2 13l8 4 8-4').parentNode);

const hueHead=make(glass,'div','barTitle','强调色');hueHead.append(themeName);
choices.classList.add('hues');glass.append(choices);
samples.forEach((b,i)=>{b.style.setProperty('--a',hues[i][1]);b.style.setProperty('--b',hues[i][2]);b.replaceChildren()});

const defaults=[48,25,20],values=defaults.slice(),edits=new Map(),busy=new Set(),holds=[0,0,0],bases=[770,822,859];
const scales=[['面板浓度',26,77,'%'],['磨砂模糊',6,42,'px'],['背景压暗',0,65,'%']].map(([name,min,max,unit],i)=>{
 const input=range53(glass,name,min,max,values[i],unit);
 input.oninput=()=>{busy.add(i);values[i]=+input.value;styleGlass()};
 input.onchange=()=>{busy.delete(i);holds[i]=performance.now()+2600;edits.set(i,bases[i]+values[i]-min)};
 input.onblur=()=>{if(busy.has(i))input.onchange()};return input
});
const wx=look.querySelector('.weather');
const advanced=make(glass,'details','advanced'),fold=make(advanced,'summary');
icon(fold,'M3 6h4m4 0h6M3 14h8m4 0h2M7 4h4v4H7zM11 12h4v4h-4z');fold.append(document.createTextNode('高级设置'));
const badge=make(fold,'span','','窗景');advanced.append(wx);
function updateWeather(){
 const w=wx.querySelector('div button[aria-pressed=true]')?.textContent||'关闭';
 txt(badge,'窗景 · '+(quality===1?'节能暂停':w))
}
const bottom=make(glass,'div','foot53');bottom.append(look.querySelector('.bottom'));
btn(bottom,'mini53','恢复外观默认值',()=>{
 set(0);weatherUI.quality(0);weatherUI.reset();resetLight();pickWall(0);
 defaults.forEach((n,i)=>{values[i]=n;scales[i].onchange()});styleGlass();updateWeather();advanced.open=false;glass.scrollTop=0
},'恢复默认');
settings.querySelector('.flow-tabs').after(controls);
btn(settings,'mini53','使用原版图标和按钮',()=>q04.select(0),'使用原版图标和按钮');

function resetLight(){q04.select(11);save(72,false)}
function flip(){save(strength?0:remember||72,still)}
function pause(){save(strength,!still)}

const sheet53=new CSSStyleSheet();sheet53.replaceSync(':root[data-silk-tone]{}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet53];
function styleGlass(){
 const [density,blur,dim]=values;
 scales.forEach((b,i)=>b.paint(values[i]));
 for(const target of [sheet53.cssRules[0].style,host.style]){
  target.setProperty('--f-density',density+'%');target.setProperty('--f-blur',blur+'px');target.setProperty('--f-dim',dim+'%')
 }
}
function recvGlass(n){
 if(!Number.isInteger(n)||n<0||n>=126984)return;
 const v=[26+n%52,6+Math.floor(n/52)%37,Math.floor(n/1924)];
 let changed=false;
 v.forEach((value,i)=>{if(busy.has(i)||edits.has(i))return;if(value===values[i])holds[i]=0;else if(performance.now()>holds[i]){values[i]=value;changed=true}});
 if(changed)styleGlass()
}
styleGlass();
function repaintPalette(i,out){
 const swatch=swatches[i];
 const color=out?.palette||'#8596B4';if(swatch.style.getPropertyValue('--paint')!==color)swatch.style.setProperty('--paint',color);
 const desc=out?color+' · '+out.l+'%':'区域已收起';
 if(swatch.dataset.detail!==desc){swatch.dataset.detail=desc;swatch.setAttribute('aria-label',swatch.dataset.area+' '+desc)}
 if(host.style.getPropertyValue('--probe'+i)!==color)host.style.setProperty('--probe'+i,color);
}
function display(){
 const live=usable()&&!!key;
 on.setAttribute('aria-checked',String(!!strength));
 if(!drag)slider.paint(strength);
 const type=kind==='gif'?'动图':kind==='mp4'||kind==='webm'?(movie?.videoHeight?'本机视频 · '+movie.videoHeight+'p':'本机视频'):'静态壁纸';
 const state=missing?'没有高清桌面源 · '+label:!live?(label||'正在载入'):label+' · '+(selection?'固定 · ':autoMode?'轮播 · ':'跟随 · ')+type;
 txt(info,state);info.title=state;txt(status,!strength?'已关闭':!live?'等待画面':degraded?'视频不可用 · 封面':still?'已定格':total&&size<total?'载入中':!total?'静态取色':!movable()?'动效暂停':'跟随画面');
 txt(motion,quality===1?'节能暂停':still?'播放':'暂停');motion.disabled=quality===1;
 if(choice===-1)txt(posterName,label||'等待主屏');
 const at=catalog.findIndex(item=>item.key===key);
 if(at>=0)poster.style.backgroundImage='linear-gradient(0deg,#071429d9,transparent),url("'+catalog[at].thumb+'")';else poster.style.removeProperty('background-image');
 follow.setAttribute('aria-pressed',String(!autoMode&&!selection));txt(follow,autoMode||selection?'跟随桌面':'跟随中');
 automatic.setAttribute('aria-checked',String(autoMode));
 cards.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===at)));
 for(const node of [host,html])node.toggleAttribute('data-flow-light',!!(live&&strength));
 if(!key)swatches.forEach((b,i)=>repaintPalette(i,null));
 updateWeather()
}

const theater=make(root,'dialog','theater53');theater.setAttribute('aria-label','沉浸看壁纸');
const film=make(theater,'canvas'),filmPen=film.getContext('2d',{alpha:false});
const leave=btn(theater,'leave53','退出沉浸',()=>theater.close(),'退出沉浸   Esc');


const galleryView=btn(bar,'mini53','沉浸看壁纸',immerse,'沉浸');
let screening=0;
function screenFrame(){
 if(!theater.open)return;
 if(!usable()||!key){theater.close();return}
 const src=shownImage||cover,w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;
 if(w&&h){
  if(film.width!==w||film.height!==h){film.width=w;film.height=h}
  try{filmPen.drawImage(src,0,0,w,h)}catch{}
 }
 screening=setTimeout(screenFrame,movable()&&movie?41:310)
}
function immerse(){
 if(!key||!usable()){tell('请先选择可播放的壁纸');return}
 dismiss();theater.showModal();leave.focus({preventScroll:true});screenFrame()
}
theater.addEventListener('close',()=>{clearTimeout(screening);film.width=film.height=1});
theater.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();theater.close()}});
const tag=make(master,'span','optLabel');tag.append(master.firstChild);make(tag,'small','','在流光与原生界面之间切换');master.prepend(tag);
make(root,'style','',":host .rail.rail{gap:4px;padding:3px 5px;height:35px}\n:host .rail.rail .quick{padding:0 10px 0 6px;gap:5px;align-items:center}\n.quick .gem53{width:19px;height:19px}.quick:hover .gem53{transform:rotate(14deg)}\n:host([data-tight]) .rail.rail .quick,:host([data-float]) .rail.rail .quick{padding-inline:5px}\n:host .sheet.look{width:min(448px,calc(100vw - 16px))}\n.sheet .title,.sheet .flow-tabs{margin-bottom:13px}\n.look .chapter,.look .advanced summary{font-size:13.5px;color:var(--ink);font-weight:650;letter-spacing:.015em;display:flex;align-items:center;gap:7px}\n.chapter>svg,.advanced summary svg{color:var(--cc-sky);width:16px;height:16px}\n.look .chapter{margin:0 0 9px}\n.look .source53{padding:0;min-height:38px;background:none;border:0;border-radius:0;gap:8px}\n.source53>i{display:none}.source53 small{margin-top:1px;font-size:11.5px}\n.look .lightDeck{margin:0;padding:12px 15px 10px;border-radius:18px}\n.lightLine{border-top:1px solid var(--cc-stroke);margin-top:9px;padding-top:8px;min-height:37px}\n.lightLine strong{font-size:12.5px;font-weight:550}\n.lightDeck .spectra{margin:9px 0 8px;gap:7px}\n.spectra .probe{position:relative;display:block;min-width:0;border-radius:9px;outline-offset:2px}\n.look .probe i{height:24px;border-radius:8px}\n.probe b{position:absolute;top:0;inset-inline:0;text-align:center;line-height:24px;margin:0;font-size:11.5px;color:#091933;text-shadow:0 1px 2px #fffa;letter-spacing:.03em}\n.probe::after{content:attr(data-detail);position:absolute;opacity:0;transition:opacity .12s;pointer-events:none;left:50%;bottom:calc(100% + 6px);white-space:nowrap;font:11px/1.4 Consolas,monospace;letter-spacing:0;padding:6px 8px;color:#fff;background:#0b1328f5;border:1px solid #e3f3ff3d;box-shadow:0 4px 14px #07122235;border-radius:9px;transform:translateX(-50%);z-index:6}\n.probe:is(:hover,:focus-visible)::after{opacity:1}\n.probe:first-child::after{left:0;transform:none}.probe:last-child::after{left:auto;right:0;transform:none}\n.look .lightDeck .slider{padding:1px 0}\n.look .q-deck{margin:14px 0 6px}\n.look .q-header{margin:0 0 9px;gap:7px}\n.look .q-row{margin-top:5px}\n.look .q-deck .q-option{min-height:34px;padding:6px 2px}\n.look .barTitle{margin:11px 0 8px;font-size:12.5px;font-weight:550}\n.look .choices.hues{padding:2px 1px 8px}\n.look .choices.hues button.swatch{max-width:26px}\n.look .slider{padding:4px 0;font-size:12.5px}\n.look .slider input{height:4px}\n.look .slider input::-webkit-slider-thumb{width:25px;height:17px;background:linear-gradient(140deg,#ffffffe6,#f1f7ff61);box-shadow:inset 0 1px #fff,0 2px 7px #04152e44}\n.look .advanced{margin:9px 0 0;padding:0 1px;border-top:1px solid var(--cc-stroke)}\n.look .advanced summary{list-style:none;cursor:pointer;min-height:43px}\n.advanced summary::-webkit-details-marker{display:none}\n.advanced summary span{margin-left:auto;font-size:11.5px;font-weight:400;color:var(--muted)}\n.advanced summary::after{content:'';width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg) translateY(-2px);margin:0 5px;opacity:.75}\n.advanced[open] summary::after{transform:rotate(225deg)}\n.look .advanced .weather>div span{margin:6px 0 2px}\n.look .advanced .weather small{margin:8px 0 1px}\n.look .foot53{margin:0;border-top:1px solid var(--cc-stroke);padding-top:10px;justify-content:space-between;gap:6px}\n.look .foot53 .bottom{margin:0;padding:0;border:0;color:var(--muted);font-size:11.5px}\n.look .foot53 .mini53{font-weight:450;font-size:11.5px}\n.sheet.prefs .glass-select{margin-top:10px}\n.sheet.prefs .controls .opt{border:0}\n.sheet.prefs .controls{margin-bottom:10px}\n@media(max-width:405px){.look .lightDeck{padding:9px}.source53 b{font-size:12px}.lightLine{gap:5px}.look .slider{grid-template-columns:58px 1fr 34px;gap:7px}.look .foot53 .bottom{font-size:10.5px}.look .advanced summary span{font-size:10.5px}.look .choices.hues button.swatch{max-width:23px}.probe::after{padding:4px;font-size:10px}}\n@media(max-height:780px){.look .chapter{margin-bottom:6px}.look .lightDeck{padding-block:8px}.lightLine{margin-top:6px;padding-top:5px}.look .barTitle{margin:7px 0 4px}.look .slider{padding:2px 0}.look .q-deck{margin-top:10px}.look .choices.hues{padding-bottom:5px}.sheet .title,.sheet .flow-tabs{margin-bottom:9px}}\n\n");

let mounted=null,routeFrame=0,oldDock=null,oldStream=null;
const treated=new Set();
// Place the actual timeline and footer in one column, without moving the scroll bar.
// Layout is restricted to light, active chat views. Never examine message contents.
let typingUntil=0,typingTimer=0;
function placePaper(){
 plane.toggleAttribute('data-reading',html.dataset.silkTone==='light'&&!!mounted&&!!(oldStream||oldDock))
}
function holdTyping(){
 if(!mounted||html.dataset.silkTone!=='light')return;
 typingUntil=performance.now()+1800;
 if(movie?.tagName==='VIDEO'&&!movie.paused)movie.pause();
 clearTimeout(typingTimer);typingTimer=setTimeout(()=>{typingUntil=0;if(mounted)update(false)},1820)
}
for(const ev of ['beforeinput','paste','compositionstart','compositionend'])document.addEventListener(ev,holdTyping,{capture:true,passive:true});
new MutationObserver(()=>{syncBay();if(mounted){placePaper();update(false)}}).observe(html,{attributes:true,attributeFilter:['data-silk-tone']});
function clearContainers(){
 plane.removeAttribute("data-reading");
 for(const e of treated)e.removeAttribute('data-flow-path');
 treated.clear();
 if(mounted)mounted.removeAttribute('data-flow-plane');
 mounted=oldDock=oldStream=null
}
function mountRoute(parent){
 const dock=visibleChild(parent,composerQuery),list=visibleChild(parent,streamQuery);
 if(mounted===parent&&dock===oldDock&&list===oldStream&&plane.parentNode===parent){
  let same=true;
  for(const node of [dock?.parentElement,list])for(let el=node;el&&el!==parent&&parent.contains(el);el=el.parentElement){
   if(!treated.has(el)){same=false;break}
  }
  if(same&&Array.from(treated).every(el=>el.isConnected&&parent.contains(el)))return false;
 }
 clearContainers();
 mounted=parent;oldDock=dock;oldStream=list;
 parent.setAttribute('data-flow-plane',getComputedStyle(parent).position==='static'?'relative':'active');
 for(const node of [dock?.parentElement,list]){
  for(let el=node;el&&el!==parent&&parent.contains(el);el=el.parentElement){
   if(el.matches('dialog,[role=dialog],[data-app-shell-leading-sidebar],[data-composer-appearance]'))break;
   el.setAttribute('data-flow-path','');treated.add(el)
  }
 }
 if(plane.parentNode!==parent){
  if(plane.isConnected&&parent.moveBefore){try{parent.moveBefore(plane,parent.firstChild)}catch{parent.prepend(plane)}}
  else parent.prepend(plane)
 }
 placePaper();
 scanAt=0;
 if(main!==parent||composer!==dock||timeline!==list)observe(performance.now());
 return true
}
function routeChanged(){
 routeAt=0;
 if(routeFrame||document.hidden)return;
 routeFrame=requestAnimationFrame(()=>{
  routeFrame=0;routeAt=0;
  const parent=backgroundPlane(true);
  if(!parent)return;
  forgetCopies(parent,fx);forgetCopies(parent,plane);
  const moved=parent!==main;
  if(moved||!host.isConnected||!toolbar?.isConnected)schedule();
  scanAt=0;observe(performance.now());
  // Reusing a timeline does not change the wallpaper. Rebind only when its path changes.
  if(enabledHere()&&(mounted!==parent||oldDock!==composer||oldStream!==timeline||plane.parentNode!==parent||mountRoute(parent)))update(true,true);
  if(moved||fx.parentNode!==parent)sync();
  weatherUI.sync(-1)
 })
}
function enabledHere(){return usable()&&!!key}
const routeObserver=new MutationObserver(records=>{
 for(const change of records){
  if(change.target.nodeType===1&&(rests.size||watched.size)){
   const dirty=change.target.closest('[data-turn-key]');if(dirty)wakeTurn(dirty)
  }
 }
 for(const change of records){
  if(change.type==='attributes'){
   if(change.attributeName==='data-app-action-sidebar-thread-active'||change.attributeName==='data-codex-inactive-chat-pane'||change.attributeName==='data-app-shell-main-surface'||change.target===mounted||change.target.contains(mounted)||change.target.contains(oldDock)||change.target.matches(surfaceQuery)){routeChanged();return}
   continue
  }
  if((!host.isConnected||toolbar&&!toolbar.isConnected)&&change.removedNodes.length)schedule();
  if(!toolbar&&change.addedNodes.length&&performance.now()>nextLayout){nextLayout=performance.now()+500;schedule()}
  if(!plane.isConnected&&mounted||oldDock&&!oldDock.isConnected||oldStream&&!oldStream.isConnected){routeChanged();return}
  for(const el of change.addedNodes){
   if(el.nodeType!==1||el===plane||el===host||el.matches('.flow-reflect53,#silk-tide'))continue;
   if(el===oldDock||el===oldStream||el.matches(surfaceQuery+','+composerQuery+','+streamQuery)||el.childElementCount&&(!mounted||!oldDock||!oldStream||change.target===mounted||!mounted.contains(change.target))&&el.querySelector(surfaceQuery+','+composerQuery+','+streamQuery)){routeChanged();return}
  }
 }
});
routeObserver.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-codex-inactive-chat-pane','hidden','inert','aria-hidden','data-app-shell-main-surface','data-app-action-sidebar-thread-active']});
window.addEventListener('pageshow',routeChanged);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)routeChanged()});
function holdFrame(){
 if(!plane.isConnected||!shownImage||!front()||reduce.matches||quality===1)return;
 try{
  const shot=document.createElement('canvas');shot.width=Math.min(2560,Math.ceil(innerWidth*devicePixelRatio));shot.height=Math.max(2,Math.round(720*innerHeight/innerWidth));
  const src=shownImage,w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;
  if(!w||!h)return;
  const k=Math.max(shot.width/w,shot.height/h);
  shot.getContext('2d').drawImage(src,(shot.width-w*k)/2,(shot.height-h*k)/2,w*k,h*k);
  shot.style.zIndex='4';stillShot?.remove();stillShot=shot;screen.append(shot)
 }catch{}
}
let stillShot=null;
function revealFrame(){
 const old=stillShot;if(!old)return;stillShot=null;
 const a=old.animate([{opacity:1},{opacity:0}],{duration:350,easing:'ease-out'});a.onfinish=a.oncancel=()=>old.remove()
}

const transparent=matchMedia('(prefers-reduced-transparency: reduce)');
let key='',label='',kind='',strength=72,remember=72,still=false,draft=-1,hold=0,drag=false,total=0,size=0,queue=[],frameUrl='',movie=null,stream=null,buf=null,ended=false,degraded=false,shownImage=null;
const plane=document.createElement('div');plane.id='flow-wallpaper';plane.dataset.flowInstance=flowInstance;plane.setAttribute('aria-hidden','true');plane.inert=true;
const screen=plane.attachShadow({mode:'closed'});
make(screen,'style','',':host{pointer-events:none}img,video,canvas{pointer-events:none;position:absolute;left:var(--wx,0);top:var(--wy,0);width:100vw;height:100vh;object-fit:cover}video{visibility:hidden}');
let trackOrigin=0,lastSample=0,gifReader=null,gifTimer=0,track=new Image(),count=0,requestLight=false;const cover=make(screen,'img');cover.alt='';
const usable=()=>!(mode&128)&&!force.matches&&!transparent.matches;
const movable=()=>usable()&&(html.dataset.silkTone!=='light'||performance.now()>=typingUntil)&&!still&&quality!==1&&front()&&!scrolling&&!glassBusy&&!reduce.matches&&html.dataset.reducedMotion!=='true';
const txt=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const reflections=new Map();
function reflect(el,r,freshReflect){
 if(!el||!r||r.width<8||r.height<8||!frame)return;
 let layer=reflections.get(el);
 if(!layer){
  const rel=getComputedStyle(el).position==='static';
  el.setAttribute('data-frost53',rel?'relative':'fixed');
  layer=document.createElement('div');layer.className='flow-reflect53';layer.inert=true;layer.setAttribute('aria-hidden','true');
  make(layer,'canvas');reflections.set(el,layer);
 }
 if(layer.parentNode!==el)el.append(layer);
 const canvas=layer.firstChild,w=Math.max(16,Math.round(r.width/5)),h=Math.max(16,Math.round(r.height/5));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 if(!freshReflect&&canvas.dataset.painted)return;canvas.dataset.painted="1";const ctx=canvas.getContext('2d');ctx.drawImage(sheet,r.left/innerWidth*W,r.top/innerHeight*H,r.width/innerWidth*W,r.height/innerHeight*H,0,0,w,h);
}
function prune(all){
 for(const [el,layer] of reflections)if(all||!el.isConnected){layer.remove();el.removeAttribute('data-frost53');reflections.delete(el)}
}

function save(n,pause){
 if(n)remember=n;
 strength=n;still=pause;draft=n+(pause?101:0);hold=performance.now()+1600;update(true);
}
slider.oninput=()=>{drag=true;strength=+slider.value;slider.paint(strength);update(true)};
slider.onchange=()=>{drag=false;save(+slider.value,still)};
slider.onblur=()=>{if(drag)slider.onchange()};
function clearMotion(){
 sampledVideo=null;
 clearTimeout(gifTimer);if(gifReader){gifReader.close();gifReader=null}
 if(movie){movie.onerror=null;if(movie.tagName==='VIDEO'){movie.pause();movie.removeAttribute('src');movie.load()}movie.remove()}
 if(frameUrl)URL.revokeObjectURL(frameUrl);
 movie=buf=stream=null;frameUrl='';queue=[];size=0;ended=false;
}
function fallback(){requestLight=true;degraded=true;clearMotion();update(true)}
// Files arrive via a detached element in this isolated world only. Keep
// playback independent of the message composer and the app's upload controls.
globalThis.__silkLocalMovie=file=>{
 if(!file||file.size!==total||movie||degraded||!['mp4','webm'].includes(kind))return false;
 const type=kind==='mp4'?'video/mp4':'video/webm';
 try{playLocal(file.slice(0,total,type));size=total;return true}
 catch{clearMotion();return false}
};
function playLocal(direct){
 const v=movie=make(screen,'video');v.muted=v.defaultMuted=v.loop=v.playsInline=v.disablePictureInPicture=v.disableRemotePlayback=true;
 v.preload='auto';v.onloadeddata=()=>{if(movie===v)update(true)};v.onerror=()=>{if(v===movie)fallback()};
 const blob=direct||new Blob(queue,{type:kind==='mp4'?'video/mp4':'video/webm'});queue=[];v.src=frameUrl=URL.createObjectURL(blob);
}

function accept(d){recvGlass(d.glass);selection=d.pick||0;autoMode=d.autoMode!==false&&!selection;rotated=!!d.rotated;if(Array.isArray(d.cards))showCards(d.cards);missing=!!d.missed;
 if(!drag&&(d.pref===strength+(still?101:0)||performance.now()>hold)){
  hold=0;strength=d.pref%101;still=d.pref>=101;if(strength)remember=strength;
 }
 label=d.title;
 if(key!==d.key||d.cover){
  if(d.cover&&key!==d.key)holdFrame();clearMotion();lastSample=0;trackOrigin=performance.now();count=0;requestLight=false;track=new Image();key=d.key;kind=d.kind;degraded=false;lastPixels=frame=null;previous=new WeakMap();shownImage=null;
  if(d.cover)cover.src=d.cover;else cover.removeAttribute('src');
 }
 total=d.total;
 if(d.failed&&!degraded){degraded=true;clearMotion()}

 if(d.part&&!degraded){
  try{
   if(size!==d.offset)return fallback();
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(d.part):Uint8Array.from(atob(d.part),c=>c.charCodeAt(0));
   queue.push(bytes);size+=bytes.length;
   if(kind==='mp4'||kind==='webm'){if(size===total)playLocal()}
   else if(size===total){
    const blob=new Blob(queue,{type:'image/gif'});queue=[];
    const renderGif=()=>{
    const gif=movie=make(screen,'img');gif.alt='';
    gif.onload=()=>{if(movie===gif){trackOrigin=performance.now();update(true)}};gif.onerror=()=>{if(movie===gif)fallback()};
    const reader=new FileReader();reader.onload=()=>{if(gif===movie)gif.src=reader.result};
    reader.readAsDataURL(blob)};
    if(!globalThis.ImageDecoder)renderGif();
    else {
     const canvas=movie=make(screen,'canvas');canvas.hidden=true;
     let index=0;const ctx=canvas.getContext('2d');
     const decoder=gifReader=new ImageDecoder({data:blob.stream(),type:'image/gif'});
     const failed=()=>{if(movie!==canvas)return;clearMotion();renderGif()};
     async function step(){
      if(canvas!==movie)return;
      if(index&&!movable()){gifTimer=setTimeout(step,230);return}
      try{
       const count=decoder.tracks.selectedTrack.frameCount;
       const {image}=await decoder.decode({frameIndex:index%count});
       const delay=clamp((image.duration||65000)/1000,32,1400);
       try{
        if(canvas!==movie)return;
        if(!index){canvas.width=image.displayWidth;canvas.height=image.displayHeight}
        ctx.drawImage(image,0,0);if(!index){canvas.dataset.ready='1';canvas.hidden=false;update(true)}
       }finally{image.close()}
       index++;gifTimer=setTimeout(step,delay)
      }catch{failed()}
     }
     decoder.completed.then(step,failed);
    }
   }
  }catch{fallback()}
 }
 if(!d.part||d.cover||size===total||d.pref!==strength+(still?101:0))update(false)
}
const sheet=document.createElement('canvas'),W=72,H=42;sheet.width=W;sheet.height=H;
const pen=sheet.getContext('2d',{willReadFrequently:true,alpha:false});
const mix=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b)),twice=v=>Math.round(v*2)/2;
const lum=c=>(c[0]*.238+c[1]*.666+c[2]*.096)/255;
function tint(c){
 const hi=Math.max(...c),lo=Math.min(...c),d=hi-lo;
 const bar=clamp((d-4)/39);
 return c.map(x=>clamp((x-lo)/(d||1)*(.28+.36*bar)*255+67+32*(1-bar)+lum(c)*24,0,255))
}
const rgb=c=>'rgb('+c.map(n=>Math.round(clamp(n,0,255))).join(' ')+')';
const hex=c=>'#'+c.map(n=>Math.round(clamp(n,0,255)).toString(16).padStart(2,'0')).join('').toUpperCase();
const energyMap=new Float64Array(W*H),chromaMap=new Float64Array(W*H);
function sample(x0,y0,x1,y1){
 let avg=[0,0,0],color=[0,0,0],ch=0,n=0,l=0,xw=0,yw=0,energy=0;
 let top=[0,0,0],wt=0,accent=[0,0,0],pop=0,move=0,mx=0,my=0;
 const a=clamp(Math.floor(x0*W),0,W-2),b=clamp(Math.round(x1*W),a+2,W);
 const c=clamp(Math.floor(y0*H),0,H-2),d=clamp(Math.round(y1*H),c+2,H);
 for(let y=c;y<d;y++)for(let x=a;x<b;x++){
  let j=4*(y*W+x),r=frame[j],g=frame[j+1],blue=frame[j+2],L=(.238*r+.666*g+.096*blue)/255;
  const range=(Math.max(r,g,blue)-Math.min(r,g,blue))/255;
  const s=(.02+range*range*2.4)*(.16+L),e=primary?energyMap[j>>2]:(energyMap[j>>2]=.001+Math.pow(L,4.5));
  // Favor a real illuminated object in the frame over a large grey area.
  const vivid=e*(range+.07);
  if(lastPixels){
   const diff=Math.min(1,(Math.abs(r-lastPixels[j])+Math.abs(g-lastPixels[j+1])+Math.abs(blue-lastPixels[j+2]))/92);
   const power=diff*diff*(L+.12);
   move+=power;mx+=power*(x+.5-a)/(b-a);my+=power*(y+.5-c)/(d-c);
  }
  const index=j>>2;
  let chroma=primary?chromaMap[index]:0;
  if(chroma<0){
  const contrast=(Math.abs(r-g)+Math.abs(g-blue)+Math.abs(r-blue))/510;
  // Isolate local warm objects and saturated secondary hues, e.g. the sunlit wood by the window.
  const distance=primary?Math.hypot(r-g-(primary.color[0]-primary.color[1])*.48,g-blue-(primary.color[1]-primary.color[2])*.48)/255:0;
  chromaMap[index]=chroma=Math.pow(contrast,1.6)*Math.pow(distance,2.45)*(.3+L);
  }
  pop+=chroma;
  accent[0]+=r*chroma;accent[1]+=g*chroma;accent[2]+=blue*chroma;wt+=vivid;top[0]+=vivid*r;top[1]+=vivid*g;top[2]+=vivid*blue;
  energy+=e;xw+=e*(x+.5-a)/(b-a);yw+=e*(y+.5-c)/(d-c);
  avg[0]+=r;avg[1]+=g;avg[2]+=blue;color[0]+=s*r;color[1]+=s*g;color[2]+=s*blue;ch+=s;n++;l+=L
 }
 avg=avg.map(x=>x/n);color=mix(avg,color.map(x=>x/ch),.88);
 const mot=clamp(move/(n*.018),0,.54);
 const secondary=pop>0?accent.map(x=>x/pop):avg;
 const alt=tint(secondary),base=tint(color),diff=Math.hypot(...base.map((x,i)=>x-alt[i]));
 const warm=clamp((diff-35)/114)*clamp(pop/(n*.00098));
 const body=mix(base,avg,.24);
 return {color:body,accent:mix(body,alt,.86*warm),hi:mix(tint(top.map(x=>x/wt)),top.map(x=>x/wt),.46),l:l/n,
 x:(1-mot)*xw/energy+mot*mx/(move||1),y:(1-mot)*yw/energy+mot*my/(move||1)}
}
let lastPixels=null,frame=null,lastTick=0,updated=0,previous=new WeakMap(),primary=null,groups=[];
const setPigment=(e,k,v)=>{if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v)};
function paint(el,rect,time,fresh,kind){
 const x=rect.left/innerWidth,y=rect.top/innerHeight,w=rect.width/innerWidth,h=rect.height/innerHeight;
 const vertical=kind==='side'||kind==='panel',reach=kind==='dock'?.19:.13;
 const ax=x-.045,bx=x+w+.045,ay=y-reach,by=y+h+.105;
 const one=sample(ax,ay,vertical?bx+.09:x+w*.56,vertical?y+h*.49:by);
 const two=sample(vertical?ax:x+w*.45,vertical?y+h*.5:ay,vertical?bx+.095:bx,by);
 const zone=sample(x-.012,y-.021,x+w+.012,y+h+.021),lift=sample(ax,ay,bx,by);
 const near=mix(one.color,primary.color,.1),far=mix(two.accent,primary.hi,.09);
 const shine=mix(lift.hi,primary.hi,.14);
 let curr=[...near,...far,...shine,zone.l,lift.x,lift.y,one.l,two.l];
 const prev=previous.get(el);if(!fresh&&prev&&!movable())curr=prev.slice();
 if(prev&&!fresh){let speed=Math.min(1,1-Math.exp(-time/490));curr=mix(prev,curr,speed)}
 previous.set(el,curr);
 const a=curr.slice(0,3),b=curr.slice(3,6),c=curr.slice(6,9);
 const bright=curr[9],k=strength/100;
 const depth=twice(clamp((bright-.29)*51,-9,25)*k);
 const base=kind==='side'?29:kind==='panel'?17:kind==='dock'?32:kind==='bubble'?12:24;
 const px=clamp((curr[10]-.5)*1.9+.5,.08,.92);
 const py=clamp((curr[11]-.5)*1.42+.5,.07,.93);
 const f1=twice(k*(base+curr[12]*7)),f2=twice(k*(base+curr[13]*7));
 const lead=mix(a,b,.45),blend=mix(lead,c,.18);
 const glow=rgb(mix(blend,[255,255,255],.30));
 setPigment(el,'--a1',rgb(a));setPigment(el,'--a2',rgb(b));setPigment(el,'--beam',rgb(c));
 setPigment(el,'--glow',glow);setPigment(el,'--energy',twice((.66+bright*.34)*k*100)+'%');setPigment(el,'--shift',depth+'%');
 setPigment(el,'--xpos',twice(px*100)+'%');setPigment(el,'--ypos',twice(py*100)+'%');setPigment(el,'--s1',f1+'%');setPigment(el,'--s2',f2+'%');
 setPigment(el,'--rimAmt',twice(k*(45+bright*35))+'%');
 el.classList.add('inlight');
 return {a,b,c,palette:hex(blend),l:Math.round(bright*100),depth}
}

let sampledVideo=null;
function draw(src,fresh){
 sampledVideo=null;
 const now=performance.now(),elapsed=clamp(now-lastTick,20,850);lastTick=now;
 const w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;
 if(!w||!h)return;
 const crop=Math.max(innerWidth/w,innerHeight/h),cw=innerWidth/crop,ch=innerHeight/crop;
 try{
 pen.drawImage(src,(w-cw)/2,(h-ch)/2,cw,ch,0,0,W,H);lastPixels=frame;frame=pen.getImageData(0,0,W,H).data}catch{return}
 updated++;chromaMap.fill(-1);primary=null;primary=sample(0,0,1,1);if(kind==="gif"&&src!==cover&&primary.l>.88&&lastPixels){frame=lastPixels;return}
 if(src===movie&&src.tagName==='VIDEO')sampledVideo={key,src,width:innerWidth,height:innerHeight,quality};
 paintFrame(elapsed,fresh)
}
function paintFrame(elapsed,fresh){
 groups=[[visibleChild(document,'[data-app-shell-leading-sidebar]')||visibleChild(document,'[data-sidebar-navigation-root]'),'side'],[rail,'rail'],[composer,'dock'],[look,'panel'],[quota,'panel'],[settings,'panel'],[manager.pane,'panel'],[visibleChild(document,'[data-app-shell-titlebar]'),'rail']];
 prune(false);const rects=groups.map(([e])=>e?.getBoundingClientRect());
 groups.forEach(([e,type],i)=>{
  const r=rects[i];if(!r||r.width<5||r.height<5){if(i<3)repaintPalette(i,null);return}if(i===0||i===7)reflect(e,r,fresh||quality===2||!(updated%2));
  const out=paint(e,r,elapsed,fresh,type);if(i<3)repaintPalette(i,out);
 })
}
let lastState='',lastDisplay='',timer=0,boxW=0,boxH=0;
function update(fresh,route=false){
 const parent=backgroundPlane(),enabled=usable()&&key&&(cover.naturalWidth||stillShot)&&!!parent,run=movable()&&enabled;
 const current=enabled?key:'';
 if(lastState!==current||html.hasAttribute('data-flow-wall')!==!!enabled){lastState=current;html.toggleAttribute('data-flow-wall',!!enabled);fresh=true}
 if(!enabled){
  if(!parent&&key&&usable()&&mounted?.isConnected){if(movie?.tagName==='VIDEO'&&!movie.paused)movie.pause();clearTimeout(timer);timer=setTimeout(()=>update(false),550);return}
  if(plane.isConnected)plane.remove();if(mounted)clearContainers();prune(true)
 }
 else if(fresh||mounted!==parent||composer!==oldDock||timeline!==oldStream||plane.parentNode!==parent){if(mountRoute(parent))fresh=true}

 if(enabled&&(fresh||parent.clientWidth!==boxW||parent.clientHeight!==boxH)){boxW=parent.clientWidth;boxH=parent.clientHeight;fresh=true;
  placePaper();
  let r=parent.getBoundingClientRect();
  plane.style.setProperty('--wx',(-r.left-parent.clientLeft)+'px');plane.style.setProperty('--wy',(-r.top-parent.clientTop)+'px');
 }
 let src=cover;
 if(movie?.tagName==='VIDEO'){
  const rate=html.dataset.silkTone==='light'&&oldStream?.isConnected ? .35 : 1;
  if(Math.abs(movie.playbackRate-rate)>.001)movie.playbackRate=rate;
  if(run&&movie.paused&&movie.readyState>=2){
   const vid=movie;vid.play().catch(e=>{if(vid===movie&&e.name!=='AbortError')fallback()})
  }else if(!run&&!movie.paused)movie.pause();
  if(movie.readyState>=2&&quality!==1&&!reduce.matches&&html.dataset.reducedMotion!=='true'){movie.style.visibility='visible';src=movie}else movie.style.visibility='hidden';
 }else if(movie?.tagName==='CANVAS'){if(movie.dataset.ready)src=movie}
 else if(movie){
  movie.hidden=!(run&&movie.naturalWidth);if(!movie.hidden)src=movie;
 }
 const id=[key,label,missing,size===total,selection,autoMode,rotated,mode,quality,!!run,usable(),still,strength,degraded,count].join('|');if(id!==lastDisplay||fresh){lastDisplay=id;display()}
 if(enabled&&(fresh||src!==shownImage||(run&&(movie||count)&&performance.now()-lastTick>=(quality===2?290:600)))){
  // The video remains mounted across conversations. Repaint the new geometry
  // from the current palette until the next normal sampling deadline.
  const age=performance.now()-lastTick,interval=quality===2?320:640;
  if(route&&run&&src===shownImage&&sampledVideo?.src===src&&sampledVideo.key===key&&
     sampledVideo.quality===quality&&sampledVideo.width===innerWidth&&sampledVideo.height===innerHeight&&age<interval){
   paintFrame(age,true);
   clearTimeout(timer);timer=setTimeout(()=>update(false),Math.max(1,interval-(performance.now()-lastTick)));return
  }
  draw(src,fresh||shownImage!==src);shownImage=src;
 }
 clearTimeout(timer);
 if(enabled)timer=setTimeout(()=>update(false),run&&(movie||count)?(quality===2?320:640):1450);
}
cover.onload=()=>{update(true);revealFrame()};
cover.onerror=()=>{revealFrame();if(key){key='';label='封面不可用';update(false)}};
let resizeFrame=0;
function refreshSize(){if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;update(true)})}
window.addEventListener('resize',refreshSize);
for(const ev of ['focus','blur'])window.addEventListener(ev,()=>update(true));
document.addEventListener('visibilitychange',()=>update(true));
new ResizeObserver(refreshSize).observe(rail);
let next="";
return {home(){if(!gallery.hidden){gallery.hidden=true;glass.hidden=false}advanced.open=false;glass.scrollTop=0;requestAnimationFrame(()=>update(true))},sync(d){if(d)accept(d);
 const state=[mode,quality,front(),glassBusy,scrolling,reduce.matches,force.matches,html.dataset.reducedMotion,transparent.matches].join('.');
 if(state!==next){next=state;updateWeather();update(false)}
 else if(key&&usable()&&!document.hidden&&(!plane.isConnected||main!==mounted||composer!==oldDock||timeline!==oldStream))routeChanged();
 },take(){if(choice>=0){let id=choice;choice=-1;return 425+id}if(edits.size){let [k,v]=edits.entries().next().value;edits.delete(k);return v-500}if(requestLight&&draft<0){requestLight=false;return 260}let n=draft;draft=-1;return n}}
})();

make(root,'style','',"\n@media screen and (forced-colors:none){\n:host(:not([data-dark])){\n &{color-scheme:light;--surface:#f6f9fe;--ink:#152941;--muted:#465c75;--accent:#18569f;--good:#006b62;--warn:#914503;--edge:#cbd9e9;--wash:#e4effc;--tile:#fff;--cc-skim:#ffffffea;--cc-stroke:#d2dfed;--cc-sky:#175ba0;--cc-pick:#dfedff;--cc-shade:#eaf0f8;--cc-glow:white;--pool:#e8eff8;--cut:#1a416618;--shadow:#18365b18}\n & .sheet.sheet.sheet{\n   &{color:var(--ink);background:linear-gradient(150deg,#edf5ff 0,#f8fbff 160px,#f5f8fd 78%,#eff6ff)!important;border:1px solid #bfcee0!important;box-shadow:inset 0 1px #fff,0 16px 48px #18325525,0 3px 10px #12264312!important;backdrop-filter:none!important;scrollbar-color:#9cb1c9 transparent}\n   & .flow-tabs{background:#e6eef8;border:1px solid #d4e0ef;box-shadow:inset 0 1px 2px #234e8110}\n   & .flow-tabs button{\n     &{color:#415975}\n     &:hover{background:#f4f8ff;color:#153f77}\n     &[aria-pressed=true]{color:#124c94!important;background:#fff!important;box-shadow:0 1px 4px #152e5921,inset 0 0 0 1px #c4d7ee!important;font-weight:650}\n   }\n   & .title .star-orbit{filter:none}\n   & .title button:hover{color:#164d8b;background:#dae9fb}\n   & :is(.res-row,.card)[data-current]{background:linear-gradient(110deg,#e1f1ff,#eff6ff);box-shadow:inset 0 0 0 1px #bad2ef}\n   & .res-row .review:enabled{color:#064f4c;background:#d6f3ee;box-shadow:inset 0 0 0 1px #91cfc7}\n   & .res-row .review:enabled:hover{background:#bdebe2}\n   & .guide{background:#eaf1fa}\n   & .knob53{background:#a6b6ca;box-shadow:inset 0 0 0 1px #385c7c35}\n   & .knob53[aria-checked=true],& [role=switch][aria-checked=true] i{background:#147b78!important}\n   & .choices.hues button.swatch[aria-pressed=true]{box-shadow:inset 0 0 0 2px white,0 0 0 2px #1d4e86!important}\n   & .choices.hues button.swatch[aria-pressed=true]::after{content:none}\n   & .res-row .review:disabled,& .card .tray-exit:disabled{opacity:1;color:#54667d;background:#edf2f8}\n   & :is(button,input,summary):focus-visible{outline:2px solid #115da9;outline-offset:2px}\n   & .lightDeck{background:linear-gradient(120deg,#ecf6ff,#fff 64%,#eef1ff)}\n   & .probe b{color:#142c49;text-shadow:0 0 3px #fff,0 0 6px #fff}\n }\n & .rail.rail.rail{background:linear-gradient(110deg,#fffffffa,#f0f6fffa)!important;border-color:#b5cae2!important;box-shadow:inset 0 1px #fff,0 2px 6px #17335013!important}\n & .rail .pill{background:linear-gradient(115deg,#d5edff,#d4e1ff);box-shadow:inset 0 0 0 1px #a5c5eb,0 1px 3px #17325018}\n & .rail .chip[aria-current=true]{color:#103d75}\n & .rail .quick.quick{background:white!important;box-shadow:inset 0 0 0 1px #d1deee!important}\n & .rail .toggle[aria-expanded=true]{color:var(--accent)}\n & .rail button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}\n & .sheet.quota:not(.star-panel) .card{\n   & .switch:enabled{background:#e4efff;color:#174d8b;box-shadow:inset 0 0 0 1px #bed5f1}\n   & .switch:enabled:hover{background:#cfe3ff}\n   & .switch:disabled{color:#405871;background:#e8eff8}\n }\n}\n}\n@media screen and (forced-colors:none){\n :host(:not([data-dark])) .sheet.sheet{\n  & .flow-tabs button{cursor:pointer}\n  & .flow-tabs button:not([aria-pressed=true]):hover{background:#f8fbff;box-shadow:inset 0 0 0 1px #c9dbf3;color:#124c94}\n  & .flow-tabs button:active{background:#d6e8ff}\n  & :is(.lookBody,.library53){overscroll-behavior:contain}\n }\n}\n");
theme();
globalThis.__silkUi=(flags,data)=>{
 const qp=flags>>>16;flags&=65535;
 const wx=flags>=256?(flags>>>8)-1:weatherInitial;flags&=255;
 const now=performance.now();
 if((!host.isConnected||!toolbar?.isConnected)&&now>nextLayout||!host.isConnected&&main?.isConnected){nextLayout=now+2200;layout()}
 const adopted=document.adoptedStyleSheets;
 for(const sheet of styleLayers)if(!adopted.includes(sheet))adopted.push(sheet);
 if(mode!==flags&&pending<0){mode=flags;theme()}
 if(quality!==1&&!document.hidden&&main?.isConnected&&fx.parentNode!==main&&!(mode&128)&&!force.matches)sync();
 weatherUI.sync(wx);q04.sync(qp);
 const sample52=data?.ambient;if(sample52)delete data.ambient;
 observe(now);try{light52.sync(sample52)}catch{}
 if(data!=null){const serialized=JSON.stringify(data);if(serialized!==last){render(data);last=serialized}}

 try{manager.update()}catch{}
 if(action){const n=action;action=0;if(n<4000000||manager.check(now,true)===1)return 1000+n}
 if(pending>=0){const m=pending;pending=-1;return m}
 const ambient52=light52.take();if(ambient52>=0)return 500+ambient52;
 const material=q04.take();if(material>=0)return 420+material;
 const changed=weatherUI.take();if(changed!==null)return 300+changed;
 const usable=host.isConnected&&!!main?.isConnected&&!!composer?.isConnected&&!!state.current&&(document.hidden||!!host.getClientRects().length&&!!composer.getClientRects().length);
 const reply=host.isConnected?(front()?-10:-20)-signal-(usable?30:0):-2;
 return usable?reply-100*manager.check(now)-(active(manager.pane)&&front()?1000:0):reply
};
return globalThis.__silkUi(style,board)
})
