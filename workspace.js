const $ = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let currentView = 'desk', motionPaused = reducedMotion, accent = '#80f2d0';
function toast(message) { $('toast').textContent = message; $('toast').classList.add('show'); clearTimeout(window.toastTimeout); window.toastTimeout = setTimeout(() => $('toast').classList.remove('show'), 2600); }
function go(view) {
  currentView = view;
  document.querySelectorAll('.view').forEach(el => el.hidden = el.id !== 'view-' + view);
  document.querySelectorAll('[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === view));
  $('viewName').textContent = {desk:'控制台', articles:'内容档案', lab:'视觉实验室'}[view];
  if (view === 'lab') resizeArt();
  try { localStorage.setItem('guanwu-view-v2', view); } catch {}
}
document.querySelectorAll('[data-view],[data-goto]').forEach(el => el.onclick = () => go(el.dataset.view || el.dataset.goto));
$('writeNew').onclick = () => { form.reset(); $('postId').value = ''; openPanel(admin, $('title')); };
function updateDashboard() {
  $('postCount').textContent = posts.length;
  $('recentPosts').innerHTML = posts.slice().sort((a,b) => b.date.localeCompare(a.date)).slice(0,2).map(p => '<button class="mini-post" data-recent="'+esc(p.id)+'"><span>'+esc(p.category)+' / '+esc(p.date)+'</span><strong>'+esc(p.title)+'</strong></button>').join('') || '<p class="notice">还没有文章，在写作台开始第一篇。</p>';
  const counts = [...new Set(posts.map(p => p.category))].map(c => [c, posts.filter(p => p.category === c).length]);
  const colors = ['#80f2d0','#82b7ff','#c2a8ff','#ffb478'];
  let x = 0;
  $('distribution').innerHTML = counts.map(([c,n],i) => { const w = posts.length ? n/posts.length*300 : 0; const s='<rect x="'+x+'" y="28" width="'+Math.max(0,w-3)+'" height="44" rx="3" fill="'+colors[i%4]+'"><title>'+esc(c)+': '+n+'</title></rect>'; x += w; return s; }).join('');
  $('distributionLegend').textContent = counts.map(([c,n]) => c+' '+n+'篇').join(' / ') || '暂无分类';
}
const baseRender = render; render = function() { baseRender(); updateDashboard(); }; updateDashboard();
$('recentPosts').onclick = e => { const item = e.target.closest('[data-recent]'); if (!item) return; const card = [...document.querySelectorAll('[data-open]')].find(n => n.dataset.open === item.dataset.recent); if(card) card.click(); else {active='全部';query='';$('search').value='';render();document.querySelector('[data-open="'+CSS.escape(item.dataset.recent)+'"]')?.click();} };
const nodeDescriptions = [
  ['内容，让观察留下来。','把零散的想法整理成文章。进入内容档案，搜索、分类，或在写作台继续编辑。'],
  ['用算法，试着改变一种观看方式。','进入视觉实验室，调节粒子密度与速度；移动指针改变投影，导出你的当前画面。'],
  ['给注意力，一个清楚的起点。','专注计时按真实经过时间计算；切换工作区后仍继续，结束时给出提示。'],
  ['先留下，再慢慢想。','灵感便签自动保存到当前浏览器。切换页面或刷新后，还能接着写。']
];
let activeNode = 0;
document.querySelectorAll('[data-node]').forEach(el => el.onclick = () => { activeNode = Number(el.dataset.node); document.querySelectorAll('[data-node]').forEach(n => n.classList.toggle('active',n===el)); $('nodeTitle').textContent=nodeDescriptions[activeNode][0];$('nodeText').textContent=nodeDescriptions[activeNode][1]; });
setInterval(() => $('clock').textContent = new Date().toLocaleTimeString('zh-CN',{hour12:false}),1000);
$('clock').textContent = new Date().toLocaleTimeString('zh-CN',{hour12:false});
let remaining=25*60, deadline=0, running=false;
function paintTimer(){const seconds=Math.max(0,Math.ceil(remaining));$('timer').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');$('timerToggle').textContent=running?'暂停':'开始专注';}
function toggleTimer(){if(running){remaining=Math.max(0,(deadline-Date.now())/1000);running=false;}else{if(remaining<=0)remaining=1500;deadline=Date.now()+remaining*1000;running=true;}$('timerLabel').textContent=running?'专注进行中，允许自己只做这一件事。':'已暂停，可随时继续。';paintTimer();}
$('timerToggle').onclick=toggleTimer;
$('timerReset').onclick=()=>{running=false;remaining=1500;paintTimer();$('timerLabel').textContent='把接下来的25分钟交给一件事。';};
setInterval(()=>{if(!running)return;remaining=Math.max(0,(deadline-Date.now())/1000);if(remaining<=0){running=false;$('timerLabel').textContent='本次专注结束，休息一下。';toast('25分钟专注已完成。');}paintTimer();},250);
try{$('quickNote').value=localStorage.getItem('guanwu-note-v2')||'';}catch{$('noteStatus').textContent='存储不可读取，请另存文字。';}
$('quickNote').oninput=()=>{try{localStorage.setItem('guanwu-note-v2',$('quickNote').value);$('noteStatus').textContent='已保存到当前浏览器';}catch{$('noteStatus').textContent='保存失败，文字仍保留在输入框中。';}};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('当前浏览器不支持全屏，请使用F11。');}};
$('openCommand').onclick=()=>{document.querySelectorAll('[data-command]').forEach(n=>n.hidden=false);$('commandSearch').value='';openPanel($('commandOverlay'),$('commandSearch'));};
$('commandOverlay').onclick=e=>{if(e.target.id==='commandOverlay')closePanel(e.currentTarget);};
$('commandSearch').oninput=e=>document.querySelectorAll('[data-command]').forEach(n=>n.hidden=!n.textContent.includes(e.target.value.trim()));
document.querySelectorAll('[data-command]').forEach(el=>el.onclick=()=>{const action=el.dataset.command;closePanel($('commandOverlay'));if(['desk','articles','lab'].includes(action))go(action);if(action==='write')$('writeNew').click();if(action==='focus'){go('desk');toggleTimer();}if(action==='export'){const url=URL.createObjectURL(new Blob([JSON.stringify(posts,null,2)],{type:'application/json'}));download(url,'guanwu-articles.json');}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(document.querySelector('.admin.show,.overlay.show'))return;$('openCommand').click();}if(e.key==='Enter'&&document.activeElement===$('commandSearch')){document.querySelector('[data-command]:not([hidden])')?.click();}});
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const canvas=$('networkCanvas'),ctx=canvas.getContext('2d');let netW=0,netH=0;
const art=$('artCanvas'),artCtx=art.getContext('2d');let artW=0,artH=0,pointer={x:0,y:0},tick=0;
function fit(c){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);c.getContext('2d').setTransform(d,0,0,d,0,0);return[r.width,r.height];}
function resizeNet(){[netW,netH]=fit(canvas);}function resizeArt(){if(!$('view-lab').hidden)[artW,artH]=fit(art);}
new ResizeObserver(resizeNet).observe($('network'));new ResizeObserver(resizeArt).observe(art.parentElement);
const coords=[[.24,.28],[.77,.23],[.82,.65],[.22,.74]];
function drawNetwork(t){ctx.clearRect(0,0,netW,netH);const center=[netW*.5,netH*.48];coords.forEach(([nx,ny],i)=>{if(netW<400){[nx,ny]=[[.21,.24],[.79,.21],[.79,.75],[.21,.78]][i];}const end=[netW*nx,netH*ny];ctx.beginPath();ctx.moveTo(...center);ctx.lineTo(...end);ctx.strokeStyle=i===activeNode?accent+'a0':'#41607970';ctx.lineWidth=i===activeNode?1.5:1;ctx.stroke();for(let k=0;k<4;k++){const u=((t*.00013+k/4+i*.12)%1);const x=center[0]+(end[0]-center[0])*u,y=center[1]+(end[1]-center[1])*u;ctx.beginPath();ctx.arc(x,y,i===activeNode?2.5:1.5,0,Math.PI*2);ctx.fillStyle=i===activeNode?accent:'#6d93aa';ctx.fill();}});ctx.strokeStyle=accent+'25';for(let r=75;r<Math.min(netW,netH)*.48;r+=34){ctx.beginPath();ctx.ellipse(...center,r,r*.62,-.3,0,Math.PI*2);ctx.stroke();}}
function drawArt(){if(!artW||!artH)return;artCtx.clearRect(0,0,artW,artH);const count=Number($('density').value),cx=artW/2,cy=artH/2,scale=Math.min(artW,artH)*.36;artCtx.strokeStyle=accent+'23';for(let ring=0;ring<7;ring++){artCtx.beginPath();artCtx.ellipse(cx,cy,scale*(.45+ring*.1),scale*(.25+ring*.055),-.45+pointer.x*.3,0,Math.PI*2);artCtx.stroke();}const projected=[];for(let i=0;i<count;i++){const phi=i*2.399963,theta=Math.acos(1-2*(i+.5)/count),rot=tick*.003;const x=Math.sin(theta)*Math.cos(phi+rot),z=Math.sin(theta)*Math.sin(phi+rot),y=Math.cos(theta);const perspective=1+z*.25;projected.push({x:cx+(x+pointer.x*z*.2)*scale*perspective,y:cy+(y*.72+z*.26+pointer.y*z*.2)*scale*perspective,z});}projected.sort((a,b)=>a.z-b.z).forEach((p,i)=>{artCtx.fillStyle=accent;artCtx.globalAlpha=.3+(p.z+1)*.35;artCtx.beginPath();artCtx.arc(p.x,p.y,1.5+(p.z+1)*1.3,0,Math.PI*2);artCtx.fill();const next=projected[(i+13)%projected.length];if(Math.hypot(p.x-next.x,p.y-next.y)<scale*.65){artCtx.strokeStyle=accent;artCtx.globalAlpha=.1;artCtx.beginPath();artCtx.moveTo(p.x,p.y);artCtx.lineTo(next.x,next.y);artCtx.stroke();}});artCtx.globalAlpha=1;artCtx.fillStyle='#9aaac0';artCtx.font='11px Consolas';artCtx.fillText('GENERATIVE ORBIT / '+count+' PARTICLES',20,artH-20);}
art.onpointermove=e=>{const r=art.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width-.5,y:(e.clientY-r.top)/r.height-.5};};
$('density').oninput=()=>{$('densityValue').textContent=$('density').value;drawArt();};$('speed').oninput=()=>{$('speedValue').textContent=(Number($('speed').value)/10).toFixed(1);};
document.querySelectorAll('[data-color]').forEach(el=>el.onclick=()=>{accent=el.dataset.color;document.documentElement.style.setProperty('--accent',accent);document.querySelectorAll('[data-color]').forEach(n=>n.setAttribute('aria-pressed',String(n===el)));drawArt();});
$('exportArt').onclick=()=>art.toBlob(blob=>{if(blob)download(URL.createObjectURL(blob),'guanwu-orbit.png');});
$('motionToggle').textContent=motionPaused?'播放动效':'暂停动效';$('motionToggle').onclick=()=>{motionPaused=!motionPaused;$('motionToggle').textContent=motionPaused?'播放动效':'暂停动效';};
let last=0;function frame(t){if(!document.hidden&&t-last>32){last=t;if(!motionPaused)tick+=Number($('speed').value)/10;if(currentView==='desk')drawNetwork(motionPaused?0:t);if(currentView==='lab')drawArt();}requestAnimationFrame(frame);}requestAnimationFrame(frame);
try{const savedView=localStorage.getItem('guanwu-view-v2');if(['desk','articles','lab'].includes(savedView))go(savedView);}catch{}
