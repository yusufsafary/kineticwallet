const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const RPC='https://rpc-gel.inkonchain.com';
const GT='https://api.geckoterminal.com/api/v2/networks/ink';
const CACHE_KEY='kinetic_trending_v1', CACHE_MS=3*60*60*1000;
const EXCLUDE=new Set(['SYNTH','TOOT','AGENT','NOIR','CITY','CINE','GRAPH','AGX20','SNOW']);
let pools=[], ethUsd=0, currentAddr='';
const tg=window.Telegram&&window.Telegram.WebApp;
if(tg){try{tg.ready();tg.expand();const u=tg.initDataUnsafe&&tg.initDataUnsafe.user;if(u){$('#hello').textContent='Hi, '+(u.first_name||'Kinetic');$('#tgNote').textContent='Running inside Telegram as a Mini App. Wallet view stays read-only.';}}catch(e){}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3200);if(tg&&tg.HapticFeedback)try{tg.HapticFeedback.notificationOccurred('success')}catch(e){}}
function fmtUsd(n){if(!isFinite(n))return '·';if(n>=1e6)return '$'+(n/1e6).toFixed(2)+'M';if(n>=1e3)return '$'+(n/1e3).toFixed(1)+'k';if(n>=1)return '$'+n.toFixed(2);return '$'+n.toPrecision(3)}
function short(a){return a.slice(0,6)+'…'+a.slice(-4)}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function rpc(method,params){const r=await fetch(RPC,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});const j=await r.json();if(j.error)throw new Error(j.error.message);return j.result}
async function showBalance(addr){
  currentAddr=addr;$('#addrLabel').textContent=short(addr)+' · Ink';
  const wei=BigInt(await rpc('eth_getBalance',[addr,'latest']));
  const eth=Number(wei)/1e18;
  $('#balance').textContent=eth.toFixed(eth<0.01?6:4)+' ETH';
  $('#balanceUsd').textContent=ethUsd?('≈ '+fmtUsd(eth*ethUsd)+' · read-only view'):'Read-only view · Ink mainnet';
  localStorage.setItem('kinetic_addr',addr);
}
async function connect(){
  if(window.ethereum){
    try{const acc=await window.ethereum.request({method:'eth_requestAccounts'});if(acc&&acc[0]){await showBalance(acc[0]);toast('Wallet connected, read-only')} }
    catch(e){toast('Connection declined')}
  }else{
    $('#addrForm').hidden=false;$('#addrInput').focus();
    toast('No injected wallet here. Paste an address for a read-only view.');
  }
}
$('#connectBtn').onclick=connect;$('#connectTop').onclick=connect;
$('#pasteBtn').onclick=()=>{$('#addrForm').hidden=!$('#addrForm').hidden;$('#addrInput').focus()};
$('#addrForm').onsubmit=async e=>{e.preventDefault();const a=$('#addrInput').value.trim();if(!/^0x[0-9a-fA-F]{40}$/.test(a))return toast('Paste a valid 0x address');try{await showBalance(a);toast('Wallet loaded')}catch(err){toast('Ink RPC unavailable, try again')}};

function scorePool(p){
  const a=p.attributes||{}, reserve=+a.reserve_in_usd||0, vol=+(a.volume_usd&&a.volume_usd.h24)||0;
  const tx=(a.transactions&&a.transactions.h24)||{}, traders=tx.unique_traders||0, buys=tx.buys||0, sells=tx.sells||0;
  const ageDays=a.pool_created_at?Math.max(0,(Date.now()-new Date(a.pool_created_at))/864e5):0;
  let s=0;
  s+=Math.min(34,Math.log10(reserve+1)*6);
  s+=Math.min(24,Math.log10(vol+1)*4.4);
  s+=Math.min(20,Math.log10(traders+1)*8);
  s+=buys+sells?Math.round(12*buys/(buys+sells)):0;
  s+=Math.min(10,ageDays/9);
  s=Math.max(2,Math.min(99,Math.round(s)));
  const status=s>=70?'Watch':s>=45?'Risky':'Avoid';
  return {s,status,reserve,vol,traders,buys,sells,ageDays};
}
function tokenOf(p){
  const inc=p._included||{};const id=p.relationships&&p.relationships.base_token&&p.relationships.base_token.data&&p.relationships.base_token.data.id;
  const t=inc[id]||{};const at=t.attributes||{};
  const name=(p.attributes&&p.attributes.name||'').split(' / ')[0];
  return {addr:(at.address||id||'').replace('ink_',''),symbol:at.symbol||name||'?',name:at.name||name||'Ink token',image:at.image_url||''};
}
function renderTokens(){
  const box=$('#tokenList');
  const list=pools.map(p=>({p,t:tokenOf(p),v:scorePool(p)})).filter(x=>!EXCLUDE.has((x.t.symbol||'').toUpperCase())).slice(0,8);
  if(!list.length){box.innerHTML='<p class="micro">Feed resting. Refresh in a few minutes.</p>';return}
  box.innerHTML=list.map((x,i)=>{
    const a=x.p.attributes, chg=+(a.price_change_percentage&&a.price_change_percentage.h24)||0;
    const cls=x.v.status==='Watch'?'g':x.v.status==='Risky'?'a':'r';
    return `<button class="row" data-i="${i}"><span class="tok">${x.t.image?`<img src="${esc(x.t.image)}" alt="">`:esc(x.t.symbol.slice(0,1))}</span><span><b>${esc(x.t.name)}</b><span>${fmtUsd(+a.base_token_price_usd)} · vol ${fmtUsd(x.v.vol)}</span></span><span class="amt"><span class="chip ${cls}">${x.v.s} ${x.v.status}</span><br><span class="${chg>=0?'up':'dn'}">${chg>=0?'+':''}${chg.toFixed(1)}%</span></span></button>`;
  }).join('');
  box.querySelectorAll('.row').forEach((el,i)=>el.onclick=()=>{switchTab('verdict');renderVerdict(list[i].p,list[i].t)});
}
async function loadFeed(force){
  try{
    const cached=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');
    if(!force&&cached&&Date.now()-cached.at<CACHE_MS){pools=cached.pools;ethUsd=cached.ethUsd||0;$('#feedState').textContent='snapshot '+new Date(cached.at).toUTCString().slice(17,25)+' UTC';renderTokens();checkAlerts();return}
    const r=await fetch(GT+'/trending_pools?page=1&include=base_token',{headers:{accept:'application/json'}});
    if(!r.ok)throw new Error('feed '+r.status);
    const j=await r.json();const inc={};(j.included||[]).forEach(x=>inc[x.id]=x);
    pools=(j.data||[]).map(p=>({...p,_included:inc}));
    const q=pools[0]&&pools[0].attributes;ethUsd=q?+q.quote_token_price_usd||0:0;
    localStorage.setItem(CACHE_KEY,JSON.stringify({at:Date.now(),pools,ethUsd}));
    $('#feedState').textContent='live snapshot · cache 3h';
    renderTokens();checkAlerts();
    if(currentAddr)showBalance(currentAddr).catch(()=>{});
  }catch(e){
    $('#feedState').textContent='feed resting';
    if(!pools.length)$('#tokenList').innerHTML='<p class="micro">Market feed resting right now. Verdict by contract still works.</p>';
  }
}
function cloneCount(symbol){
  const s=(symbol||'').toUpperCase();return pools.filter(p=>tokenOf(p).symbol.toUpperCase()===s).length;
}
function renderVerdict(p,t){
  const v=scorePool(p),a=p.attributes,clones=cloneCount(t.symbol);
  const color=v.status==='Watch'?'var(--grn)':v.status==='Risky'?'var(--amb)':'var(--red)';
  $('#verdictBox').innerHTML=`
    <div class="vtop"><div class="score" style="background:conic-gradient(${color} 0 ${v.s}%,rgba(255,255,255,.12) ${v.s}% 100%)"><i></i><b>${v.s}</b></div>
    <div><b style="font-size:19px">Agent Verdict · ${v.status}</b><p>${esc(t.name)} (${esc(t.symbol)}) · ${fmtUsd(+a.base_token_price_usd)}</p></div></div>
    <div class="checks">
      <div>Exit Reality<span>depth ${fmtUsd(v.reserve)}</span></div>
      <div>24h volume<span>${fmtUsd(v.vol)}</span></div>
      <div>Unique traders 24h<span>${v.traders}</span></div>
      <div>Buy pressure<span>${v.buys} buys / ${v.sells} sells</span></div>
      <div>Pool age<span>${v.ageDays<1?'under 1 day':Math.floor(v.ageDays)+' days'}</span></div>
      <div>Clone Shield<span>${clones>1?clones+' same-ticker pools in snapshot':'no twin in snapshot'}</span></div>
    </div>
    <p>Score is a risk snapshot, not financial advice. Verify contract ${esc(short(t.addr))} on Ink explorer before any trade.</p>
    <div class="rowbtns" style="justify-content:flex-start">
      <button class="btn small" id="watchBtn">Watch with alert</button>
      <a class="btn ghost small" style="text-decoration:none" target="_blank" rel="noopener" href="https://explorer.inkonchain.com/address/${esc(t.addr)}">Explorer</a>
    </div>`;
  $('#caInput').value=t.addr;
  const wb=$('#watchBtn');if(wb)wb.onclick=()=>{switchTab('alerts');$('#alertCa').value=t.addr;$('#alertPrice').value=(+a.base_token_price_usd||0).toPrecision(4);toast('Set a target price, then add alert')};
}
$('#verdictForm').onsubmit=async e=>{
  e.preventDefault();const ca=$('#caInput').value.trim().toLowerCase();
  if(!/^0x[0-9a-f]{40}$/.test(ca))return toast('Paste a valid Ink contract');
  $('#verdictBox').innerHTML='<b>Checking contract…</b><p>Reading live Ink pool data.</p>';
  try{
    const [pr,tr]=await Promise.all([
      fetch(`${GT}/tokens/${ca}/pools?page=1`,{headers:{accept:'application/json'}}),
      fetch(`${GT}/tokens/${ca}`,{headers:{accept:'application/json'}})
    ]);
    const pj=await pr.json(),tj=await tr.json();
    const pool=(pj.data||[]).sort((x,y)=>(+y.attributes.reserve_in_usd||0)-(+x.attributes.reserve_in_usd||0))[0];
    if(!pool)throw new Error('no pool');
    const at=(tj.data&&tj.data.attributes)||{};
    renderVerdict(pool,{addr:ca,symbol:at.symbol||'?',name:at.name||'Ink token',image:at.image_url||''});
  }catch(err){$('#verdictBox').innerHTML='<b>No live pool found</b><p>Contract may be new, unlisted, or feed may be resting. Do not trade blind.</p>'}
};
function switchTab(name){
  $$('.tabs button,.dock button').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));
  ['discover','verdict','alerts'].forEach(n=>$('#tab-'+n).hidden=n!==name);
}
$$('.tabs button,.dock button').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
$('#alertBell').onclick=()=>switchTab('alerts');

/* alerts, device-local */
const AKEY='kinetic_alerts_v1';
const getAlerts=()=>JSON.parse(localStorage.getItem(AKEY)||'[]');
const setAlerts=a=>{localStorage.setItem(AKEY,JSON.stringify(a));renderAlerts()};
function renderAlerts(){
  const a=getAlerts();const bc=$('#bellCount');bc.hidden=!a.length;bc.textContent=a.length;
  $('#alertList').innerHTML=a.length?a.map((x,i)=>`<div class="row" style="cursor:default"><span class="tok">◎</span><span><b>${esc(short(x.ca))}</b><span>${x.dir} ${fmtUsd(x.price)}${x.hit?' · triggered':''}</span></span><span class="amt"><button class="del" data-i="${i}">Delete</button></span></div>`).join(''):'<p class="micro">No alerts yet. Tap a trending token, choose Watch, set a target.</p>';
  $$('#alertList .del').forEach(b=>b.onclick=()=>{const a=getAlerts();a.splice(+b.dataset.i,1);setAlerts(a)});
}
$('#alertForm').onsubmit=e=>{
  e.preventDefault();const ca=$('#alertCa').value.trim().toLowerCase(),price=parseFloat($('#alertPrice').value);
  if(!/^0x[0-9a-f]{40}$/.test(ca)||!(price>0))return toast('Add a contract and target price');
  const a=getAlerts();a.push({ca,dir:$('#alertDir').value,price,hit:false});setAlerts(a);toast('Alert saved on this device');
};
$('#notifyBtn').onclick=async()=>{
  if(!('Notification' in window))return toast('Notifications unavailable in this browser');
  const p=await Notification.requestPermission();toast(p==='granted'?'Notifications on':'Notifications not enabled');
};
async function checkAlerts(){
  const a=getAlerts();if(!a.length)return;let changed=false;
  for(const x of a){
    if(x.hit)continue;
    try{
      const r=await fetch(`${GT}/tokens/${x.ca}`,{headers:{accept:'application/json'}});const j=await r.json();
      const price=+(j.data&&j.data.attributes&&j.data.attributes.price_usd)||0;
      if(price&&(x.dir==='above'?price>=x.price:price<=x.price)){
        x.hit=true;changed=true;toast('Alert triggered: '+short(x.ca)+' at '+fmtUsd(price));
        if('Notification' in window&&Notification.permission==='granted')new Notification('Kinetic Wallet alert',{body:short(x.ca)+' now '+fmtUsd(price),icon:'/img/logo.png'});
      }
    }catch(e){}
  }
  if(changed)setAlerts(a);
}
renderAlerts();
const saved=localStorage.getItem('kinetic_addr');
loadFeed(false).then(()=>{if(saved&&/^0x[0-9a-fA-F]{40}$/.test(saved))showBalance(saved).catch(()=>{})});
