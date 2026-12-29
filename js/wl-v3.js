(()=>{const $=s=>document.querySelector(s);const API='https://kinetic-api.houseartbase.workers.dev';
const T={en:{eye:'KINETIC AIRDROP WHITELIST',h1a:'Bounce in',h1b:'early.',sub:'Submit your EVM wallet and X account for Kinetic airdrop WL review. One entry per wallet, one entry per X account.',entries:'entries received',open:'WL open',s1t:'Comment on X',s1p:'Reply under a Kinetic post from your own X account.',s2t:'Submit here',s2p:'EVM wallet, X handle, and your comment link.',s3t:'Manual verification',s3p:'We verify every comment manually, one by one. No auto-approval.',warn:'Kinetic never asks for a seed phrase, private key, or payment. WL entry is free. Airdrop amount and timing stay unpublished until announced on official Kinetic channels.',formT:'Airdrop WL entry',formS:'Anti-bot protected · manual review',live:'OPEN',walletL:'EVM wallet address',walletH:'Use a wallet you control. Ink-compatible EVM address.',xL:'X account',xH:'Handle only, without @. Must match your comment account.',commentL:'X comment link',commentH:'Paste link to your comment so manual verification stays fast.',agree:'I understand every comment is verified manually, duplicate or bot entries are removed, and WL entry does not guarantee an allocation amount.',submit:'Submit WL entry',spotL:'YOUR WL SPOT',pending:'Pending manual verification',pendingP:'We verify every comment manually. Keep your comment public and follow official Kinetic channels for updates.',copySpot:'Copy spot',shareX:'Share on X',checkT:'Check entry status',check:'Check',revEye:'MANUAL VERIFICATION',revT:'Every comment, checked by a human.',revP:'We verify every comment manually before WL approval. Entries with copied comments, fresh bot accounts, duplicate wallets, or mismatched X handles are removed. Anti-bot limits also cap entries per device and network.',
badWallet:'Enter a valid EVM wallet address (0x + 40 hex).',badX:'Enter a valid X handle.',badComment:'Comment link must look like https://x.com/you/status/123…',agreeFirst:'Please confirm manual verification first.',sending:'Submitting…',already:'Wallet already entered. Spot kept.',done:'Entry received. Pending manual verification.',xUsed:'That X account already entered with another wallet.',bot:'Anti-bot limit reached on this device or network.',tooFast:'Please take a few seconds, review, then submit again.',net:'Network hiccup. Please try again.',notFound:'No WL entry found for that wallet or handle.',found:'Spot #',status:'status',copied:'Spot copied.'},
zh:{eye:'KINETIC 空投白名单',h1a:'提前',h1b:'入场。',sub:'提交你的 EVM 钱包和 X 账号，参与 Kinetic 空投白名单审核。一个钱包一次，一个 X 账号一次。',entries:'已收到报名',open:'白名单开放中',s1t:'在 X 评论',s1p:'用你自己的 X 账号回复 Kinetic 帖子。',s2t:'在此提交',s2p:'EVM 钱包、X 用户名和评论链接。',s3t:'人工核验',s3p:'我们会逐条人工核验每一条评论，不自动通过。',warn:'Kinetic 绝不索要助记词、私钥或付款。白名单报名免费。空投数量和时间以官方渠道公告为准。',formT:'空投白名单报名',formS:'防机器人保护 · 人工审核',live:'开放',walletL:'EVM 钱包地址',walletH:'使用你自己控制的钱包，兼容 Ink 的 EVM 地址。',xL:'X 账号',xH:'只填用户名，不带 @，须与评论账号一致。',commentL:'X 评论链接',commentH:'粘贴评论链接，人工核验更快。',agree:'我理解每条评论都会人工核验，重复或机器人报名会被移除，白名单报名不保证分配数量。',submit:'提交白名单报名',spotL:'你的白名单序号',pending:'等待人工核验',pendingP:'我们会逐条人工核验每条评论。请保持评论公开，并关注 Kinetic 官方渠道。',copySpot:'复制序号',shareX:'分享到 X',checkT:'查询报名状态',check:'查询',revEye:'人工核验',revT:'每条评论，真人核查。',revP:'白名单通过前，我们会逐条人工核验每条评论。复制评论、新机器人账号、重复钱包或 X 用户名不一致的报名会被移除。防机器人限制也会限制每台设备和每个网络的报名数。',
badWallet:'请输入有效的 EVM 钱包地址（0x + 40 位十六进制）。',badX:'请输入有效的 X 用户名。',badComment:'评论链接应类似 https://x.com/you/status/123…',agreeFirst:'请先确认人工核验说明。',sending:'提交中…',already:'该钱包已报名，序号保留。',done:'报名已收到，等待人工核验。',xUsed:'该 X 账号已用其他钱包报名。',bot:'此设备或网络已达到防机器人限制。',tooFast:'请稍等几秒，检查后再提交。',net:'网络异常，请重试。',notFound:'未找到该钱包或用户名的白名单报名。',found:'序号 #',status:'状态',copied:'序号已复制。'}};
let lang=localStorage.getItem('kinetic-lang')||((navigator.language||'').startsWith('zh')?'zh':'en');
const t=k=>T[lang][k]||T.en[k]||k;
function setLang(l){lang=l;localStorage.setItem('kinetic-lang',l);document.documentElement.lang=l==='zh'?'zh-CN':'en';
document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t(e.dataset.t)});
$('#langEn').classList.toggle('on',l==='en');$('#langZh').classList.toggle('on',l==='zh');}
$('#langEn').onclick=()=>setLang('en');$('#langZh').onclick=()=>setLang('zh');setLang(lang);
let deviceId=localStorage.getItem('kinetic-device');
if(!deviceId){deviceId='d'+Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('kinetic-device',deviceId);}
const fp=[navigator.userAgent,navigator.language,screen.width+'x'+screen.height,Intl.DateTimeFormat().resolvedOptions().timeZone].join('|');
const started=Date.now();
async function post(path,body){const c=new AbortController();const to=setTimeout(()=>c.abort(),12000);
try{const r=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:c.signal});
return{status:r.status,j:await r.json().catch(()=>({ok:false}))};}finally{clearTimeout(to);}}
fetch(API+'/wl/stats').then(r=>r.json()).then(j=>{if(j.ok)$('#wlCount').textContent=j.entries;}).catch(()=>{$('#wlCount').textContent='—';});
const saved=JSON.parse(localStorage.getItem('kinetic-wl')||'null');
function showResult(spot){$('#wlResult').hidden=false;$('#wlSpot').textContent='#'+spot;
$('#wlShareX').href='https://x.com/intent/tweet?text='+encodeURIComponent('I joined Kinetic Wallet airdrop WL, spot #'+spot+'. Every comment verified manually. https://kineticwallet.fun/wl');}
if(saved&&saved.spot)showResult(saved.spot);
$('#wlCopy').onclick=async()=>{const s=$('#wlSpot').textContent;try{await navigator.clipboard.writeText('Kinetic airdrop WL spot '+s+' · https://kineticwallet.fun/wl');}catch(e){}
const m=$('#wlMsg');m.textContent=t('copied');m.className='wlmsg ok';};
$('#wlForm').addEventListener('submit',async e=>{e.preventDefault();
const wallet=$('#wlWallet').value.trim().toLowerCase();
const x=$('#wlX').value.trim().replace(/^@/,'').toLowerCase();
const comment=$('#wlComment').value.trim();
const msg=$('#wlMsg');const btn=$('#wlSubmit');
const fail=k=>{msg.textContent=t(k);msg.className='wlmsg err';};
if(!/^0x[0-9a-f]{40}$/.test(wallet))return fail('badWallet');
if(!/^[a-z0-9_]{1,15}$/.test(x))return fail('badX');
if(comment&&!/^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+/.test(comment))return fail('badComment');
if(!$('#wlAgree').checked)return fail('agreeFirst');
btn.disabled=true;msg.textContent=t('sending');msg.className='wlmsg';
try{const{status,j}=await post('/wl/submit',{wallet,xHandle:x,commentUrl:comment,website:$('#wlWebsite').value,elapsedMs:Date.now()-started,deviceId,fingerprint:fp});
if(j.ok){localStorage.setItem('kinetic-wl',JSON.stringify({spot:j.spot,wallet,xHandle:x}));
showResult(j.spot);if(j.entries)$('#wlCount').textContent=j.entries;
msg.textContent=t(j.already?'already':'done');msg.className='wlmsg ok';
$('#wlResult').scrollIntoView({behavior:'smooth',block:'center'});}
else if(j.error==='x_already_used')fail('xUsed');
else if(j.error==='anti_bot_limit'||j.error==='rate_limited'||status===429)fail('bot');
else if(j.error==='too_fast')fail('tooFast');
else if(j.error==='bad_wallet')fail('badWallet');
else if(j.error==='bad_x')fail('badX');
else if(j.error==='bad_comment_url')fail('badComment');
else fail('net');}
catch(err){fail('net');}
btn.disabled=false;});
$('#wlStatusForm').addEventListener('submit',async e=>{e.preventDefault();
const v=$('#wlStatusInput').value.trim();const msg=$('#wlStatusMsg');
const body=/^0x[0-9a-fA-F]{40}$/.test(v)?{wallet:v.toLowerCase()}:{xHandle:v.replace(/^@/,'').toLowerCase()};
msg.textContent=t('sending');msg.className='wlmsg';
try{const{j}=await post('/wl/status',{...body,deviceId,fingerprint:fp});
if(j.ok&&j.found){msg.textContent=t('found')+j.spot+' · @'+j.xHandle+' · '+j.wallet+' · '+t('status')+': '+j.status;msg.className='wlmsg ok';}
else{msg.textContent=t('notFound');msg.className='wlmsg err';}}
catch(err){msg.textContent=t('net');msg.className='wlmsg err';}});
})();
