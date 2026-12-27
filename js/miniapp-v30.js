/* Kinetic Wallet build v29 29-20261227-1130 */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const RPC='https://rpc-gel.inkonchain.com';
const GT='https://api.geckoterminal.com/api/v2/networks/ink';
const API='https://kinetic-api.houseartbase.workers.dev';
const CACHE_KEY='kinetic_feed_v4', CACHE_MS=15*60*1000;
const EXCLUDE=new Set(['SYNTH','TOOT','AGENT','NOIR','CITY','CINE','GRAPH','AGX20','SNOW','KIN']);
let sortMode='volume', feedLabel=null;
const getWatch=()=>{try{return JSON.parse(localStorage.getItem('kinetic_watch_v1')||'[]')}catch(e){return[]}};
const setWatch=w=>localStorage.setItem('kinetic_watch_v1',JSON.stringify(w));
let pools=[], feedItems=[], ethUsd=0, currentAddr='', lastEth=0, bounce={points:0,streak:0,claimedToday:false}, lang=['en','zh'].includes(new URLSearchParams(location.search).get('lang'))?new URLSearchParams(location.search).get('lang'):(['en','zh'].includes(localStorage.getItem('kinetic_lang'))?localStorage.getItem('kinetic_lang'):((navigator.language||'').startsWith('zh')?'zh':'en'));
const I18N={
en:{brandSub:'wallet for Ink',navDocs:'Docs',navAbout:'About',connect:'Connect wallet',eyebrow:'TELEGRAM MINI APP · INK NATIVE · EN / 中文',h1a:'Money that',h1b:'checks itself.',sub:'A living Ink wallet inside Telegram. View any wallet, read a verdict before any swap, spot clones, see real exit depth, and farm Auto Bounce points toward a $KIN allocation. No seed phrase. No custody. Keys stay yours.',f1t:'Agent Verdict',f1p:'Score, status, plain reasons from live pool depth, volume, traders, age.',f2t:'Clone Shield',f2p:'Duplicate tickers flagged from live Ink market data before you tap buy.',f3t:'Exit Reality',f3p:'Cash depth and sell pressure first. Headline cap comes last.',f4t:'Smart alerts',f4p:'Watch a token, set a price move, get pinged inside this app.',soonSub:'Telegram Mini App first',tgTitle:'Open Kinetic in Telegram',tgSub:'Mini App link, ready to paste into Telegram or share.',tgOpen:'Open wallet',tgCopy:'Copy Mini App link',tgCopied:'Mini App link copied',tgNote:'Open this page inside Telegram and Kinetic expands as a Mini App. Web version works too.',tgInside:'Running inside Telegram as a Mini App. Wallet view stays read-only.',noWallet:'No wallet · Ink',balLabel:'Wallet balance',readOnlyChip:'READ-ONLY',footKeys:'Keys stay yours. No custody, no seed phrase.',footRead:'Read-only · Non-custodial · EN / 中文',balHint:'Connect or paste an Ink address',send:'Send',receive:'Receive',swap:'Swap',check:'Check',paste:'Paste address',view:'View',readOnly:'Read-only. Kinetic never asks for a seed phrase and never signs for you.',tabDiscover:'Discover',tabVerdict:'Verdict',tabAlerts:'Alerts',trending:'Trending on Ink',feedNote:'Live Ink market snapshot from Kinetic feed, cached on device for 15 minutes. Example tokens are public Ink market tokens.',verdictEmpty:'Paste a contract, or tap a trending token. Score uses pool depth, 24h volume, unique traders, buy pressure, and pool age.',priceAlerts:'Price alerts',enableNotif:'Enable notifications',risesAbove:'rises above',fallsBelow:'falls below',addAlert:'Add alert',alertNote:'Alerts live on this device and check on open and refresh. Alert push is not promised here.',home:'Home',footTag:'Telegram Mini App wallet view for Ink. Read-only, non-custodial.',footProject:'Project',noToken:'$KIN official contract: 0x92844dc569a7d26832c8882cf704E83Ef6C8B968',connected:'Wallet connected, read-only',declined:'Connection declined',noInjected:'No injected wallet here. Paste an address for a read-only view.',validAddr:'Paste a valid 0x address',loaded:'Wallet loaded',rpcDown:'Ink RPC unavailable, try again',feedResting:'feed resting',feedRestingMsg:'Market feed resting right now. Verdict by contract still works.',snapshot:'snapshot',liveSnap:'live · Kinetic feed',vol:'vol',checking:'Checking contract…',reading:'Reading live Ink pool data.',noPool:'No live pool found',noPoolMsg:'Contract may be new, unlisted, or feed may be resting. Do not trade blind.',validContract:'Paste a valid Ink contract',depth:'depth',volume24:'24h volume',traders24:'Unique traders 24h',buyPressure:'Buy pressure',buys:'buys',sells:'sells',poolAge:'Pool age',underDay:'under 1 day',days:'days',clonePools:'same-ticker pools in snapshot',noTwin:'no twin in snapshot',riskNote:'Score is a risk snapshot, not financial advice. Verify contract',riskNote2:'on Ink explorer before any trade.',watchAlert:'Watch with alert',setTarget:'Set a target price, then add alert',noAlerts:'No alerts yet. Tap a trending token, choose Watch, set a target.',del:'Delete',triggered:'triggered',alertSaved:'Alert saved on this device',addContractPrice:'Add a contract and target price',notifOn:'Notifications on',notifOff:'Notifications not enabled',notifNA:'Notifications unavailable in this browser',alertHit:'Alert triggered',now:'now',hi:'Hi',readOnlyView:'read-only view',inkMainnet:'Read-only view · Ink mainnet',receiveT:'Receive on Ink',receiveP:'Share this Ink address. Only send Ink network assets (chain 57073).',copy:'Copy address',copied:'Address copied',connectFirst:'Connect or paste a wallet first',sendT:'Send ETH on Ink',sendP:'Kinetic prepares a request. Your own wallet reviews and signs. Kinetic never holds keys.',toAddr:'Recipient 0x…',amountEth:'Amount ETH',sendBtn:'Review in my wallet',needInjected:'Sending needs an injected wallet in this browser.',swapT:'Swap with a verdict first',swapP:'Paste a token contract. Kinetic scores risk first, then opens trading on Hookit.',checkSwap:'Check, then trade',openHookit:'Open on Hookit',txSent:'Transaction sent from your wallet',f5t:'Auto Bounce points',f5p:'Connect once. Wallet activity, balance, verdicts, and alerts farm points automatically toward a $KIN allocation.',tabBounce:'Bounce',bounceEyebrow:'AUTO BOUNCE · POINTS FARMING',pointsUnit:'points',streakUnit:'day streak',bounceReady:'Ready today',bounceDone:'Claimed today',claimToday:'Claim today',claimedBtn:'Claimed · back tomorrow',bounceHint:'Points farm from wallet activity, balance, verdicts, and alerts.',earnDaily:'Daily Auto Bounce',earnDailyPts:'100+ pts',earnActivity:'Ink activity + balance',earnActivityPts:'up to 100 pts',earnVerdict:'Verdict checks',earnVerdictPts:'10 pts · max 3/day',earnAlert:'Price alerts',earnAlertPts:'15 pts · max 3/day',antiBot:'Anti-bot backend: IP, device, wallet, and Telegram rate limits. One claim per wallet, device, and Telegram account each day.',allocationNote:'Allocation rule: your points share of a published points pool at snapshot. Pool size stays unpublished, so no allocation amount is promised here.',level:'Level',nextLevel:'to next level',bounceEarned:'Auto Bounce +',bounceAlready:'Already claimed today',bounceRate:'Slow down. Anti-bot limit reached, try again soon.',bounceDown:'Points backend resting. Try again soon.',bounceNeedWallet:'Connect or paste an Ink wallet to farm points.',bounceReduced:'Web rate applied. Open inside Telegram for verified full rate.'},
zh:{brandSub:'Ink 动能钱包',navDocs:'文档',navAbout:'关于',connect:'连接钱包',eyebrow:'TELEGRAM 小程序 · INK 原生 · 中文 / EN',h1a:'会自检的',h1b:'链上资金。',sub:'Telegram 里的活态 Ink 钱包。查看任意钱包、兑换前先看研判、识别克隆币、看清真实退出深度，并挖自动弹跳积分面向 $KIN 分配。不要助记词，不托管，私钥永远归你。',f1t:'智能研判',f1p:'评分、状态与通俗理由，来自实时池深度、成交量、交易者与池龄。',f2t:'克隆防护',f2p:'点买入之前，先用 Ink 实时市场数据标记同名克隆币。',f3t:'退出真相',f3p:'先看现金深度与卖压，市值标题最后再看。',f4t:'智能提醒',f4p:'关注代币、设定价格异动，在应用内收到提醒。',soonSub:'先上 Telegram 小程序',tgTitle:'在 Telegram 打开 Kinetic',tgSub:'小程序链接，可粘贴到 Telegram 或分享。',tgOpen:'打开钱包',tgCopy:'复制小程序链接',tgCopied:'小程序链接已复制',tgNote:'在 Telegram 内打开本页，Kinetic 会展开为小程序。网页版同样可用。',tgInside:'正在 Telegram 小程序内运行。钱包视图保持只读。',noWallet:'未连接 · Ink',balLabel:'钱包余额',readOnlyChip:'只读',footKeys:'私钥永远归你。不托管，不要助记词。',footRead:'只读 · 非托管 · 中文 / EN',balHint:'连接钱包或粘贴 Ink 地址',send:'发送',receive:'接收',swap:'兑换',check:'检查',paste:'粘贴地址',view:'查看',readOnly:'只读。Kinetic 永不索要助记词，也永不替你签名。',tabDiscover:'发现',tabVerdict:'研判',tabAlerts:'提醒',trending:'Ink 热门',feedNote:'Kinetic 行情提供的 Ink 实时市场快照，在设备上缓存 15 分钟。示例均为 Ink 公开市场代币。',verdictEmpty:'粘贴合约，或点一个热门代币。评分依据池深度、24 小时成交量、独立交易者、买压与池龄。',priceAlerts:'价格提醒',enableNotif:'开启通知',risesAbove:'涨破',fallsBelow:'跌破',addAlert:'添加提醒',alertNote:'提醒保存在本设备，打开与刷新时检查。这里不承诺提醒推送。',home:'主页',footTag:'Ink 的 Telegram 小程序钱包视图。只读，非托管。',footProject:'项目',noToken:'$KIN 官方合约：0x92844dc569a7d26832c8882cf704E83Ef6C8B968',connected:'钱包已连接，只读',declined:'连接已拒绝',noInjected:'此处没有注入式钱包。粘贴地址即可只读查看。',validAddr:'请粘贴有效的 0x 地址',loaded:'钱包已加载',rpcDown:'Ink RPC 暂不可用，请重试',feedResting:'行情休息中',feedRestingMsg:'市场行情暂时休息。按合约研判仍可使用。',snapshot:'快照',liveSnap:'实时快照 · 实时 · Kinetic 行情',vol:'量',checking:'正在检查合约…',reading:'正在读取 Ink 实时池数据。',noPool:'未找到实时池',noPoolMsg:'合约可能太新、未收录，或行情休息中。不要盲目交易。',validContract:'请粘贴有效的 Ink 合约',depth:'深度',volume24:'24 小时成交量',traders24:'24 小时独立交易者',buyPressure:'买压',buys:'买',sells:'卖',poolAge:'池龄',underDay:'不足 1 天',days:'天',clonePools:'个同名池在快照中',noTwin:'快照中无同名币',riskNote:'评分只是风险快照，不是投资建议。交易前请在 Ink 浏览器核对合约',riskNote2:'。',watchAlert:'关注并设提醒',setTarget:'设定目标价，再添加提醒',noAlerts:'还没有提醒。点一个热门代币，选择关注，设定目标。',del:'删除',triggered:'已触发',alertSaved:'提醒已保存在本设备',addContractPrice:'请填写合约与目标价',notifOn:'通知已开启',notifOff:'通知未开启',notifNA:'此浏览器不支持通知',alertHit:'提醒已触发',now:'现价',hi:'你好',readOnlyView:'只读视图',inkMainnet:'只读视图 · Ink 主网',receiveT:'在 Ink 上接收',receiveP:'分享此 Ink 地址。只接收 Ink 网络资产（链 57073）。',copy:'复制地址',copied:'地址已复制',connectFirst:'请先连接或粘贴钱包',sendT:'在 Ink 上发送 ETH',sendP:'Kinetic 只准备请求，由你自己的钱包审核并签名。Kinetic 永不持有私钥。',toAddr:'收款地址 0x…',amountEth:'ETH 数量',sendBtn:'在我的钱包中审核',needInjected:'发送需要此浏览器中有注入式钱包。',swapT:'先研判，再兑换',swapP:'粘贴代币合约。Kinetic 先评分风险，再打开 Hookit 交易。',checkSwap:'先检查，再交易',openHookit:'在 Hookit 打开',txSent:'交易已从你的钱包发出',f5t:'自动弹跳积分',f5p:'连接一次即可。钱包活跃度、余额、研判与提醒会自动挖积分，面向 $KIN 分配。',tabBounce:'弹跳',bounceEyebrow:'自动弹跳 · 积分挖矿',pointsUnit:'积分',streakUnit:'天连签',bounceReady:'今日可领',bounceDone:'今日已领',claimToday:'领取今日积分',claimedBtn:'已领取 · 明天再来',bounceHint:'积分来自钱包活跃度、余额、研判与提醒。',earnDaily:'每日自动弹跳',earnDailyPts:'100+ 分',earnActivity:'Ink 活跃度 + 余额',earnActivityPts:'最高 100 分',earnVerdict:'研判检查',earnVerdictPts:'10 分 · 每日最多 3 次',earnAlert:'价格提醒',earnAlertPts:'15 分 · 每日最多 3 次',antiBot:'防机器人后端：IP、设备、钱包与 Telegram 限流。每个钱包、设备与 Telegram 账号每天限领一次。',allocationNote:'分配规则：快照时按你的积分占已公布积分池的比例分配。积分池规模尚未公布，这里不承诺分配数量。',level:'等级',nextLevel:'升到下一级',bounceEarned:'自动弹跳 +',bounceAlready:'今日已领取',bounceRate:'慢一点。已触发防机器人限流，请稍后再试。',bounceDown:'积分后端休息中，请稍后再试。',bounceNeedWallet:'连接或粘贴 Ink 钱包即可挖积分。',bounceReduced:'已按网页费率计算。在 Telegram 内打开并验证后可享全额。'}};

Object.assign(I18N.en,{tabWallet:'Wallet',tabProfile:'Profile',qPoints:'Points',qWatching:'watching',qScore:'risk score',seeAll:'See all',bounceSub:'Farm points automatically from Ink wallet activity, balance, verdicts, and alerts.',discoverSub:'Live Ink launches with instant risk scores. Tap any token for a full verdict.',verdictSub:'Paste any Ink contract. Kinetic reads pool depth, volume, traders, buy pressure, clone risk, and exit reality. Limit 3 verdicts per day per IP.',alertsSub:'Watch Ink tokens and get pinged inside this app when price crosses your target.',yourAlerts:'Your alerts',profileSub:'Telegram identity, wallet, points, language, and links in one place.',profileWeb:'Web session · open inside Telegram for full Mini App identity',disconnect:'Disconnect view',disconnected:'Wallet view disconnected',openWeb:'Open web version',profileNote:'Kinetic is read-only and non-custodial. No seed phrase, no custody, keys stay yours. Official $KIN contract: 0x92844dc569a7d26832c8882cf704E83Ef6C8B968',refresh:'Refresh feed',refreshing:'Refreshing feed',searchToken:'Search name, ticker, contract',checkNow:'Check now',shareApp:'Share Mini App',copyLink:'Copy Mini App link',linkCopied:'Mini App link copied',refreshBal:'Refresh balance',resetIn:'Reset in',claiming:'Claiming…',loadingFeed:'Loading live Ink feed…',noMatch:'No token matches search',currentPrice:'now',wrongChain:'Switch wallet to Ink (57073) first',insufficient:'Amount above balance',pasteClip:'Paste from clipboard',feedLive:'live · Kinetic feed',verdictReasons:'Why this score'});
Object.assign(I18N.zh,{tabWallet:'钱包',tabProfile:'我的',qPoints:'积分',qWatching:'关注中',qScore:'风险评分',seeAll:'查看全部',bounceSub:'通过 Ink 钱包活跃度、余额、研判与提醒自动挖积分。',discoverSub:'Ink 实时新币与即时风险评分。点任意代币查看完整研判。',verdictSub:'粘贴任意 Ink 合约。Kinetic 读取池深度、成交量、交易者、买压、克隆风险与退出真相。每个 IP 每天限 3 次研判。',alertsSub:'关注 Ink 代币，价格触及目标时在应用内收到提醒。',yourAlerts:'我的提醒',profileSub:'Telegram 身份、钱包、积分、语言与链接集中一处。',profileWeb:'网页会话 · 在 Telegram 内打开可获得完整小程序身份',disconnect:'断开视图',disconnected:'钱包视图已断开',openWeb:'打开网页版',profileNote:'Kinetic 只读且非托管。不要助记词，不托管，私钥永远归你。$KIN 官方合约：0x92844dc569a7d26832c8882cf704E83Ef6C8B968',refresh:'刷新行情',refreshing:'正在刷新行情',searchToken:'搜索名称、代码或合约',checkNow:'立即检查',shareApp:'分享小程序',copyLink:'复制小程序链接',linkCopied:'小程序链接已复制',refreshBal:'刷新余额',resetIn:'重置倒计时',claiming:'领取中…',loadingFeed:'正在加载 Ink 实时行情…',noMatch:'没有匹配的代币',currentPrice:'现价',wrongChain:'请先将钱包切换到 Ink (57073)',insufficient:'金额超过余额',pasteClip:'从剪贴板粘贴',feedLive:'实时 · Kinetic 行情',verdictReasons:'评分理由'});
Object.assign(I18N.en,{stateWatch:'Watch',stateRisky:'Risky',stateAvoid:'Avoid',cloneOther:'other same-ticker pools'});
Object.assign(I18N.zh,{stateWatch:'观察',stateRisky:'有风险',stateAvoid:'避开',cloneOther:'个其他同名池'});
const t=k=>(I18N[lang]&&I18N[lang][k])||I18N.en[k]||k;
const tg=window.Telegram&&window.Telegram.WebApp;
const tgUser=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;
let view='wallet';
function haptic(kind){if(tg&&tg.HapticFeedback)try{kind==='ok'?tg.HapticFeedback.notificationOccurred('success'):tg.HapticFeedback.impactOccurred('light')}catch(e){}}
Object.assign(I18N.en,{kinLive:'$KIN live on Hookit · official contract',kinSub:'Verify this exact contract before any swap. Clone Shield flags same-ticker copies.',kinSubMini:'Official Kinetic contract on Ink',kinLiveMini:'LIVE',kinCopy:'Copy CA',kinHookit:'Open Hookit ↗',kinCopyProfile:'Copy $KIN contract',kinCopied:'$KIN contract copied'});Object.assign(I18N.zh,{kinLive:'$KIN 已上线 Hookit · 官方合约',kinSub:'兑换前请核对这个确切合约。克隆防护会标记同名复制币。',kinSubMini:'Ink 上的 Kinetic 官方合约',kinLiveMini:'已上线',kinCopy:'复制合约',kinHookit:'打开 Hookit ↗',kinCopyProfile:'复制 $KIN 合约',kinCopied:'$KIN 合约已复制'});
const KIN_CA='0x92844dc569a7d26832c8882cf704E83Ef6C8B968';document.querySelectorAll('#copyKin,#copyKinProfile').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(KIN_CA);toast(t('kinCopied'))}catch(e){toast(KIN_CA)}}));
function toast(m){const el=$('#toast');el.textContent=m;el.classList.add('show');clearTimeout(el._h);el._h=setTimeout(()=>el.classList.remove('show'),3200);haptic('ok')}
function fmtUsd(n){n=+n;if(!isFinite(n)||n<=0)return '$0';if(n>=1e6)return '$'+(n/1e6).toFixed(2)+'M';if(n>=1e5)return '$'+Math.round(n/1e3)+'k';if(n>=1e3)return '$'+(n/1e3).toFixed(1)+'k';if(n>=1)return '$'+n.toFixed(2);return '$'+n.toPrecision(3)}
function short(a){return a?a.slice(0,6)+'…'+a.slice(-4):''}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
/* v18 motion helpers */
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
function animateNumber(el,to,fmt,dur){
  if(!el)return;
  cancelAnimationFrame(el._raf);
  const from=el._shown||0;el._shown=to;
  if(REDUCED||from===to){el.textContent=fmt(to);return}
  const t0=performance.now(),d=dur||650;
  const tick=now=>{const p=Math.min(1,(now-t0)/d),e=1-Math.pow(1-p,3);
    el.textContent=fmt(from+(to-from)*e);
    if(p<1)el._raf=requestAnimationFrame(tick);else el.textContent=fmt(to)};
  el._raf=requestAnimationFrame(tick);
}
function animateScoreRing(box,score,color){
  const ring=box&&box.querySelector('.score');if(!ring)return;
  ring.style.setProperty('--scoreColor',color);
  ring.style.setProperty('--score',0);
  requestAnimationFrame(()=>requestAnimationFrame(()=>ring.style.setProperty('--score',score)));
  const num=ring.querySelector('b');
  if(num)animateNumber(num,score,v=>String(Math.round(v)),750);
}

function showView(name){
  if(name===view&&!$('#view-'+name).hidden){$('#main').scrollTo({top:0,behavior:REDUCED?'auto':'smooth'});return}
  view=name;
  ['wallet','bounce','discover','verdict','alerts','profile'].forEach(n=>$('#view-'+n).hidden=n!==name);
  $$('.dock button').forEach(b=>b.classList.toggle('on',b.dataset.view===name));
  $('#main').scrollTop=0;haptic();
  if(tg&&tg.BackButton){try{name==='wallet'?tg.BackButton.hide():tg.BackButton.show()}catch(e){}}
  if(name==='bounce')bounceSync(false);
  if(name==='profile')renderProfile();
  try{history.replaceState(null,'','#'+name)}catch(e){}
}
$$('.dock button').forEach(b=>b.onclick=()=>showView(b.dataset.view));
$$('[data-go]').forEach(el=>el.addEventListener('click',()=>showView(el.dataset.go)));
$('#alertBell').onclick=()=>showView('alerts');
function applyLang(){
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  $$('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n)});
  $('#langEn').classList.toggle('on',lang==='en');$('#langZh').classList.toggle('on',lang==='zh');
  localStorage.setItem('kinetic_lang',lang);
  if(currentAddr){$('#addrLabel').textContent=short(currentAddr)+' · Ink';$('#profileWallet').textContent=currentAddr;if(lastEth||$('#balance').textContent!=='0.0000 ETH')$('#balanceUsd').textContent=ethUsd?('≈ '+fmtUsd(lastEth*ethUsd)+' · '+t('readOnlyView')):t('inkMainnet')}else{$('#addrLabel').textContent=t('noWallet');$('#profileWallet').textContent=t('noWallet')}
  renderIdentity();
  if(feedItems.length)renderTokens();
  if(feedLabel&&$('#feedState'))$('#feedState').textContent=feedLabel.k==='snapshot'?t('snapshot')+' '+new Date(feedLabel.at).toUTCString().slice(17,25)+' UTC':t(feedLabel.k);
  renderAlerts();renderBounce();renderProfile();if(currentAddr&&feedItems.length){holdFor='';loadHoldings()}
  const ph={'#addrInput':'0x… Ink',' #caInput':'0x…','#caInput':t('validContract'),' #alertCa':'0x…','#alertCa':'0x…','#searchInput':t('searchToken')};
  if($('#searchInput'))$('#searchInput').placeholder=t('searchToken');
  if($('#caInput'))$('#caInput').placeholder='0x… Ink contract';
}
$('#langEn').onclick=()=>{lang='en';applyLang()};
$('#langZh').onclick=()=>{lang='zh';applyLang()};
function renderIdentity(){
  const name=tgUser?((tgUser.first_name||'')+(tgUser.last_name?' '+tgUser.last_name:'')).trim():'';
  $('#hello').textContent=name?(t('hi')+', '+tgUser.first_name):'Kinetic Wallet';
  $('#profileName').textContent=name||'Kinetic Wallet';
  $('#profileMeta').textContent=tgUser?('@'+(tgUser.username||'telegram')+' · Telegram Mini App'):t('profileWeb');
  const initial=(name||'K').slice(0,1).toUpperCase();
  [$('#avatarTop'),$('#avatarProfile')].forEach(el=>{
    if(tgUser&&tgUser.photo_url){el.innerHTML='<img src="'+esc(tgUser.photo_url)+'" alt="">'}
    else if(tgUser)el.textContent=initial;else el.innerHTML='<img src="/img/logo-v31.png" alt="">';
  });
}
if(tg){try{
  tg.ready();tg.expand();
  if(tg.setHeaderColor)tg.setHeaderColor('#14101f');
  if(tg.setBackgroundColor)tg.setBackgroundColor('#14101f');
  if(tg.enableClosingConfirmation)tg.enableClosingConfirmation();
  if(tg.BackButton)tg.BackButton.onClick(()=>showView('wallet'));
  if(tgUser&&tgUser.language_code&&tgUser.language_code.startsWith('zh')&&!localStorage.getItem('kinetic_lang'))lang='zh';
}catch(e){}}
function showEthPrice(){const c=$('#ethPrice');if(c&&ethUsd){c.hidden=false;c.textContent='ETH $'+Math.round(ethUsd).toLocaleString('en-US')}}
async function rpc(method,params){const r=await fetch(RPC,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});const j=await r.json();if(j.error)throw new Error(j.error.message);return j.result}
async function showBalance(addr){
  currentAddr=addr;$('#addrLabel').textContent=short(addr)+' · Ink';$('#profileWallet').textContent=addr;
  const wei=BigInt(await rpc('eth_getBalance',[addr,'latest']));
  const eth=Number(wei)/1e18;lastEth=eth;const dec=eth<0.01?6:4;
  animateNumber($('#balance'),eth,v=>v.toFixed(dec)+' ETH',750);
  $('#balanceUsd').textContent=ethUsd?('≈ '+fmtUsd(eth*ethUsd)+' · '+t('readOnlyView')):t('inkMainnet');
  localStorage.setItem('kinetic_addr',addr);
  bounceSync(false);
}

async function ensureInk(){
  if(!window.ethereum)return false;
  try{
    const cid=await window.ethereum.request({method:'eth_chainId'});
    if(cid==='0xdef1')return true; // 57073
    try{await window.ethereum.request({method:'wallet_switchEthereumChain',params:[{chainId:'0xdef1'}]});return true}
    catch(e){
      if(e&&e.code===4902){await window.ethereum.request({method:'wallet_addEthereumChain',params:[{chainId:'0xdef1',chainName:'Ink',nativeCurrency:{name:'Ether',symbol:'ETH',decimals:18},rpcUrls:[RPC],blockExplorerUrls:['https://explorer.inkonchain.com']}]});return true}
      toast(t('wrongChain'));return false;
    }
  }catch(e){return false}
}
function parseEthWei(v){
  const m=String(v).trim().match(/^(\d+)(?:\.(\d{1,18}))?$/);if(!m)return null;
  return BigInt(m[1])*10n**18n+BigInt((m[2]||'').padEnd(18,'0')||'0');
}

async function connect(){
  if(window.ethereum){
    try{const acc=await window.ethereum.request({method:'eth_requestAccounts'});const okChain=await ensureInk();if(acc&&acc[0]){await showBalance(acc[0]);toast(okChain?t('connected'):t('wrongChain'))}}
    catch(e){toast(t('declined'))}
  }else{showView('wallet');$('#addrForm').hidden=false;setTimeout(()=>$('#addrInput').focus(),60);toast(t('noInjected'))}
}
$('#connectBtn').onclick=connect;
$('#profileConnect').onclick=connect;
$('#pasteBtn').onclick=async()=>{$('#addrForm').hidden=false;try{const clip=await navigator.clipboard.readText();const m=(clip||'').match(/0x[0-9a-fA-F]{40}/);if(m){$('#addrInput').value=m[0];$('#addrForm').requestSubmit();return}}catch(e){}$('#addrInput').focus()};
$('#addrForm').onsubmit=async e=>{e.preventDefault();const a=$('#addrInput').value.trim();if(!/^0x[0-9a-fA-F]{40}$/.test(a))return toast(t('validAddr'));try{await showBalance(a);toast(t('loaded'))}catch(err){toast(t('rpcDown'))}};
$('#copyWallet').onclick=async()=>{if(!currentAddr)return toast(t('connectFirst'));try{await navigator.clipboard.writeText(currentAddr);toast(t('copied'))}catch(e){toast(currentAddr)}};
$('#clearWallet').onclick=()=>{currentAddr='';lastEth=0;holdFor='';localStorage.removeItem('kinetic_addr');$('#addrInput').value='';const hs=$('#holdSec');if(hs)hs.hidden=true;const hb=$('#holdings');if(hb)hb.innerHTML='';$('#balance').textContent='0.0000 ETH';$('#balanceUsd').textContent=t('balHint');$('#addrLabel').textContent=t('noWallet');$('#profileWallet').textContent=t('noWallet');bounce={points:0,streak:0,claimedToday:false};renderBounce();renderProfile();toast(t('disconnected'))};
function openSheet(html){const w=$('#sheetWrap');clearTimeout(w._h);$('#sheetBody').innerHTML=html;w.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>w.classList.add('open')))}
function closeSheet(){const w=$('#sheetWrap');if(w.hidden)return;w.classList.remove('open');clearTimeout(w._h);w._h=setTimeout(()=>{w.hidden=true},REDUCED?0:290)}
$('#sheetX').onclick=closeSheet;
$('#sheetWrap').addEventListener('click',e=>{if(e.target.id==='sheetWrap')closeSheet()});
$$('.actions button').forEach(b=>b.onclick=()=>{
  const act=b.dataset.act;haptic();
  if(act==='check'){showView('verdict');setTimeout(()=>$('#caInput').focus(),60);return}
  if(act==='receive'){
    if(!currentAddr)return toast(t('connectFirst'));
    openSheet(`<h3>${t('receiveT')}</h3><p>${t('receiveP')}</p><div class="addrbox">${esc(currentAddr)}</div><button class="btn" id="copyAddr" style="width:100%">${t('copy')}</button>`);
    $('#copyAddr').onclick=async()=>{try{await navigator.clipboard.writeText(currentAddr);toast(t('copied'))}catch(e){toast(currentAddr)}};
    return;
  }
  if(act==='send'){
    openSheet(`<h3>${t('sendT')}</h3><p>${t('sendP')}</p><form id="sendForm"><input id="sendTo" placeholder="${t('toAddr')}" autocomplete="off"><input id="sendAmt" inputmode="decimal" placeholder="${t('amountEth')}"><button class="btn" type="submit">${t('sendBtn')}</button></form>`);
    $('#sendForm').onsubmit=async e=>{
      e.preventDefault();
      if(!window.ethereum)return toast(t('needInjected'));
      const to=$('#sendTo').value.trim(),weiBig=parseEthWei($('#sendAmt').value);
      if(!/^0x[0-9a-fA-F]{40}$/.test(to)||!weiBig||weiBig<=0n)return toast(t('validAddr'));
      if(currentAddr&&Number(weiBig)/1e18>lastEth)return toast(t('insufficient'));
      try{
        if(!await ensureInk())return;
        const acc=await window.ethereum.request({method:'eth_requestAccounts'});
        const wei='0x'+weiBig.toString(16);
        await window.ethereum.request({method:'eth_sendTransaction',params:[{from:acc[0],to,value:wei}]});
        closeSheet();toast(t('txSent'));
      }catch(err){toast(t('declined'))}
    };
    return;
  }
  if(act==='swap'){
    openSheet(`<h3>${t('swapT')}</h3><p>${t('swapP')}</p><form id="swapForm"><input id="swapCa" placeholder="0x…" autocomplete="off"><button class="btn" type="submit">${t('checkSwap')}</button></form>`);
    $('#swapForm').onsubmit=e=>{e.preventDefault();const ca=$('#swapCa').value.trim().toLowerCase();if(!/^0x[0-9a-f]{40}$/.test(ca))return toast(t('validContract'));closeSheet();showView('verdict');$('#caInput').value=ca;$('#verdictForm').requestSubmit()};
  }
});
function scorePool(p){
  const a=p.attributes||{},reserve=+a.reserve_in_usd||0,vol=+(a.volume_usd&&a.volume_usd.h24)||0;
  const tx=(a.transactions&&a.transactions.h24)||{},traders=tx.unique_traders||0,buys=tx.buys||0,sells=tx.sells||0;
  const ageDays=a.pool_created_at?Math.max(0,(Date.now()-new Date(a.pool_created_at))/864e5):0;
  let s=0;
  s+=Math.min(34,Math.log10(reserve+1)*6);
  s+=Math.min(24,Math.log10(vol+1)*4.4);
  s+=Math.min(20,Math.log10(traders+1)*8);
  s+=buys+sells?Math.round(12*buys/(buys+sells)):0;
  s+=Math.min(10,ageDays/9);
  s=Math.max(2,Math.min(99,Math.round(s)));
  return {s,status:s>=70?'Watch':s>=45?'Risky':'Avoid',reserve,vol,traders,buys,sells,ageDays};
}
function tokenOf(p){
  const inc=p._included||{};const id=p.relationships&&p.relationships.base_token&&p.relationships.base_token.data&&p.relationships.base_token.data.id;
  const tk=inc[id]||{};const at=tk.attributes||{};
  const name=(p.attributes&&p.attributes.name||'').split(' / ')[0];
  return {addr:(at.address||id||'').replace('ink_',''),symbol:at.symbol||name||'?',name:at.name||name||'Ink token',image:at.image_url||''};
}
function imgUrl(u){return u&&u.startsWith('ipfs://')?'https://ipfs.io/ipfs/'+u.slice(7):(u||'')}
/* v30 feed hygiene: dedupe, sane numbers, neat rows */
function cleanFeed(items){
  const byCa=new Map();
  (Array.isArray(items)?items:[]).forEach(x=>{
    if(!x||!/^0x[0-9a-fA-F]{40}$/.test(x.contract||''))return;
    const it={contract:String(x.contract).toLowerCase(),
      symbol:String(x.symbol||'?').slice(0,24),name:String(x.name||x.symbol||'Ink token').slice(0,64),
      image:x.image||'',priceUsd:+x.priceUsd||0,volume24hUsd:+x.volume24hUsd||0,
      depthUsd:+x.depthUsd||0,trades24h:+x.trades24h||0,
      change24hPct:isFinite(+x.change24hPct)?+x.change24hPct:0,
      poolAgeDays:+x.poolAgeDays||0,
      score:Math.max(0,Math.min(99,Math.round(+x.score||0))),
      status:['Watch','Risky','Avoid'].includes(x.status)?x.status:((+x.score||0)>=70?'Watch':(+x.score||0)>=45?'Risky':'Avoid')};
    const old=byCa.get(it.contract);
    if(!old||it.volume24hUsd>old.volume24hUsd)byCa.set(it.contract,it);
  });
  return [...byCa.values()];
}
function dedupeRows(list,bySymbol){
  if(!bySymbol)return list;
  const seen=new Set(),out=[];
  list.forEach(x=>{const k=(x.symbol||'').toUpperCase()+'|'+(x.name||'').toLowerCase();
    if(seen.has(k))return;seen.add(k);out.push(x)});
  return out;
}
function fmtChange(v){v=+v;if(!isFinite(v))return '·';
  if(v>999)return '+999%+';if(v<-99.9)return '-99.9%';
  return (v>=0?'+':'')+v.toFixed(1)+'%'}
function rowTitle(x){return (x.name||'').toUpperCase()===(x.symbol||'').toUpperCase()?x.symbol:x.name}
function rowSub(x){
  const sym=(x.name||'').toUpperCase()===(x.symbol||'').toUpperCase()?'':'$'+x.symbol+' · ';
  return sym+fmtUsd(x.priceUsd)+' · '+t('vol')+' '+fmtUsd(x.volume24hUsd);
}
async function fetchJsonT(url,ms){
  const c=new AbortController();const id=setTimeout(()=>c.abort(),ms||8000);
  try{const r=await fetch(url,{headers:{accept:'application/json'},signal:c.signal});
    if(!r.ok)throw new Error('http '+r.status);return await r.json();
  }finally{clearTimeout(id)}
}

function tokenRow(x){
  const cls=x.status==='Watch'?'g':x.status==='Risky'?'a':'r';
  return `<button class="row"><span class="tok">${esc((x.symbol||'?').slice(0,1))}${x.image?`<img src="${esc(imgUrl(x.image))}" alt="" loading="lazy" onerror="this.remove()">`:''}</span><span class="mid"><b>${esc(rowTitle(x))}</b><span>${esc(rowSub(x))}</span></span><span class="amt"><span class="chip ${cls}">${x.score} ${t('state'+x.status)}</span><span class="${x.change24hPct>=0?'up':'dn'}">${fmtChange(x.change24hPct)}</span></span></button>`;
}
function renderTokens(){
  const q=($('#searchInput')?$('#searchInput').value:'').trim().toLowerCase();
  const list=feedItems.filter(x=>!EXCLUDE.has((x.symbol||'').toUpperCase()))
    .filter(x=>!q||x.name.toLowerCase().includes(q)||x.symbol.toLowerCase().includes(q)||x.contract.includes(q)).slice(0,20);
  const bind=(box,items)=>{
    if(!items.length){box.innerHTML='<p class="micro">'+(q?t('noMatch'):t('feedRestingMsg'))+'</p>';return}
    box.innerHTML=items.map((x,i)=>tokenRow(x).replace('class="row"','class="row" style="--i:'+i+'"')).join('');
    box.querySelectorAll('.row').forEach((el,i)=>el.onclick=()=>{showView('verdict');$('#caInput').value=items[i].contract;$('#verdictForm').requestSubmit()});
  };
  bind($('#tokenList'),list);
  bind($('#tokenPreview'),dedupeRows(feedItems.filter(x=>!EXCLUDE.has((x.symbol||'').toUpperCase())),true).slice(0,3));
}
async function loadFeed(force){
  const skel='<div class="row skel" aria-hidden="true"><span class="tok"></span><span class="mid"><b>'+t('loadingFeed')+'</b><span>· · ·</span></span></div>';
  if(!feedItems.length){$('#tokenList').innerHTML=skel;$('#tokenPreview').innerHTML=skel}
  try{
    const cached=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');
    if(!force&&cached&&cached.items&&Date.now()-cached.at<CACHE_MS){
      feedItems=cleanFeed(cached.items);ethUsd=cached.ethUsd||0;showEthPrice();
      feedLabel={k:'snapshot',at:cached.at};$('#feedState').textContent=t('snapshot')+' '+new Date(cached.at).toUTCString().slice(17,25)+' UTC';
      renderTokens();checkAlerts();if(currentAddr)showBalance(currentAddr).catch(()=>{});return;
    }
    let items=null;
    try{
      const j=await fetchJsonT(API+'/feed',8000);
      if(j.ok&&j.pools&&j.pools.length){items=j.pools;ethUsd=j.ethUsd||ethUsd}
    }catch(e){}
    if(!items){
      const j=await fetchJsonT(GT+'/trending_pools?page=1&include=base_token',8000);const inc={};(j.included||[]).forEach(x=>inc[x.id]=x);
      pools=(j.data||[]).map(p=>({...p,_included:inc}));
      items=pools.map(p=>{const tk=tokenOf(p),v=scorePool(p),a=p.attributes;
        return {contract:tk.addr.toLowerCase(),symbol:tk.symbol,name:tk.name,image:tk.image,
          priceUsd:+a.base_token_price_usd||0,volume24hUsd:v.vol,depthUsd:v.reserve,trades24h:v.traders,
          change24hPct:+(a.price_change_percentage&&a.price_change_percentage.h24)||0,
          poolAgeDays:v.ageDays,score:v.s,status:v.status}});
      const q=pools[0]&&pools[0].attributes;ethUsd=q?+q.quote_token_price_usd||ethUsd:ethUsd;
    }
    feedItems=cleanFeed(items);showEthPrice();
    localStorage.setItem(CACHE_KEY,JSON.stringify({at:Date.now(),items:feedItems,ethUsd}));
    feedLabel={k:'feedLive'};$('#feedState').textContent=t('feedLive');
    renderTokens();checkAlerts();
    if(currentAddr)showBalance(currentAddr).catch(()=>{});
  }catch(e){
    try{const stale=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');
      if(stale&&stale.items&&stale.items.length){feedItems=cleanFeed(stale.items);ethUsd=stale.ethUsd||ethUsd;showEthPrice();
        feedLabel={k:'snapshot',at:stale.at};$('#feedState').textContent=t('snapshot')+' '+new Date(stale.at).toUTCString().slice(17,25)+' UTC';
        renderTokens();checkAlerts();return}
    }catch(e2){}
    feedLabel={k:'feedResting'};$('#feedState').textContent=t('feedResting');
    if(!feedItems.length){$('#tokenList').innerHTML='<p class="micro">'+t('feedRestingMsg')+'</p>';$('#tokenPreview').innerHTML='<p class="micro">'+t('feedRestingMsg')+'</p>'}
  }
}
$('#refreshFeed').onclick=async e=>{const b=e.currentTarget;b.disabled=true;toast(t('refreshing'));try{await loadFeed(true)}finally{b.disabled=false}};
function cloneCount(symbol){const s=(symbol||'').toUpperCase();return pools.filter(p=>tokenOf(p).symbol.toUpperCase()===s).length}
function renderVerdict(p,tk){
  const v=scorePool(p),a=p.attributes,clones=cloneCount(tk.symbol);
  const color=v.status==='Watch'?'#2ee6a8':v.status==='Risky'?'#ffb84d':'#ff8296';
  $('#verdictBox').innerHTML=`
    <div class="vtop"><div class="score" style="background:conic-gradient(${color} 0 ${v.s}%,rgba(255,255,255,.12) ${v.s}% 100%)"><i></i><b>${v.s}</b></div>
    <div><b style="font-size:19px">${t('f1t')} · ${t('state'+v.status)}</b><p>${esc(tk.name)} (${esc(tk.symbol)}) · ${fmtUsd(+a.base_token_price_usd)}</p></div></div>
    <div class="checks">
      <div>${t('f3t')}<span>${t('depth')} ${fmtUsd(v.reserve)}</span></div>
      <div>${t('volume24')}<span>${fmtUsd(v.vol)}</span></div>
      <div>${t('traders24')}<span>${v.traders}</span></div>
      <div>${t('buyPressure')}<span>${v.buys} ${t('buys')} / ${v.sells} ${t('sells')}</span></div>
      <div>${t('poolAge')}<span>${v.ageDays<1?t('underDay'):Math.floor(v.ageDays)+' '+t('days')}</span></div>
      <div>${t('f2t')}<span>${clones>1?clones+' '+t('clonePools'):t('noTwin')}</span></div>
    </div>
    <p>${t('riskNote')} ${esc(short(tk.addr))} ${t('riskNote2')}</p>
    <div class="rowbtns" style="grid-template-columns:1fr 1fr 1fr">
      <button class="btn small" id="watchBtn">${t('watchAlert')}</button>
      <a class="btn ghost small" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://www.hookit.fun/token/${esc(tk.addr)}">Hookit</a>
      <a class="btn ghost small" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://explorer.inkonchain.com/address/${esc(tk.addr)}">Explorer</a>
    </div>`;
  $('#caInput').value=tk.addr;
  animateScoreRing($('#verdictBox'),v.s,color);bounceAction('verdict',tk.addr);
  const wb=$('#watchBtn');if(wb)wb.onclick=()=>{showView('alerts');$('#alertCa').value=tk.addr;$('#alertPrice').value=(+a.base_token_price_usd||0).toPrecision(4);toast(t('setTarget'))};
}

function translateReason(r){
  if(lang!=='zh')return r;
  let m;
  if(m=r.match(/Exit depth (.*) is tradeable\./))return '退出深度 '+m[1]+'，可交易。';
  if(m=r.match(/(\d+) trades in 24h\./))return '24 小时交易 '+m[1]+' 笔。';
  if(m=r.match(/24h volume (.*), 24h change (.*)\./))return '24 小时成交量 '+m[1]+'，24 小时涨跌 '+m[2]+'。';
  if(m=r.match(/Clone Shield: (\d+) other pool\(s\) share ticker \$(.*)\. Verify contract\./))return '克隆防护：另有 '+m[1]+' 个池共用代码 $'+m[2]+'。请核对合约。';
  return r;
}
function renderAgentVerdict(j){
  const v=j.verdict||{},color=v.status==='Watch'?'#2ee6a8':v.status==='Risky'?'#ffb84d':'#ff8296';
  const m=j.market||{},cl=j.clone||{},ex=j.exitReality||{};
  $('#verdictBox').innerHTML=`
    <div class="vtop"><div class="score" style="background:conic-gradient(${color} 0 ${v.score||0}%,rgba(255,255,255,.12) ${v.score||0}% 100%)"><i></i><b>${v.score||0}</b></div>
    <div><b style="font-size:19px">${t('f1t')} · ${t('state'+(v.status||'Avoid'))}</b><p>${esc(j.name||'Ink token')} (${esc(j.symbol||'?')}) · ${fmtUsd(j.priceUsd||0)}</p></div></div>
    <div class="checks">
      <div>${t('f3t')}<span>${t('depth')} ${fmtUsd(ex.depthUsd||0)}</span></div>
      <div>${t('volume24')}<span>${fmtUsd(ex.volume24hUsd||0)}</span></div>
      <div>${t('traders24')}<span>${m.uniqueTraders24h??m.trades24h??'·'}</span></div>
      <div>${t('poolAge')}<span>${(m.poolAgeDays??0)<1?t('underDay'):Math.floor(m.poolAgeDays)+' '+t('days')}</span></div>
      <div>${t('f2t')}<span>${cl.sameTickerPools>0?cl.sameTickerPools+' '+t('cloneOther'):t('noTwin')}</span></div>
    </div>
    <p><b style="color:#fff">${t('verdictReasons')}</b><br>${(j.reasons||[]).map(r=>esc(translateReason(r))).join('<br>')}</p>
    <p>${t('riskNote')} ${esc(short(j.contract))} ${t('riskNote2')}</p>
    <div class="rowbtns" style="grid-template-columns:1fr 1fr 1fr">
      <button class="btn small" id="watchBtn">${t('watchAlert')}</button>
      <a class="btn ghost small" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://www.hookit.fun/token/${esc(j.contract)}">Hookit</a>
      <a class="btn ghost small" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://explorer.inkonchain.com/address/${esc(j.contract)}">Explorer</a>
    </div>`;
  animateScoreRing($('#verdictBox'),v.score||0,color);bounceAction('verdict',j.contract);
  const wb=$('#watchBtn');if(wb)wb.onclick=()=>{showView('alerts');$('#alertCa').value=j.contract;$('#alertPrice').value=(j.priceUsd||0).toPrecision(4);toast(t('setTarget'))};
}

let verdictBusy=false;
$('#verdictForm').onsubmit=async e=>{
  e.preventDefault();if(verdictBusy)return;const ca=$('#caInput').value.trim().toLowerCase();
  if(!/^0x[0-9a-f]{40}$/.test(ca))return toast(t('validContract'));
  verdictBusy=true;const vbtn=$('#verdictForm button[type=submit]');if(vbtn)vbtn.disabled=true;$('#verdictBox').innerHTML='<b>'+t('checking')+'</b><p>'+t('reading')+'</p>';
  try{
    const ar=await fetch(API+'/agent/verdict',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({contract:ca})});
    if(ar.ok){const aj=await ar.json();if(aj&&aj.ok&&aj.symbol){renderAgentVerdict(aj);saveRecent(ca);verdictBusy=false;if(vbtn)vbtn.disabled=false;return}}
  }catch(e){}
  try{
    const [pr,tr]=await Promise.all([fetch(`${GT}/tokens/${ca}/pools?page=1`,{headers:{accept:'application/json'}}),fetch(`${GT}/tokens/${ca}`,{headers:{accept:'application/json'}})]);
    const pj=await pr.json(),tj=await tr.json();
    const pool=(pj.data||[]).sort((x,y)=>(+y.attributes.reserve_in_usd||0)-(+x.attributes.reserve_in_usd||0))[0];
    if(!pool)throw new Error('no pool');
    const at=(tj.data&&tj.data.attributes)||{};
    renderVerdict(pool,{addr:ca,symbol:at.symbol||'?',name:at.name||'Ink token',image:at.image_url||''});saveRecent(ca);
  }catch(err){$('#verdictBox').innerHTML='<b>'+t('noPool')+'</b><p>'+t('noPoolMsg')+'</p>'}finally{verdictBusy=false;const vb=$('#verdictForm button[type=submit]');if(vb)vb.disabled=false}
};
const AKEY='kinetic_alerts_v1';
const getAlerts=()=>{try{const a=JSON.parse(localStorage.getItem(AKEY)||'[]');return Array.isArray(a)?a.filter(x=>x&&/^0x[0-9a-f]{40}$/.test(x.ca)&&+x.price>0):[]}catch(e){return[]}};
const setAlerts=a=>{localStorage.setItem(AKEY,JSON.stringify(a));renderAlerts()};
function renderAlerts(){
  const a=getAlerts();const bc=$('#bellCount');bc.hidden=!a.length;bc.textContent=a.length;
  $('#qAlerts').textContent=a.length;$('#pAlerts').textContent=a.length;
  $('#alertList').innerHTML=a.length?a.map((x,i)=>`<div class="row" style="cursor:default"><span class="tok">◎</span><span class="mid"><b>${esc(short(x.ca))}</b><span>${x.dir==='above'?t('risesAbove'):t('fallsBelow')} ${fmtUsd(x.price)}${x.lastPrice?' · '+t('currentPrice')+' '+fmtUsd(x.lastPrice):''}${x.hit?' · '+t('triggered'):''}</span></span><span class="amt"><button class="del" data-i="${i}">${t('del')}</button></span></div>`).join(''):'<p class="micro">'+t('noAlerts')+'</p>';
  $$('#alertList .del').forEach(b=>b.onclick=()=>{const a=getAlerts();a.splice(+b.dataset.i,1);setAlerts(a)});
}
$('#alertForm').onsubmit=e=>{
  e.preventDefault();const ca=$('#alertCa').value.trim().toLowerCase(),price=parseFloat($('#alertPrice').value);
  if(!/^0x[0-9a-f]{40}$/.test(ca)||!(price>0))return toast(t('addContractPrice'));
  const a=getAlerts();const dir=$('#alertDir').value;if(a.some(x=>x.ca===ca&&x.dir===dir&&Math.abs(x.price-price)<1e-12))return toast(t('alertSaved'));a.push({ca,dir,price,hit:false});setAlerts(a);$('#alertPrice').value='';toast(t('alertSaved'));bounceAction('alert',ca);checkAlerts();
};
$('#notifyBtn').onclick=async()=>{
  if(!('Notification' in window))return toast(t('notifNA'));
  const p=await Notification.requestPermission();toast(p==='granted'?t('notifOn'):t('notifOff'));
};
async function checkAlerts(){
  const a=getAlerts();if(!a.length)return;let changed=false;
  for(const x of a){
    if(x.hit)continue;
    try{
      let price=0;
      try{const r=await fetch(`${GT}/tokens/${x.ca}`,{headers:{accept:'application/json'}});const j=await r.json();
      price=+(j.data&&j.data.attributes&&j.data.attributes.price_usd)||0}catch(e){}
      if(!price){/* price from feed only: verdict quota is 3/day per IP */}
      if(price&&price!==x.lastPrice){x.lastPrice=price;changed=true}
      if(price&&(x.dir==='above'?price>=x.price:price<=x.price)){
        x.hit=true;changed=true;toast(t('alertHit')+': '+short(x.ca)+' '+t('now')+' '+fmtUsd(price));
        if('Notification' in window&&Notification.permission==='granted')new Notification('Kinetic Wallet',{body:short(x.ca)+' '+fmtUsd(price),icon:'/img/logo-v23.png'});
      }
    }catch(e){}
  }
  if(changed)setAlerts(a);
}
function deviceId(){
  let id=localStorage.getItem('kinetic_device');
  if(!id){id=(crypto.randomUUID?crypto.randomUUID():'d'+Date.now()+Math.random().toString(36).slice(2));localStorage.setItem('kinetic_device',id)}
  return id;
}
function fingerprint(){return [navigator.userAgent,navigator.language,screen.width+'x'+screen.height,Intl.DateTimeFormat().resolvedOptions().timeZone||'',navigator.hardwareConcurrency||''].join('|')}
function bouncePayload(extra){
  return Object.assign({deviceId:deviceId(),fingerprint:fingerprint(),wallet:currentAddr||'',
    telegramInitData:(tg&&tg.initData)||'',telegramUserId:tgUser?String(tgUser.id):''},extra||{});
}
async function bounceApi(path,extra){
  const r=await fetch(API+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(bouncePayload(extra))});
  const j=await r.json().catch(()=>({ok:false}));
  return {status:r.status,j};
}
function bounceLevel(points){return Math.floor(Math.sqrt(Math.max(0,points)/250))+1}
function resetCountdown(){const now=new Date(),next=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1);let d=Math.max(0,next-now);const h=Math.floor(d/36e5),m=Math.floor(d%36e5/6e4);return h+'h '+String(m).padStart(2,'0')+'m UTC'}
function renderBounce(){
  const pts=bounce.points||0,lv=bounceLevel(pts);
  animateNumber($('#bouncePoints'),pts,v=>Math.round(v).toLocaleString(lang==='zh'?'zh-CN':'en-US'),700);
  $('#bounceStreak').textContent=bounce.streak||0;
  $('#bounceLevel').textContent=t('level')+' · '+lv;
  $('#bounceState').textContent=bounce.claimedToday?t('bounceDone'):t('bounceReady');
  const cur=Math.pow(lv-1,2)*250,next=Math.pow(lv,2)*250;
  $('#bounceBarFill').style.width=Math.min(100,Math.max(0,(pts-cur)/(next-cur)*100))+'%';
  $('#bounceNext').textContent=Math.max(0,next-pts).toLocaleString()+' '+t('pointsUnit')+' '+t('nextLevel');
  const btn=$('#bounceClaim');
  btn.disabled=!!bounce.claimedToday;
  btn.querySelector('span').textContent=bounce.claimedToday?t('claimedBtn'):t('claimToday');
  $('#bounceHint').textContent=(currentAddr?t('bounceHint'):t('bounceNeedWallet'))+' '+t('resetIn')+' '+resetCountdown()+'.';
  $('#qPoints').textContent=pts.toLocaleString();
  $('#qStreak').textContent='🔥 '+(bounce.streak||0);
  renderProfile();
}
function renderProfile(){
  const pts=bounce.points||0;
  $('#pPoints').textContent=pts.toLocaleString();
  $('#pLevel').textContent=t('level')+' · '+bounceLevel(pts);
  $('#pStreak').textContent=bounce.streak||0;
  $('#pAlerts').textContent=getAlerts().length;
  if(currentAddr)$('#profileWallet').textContent=currentAddr;
  renderIdentity();
}
async function bounceSync(announce){
  try{
    const {status,j}=await bounceApi('/bounce/state');
    if(j&&j.ok){bounce=j;renderBounce()}
    else if(announce)toast(status===429?t('bounceRate'):t('bounceDown'));
  }catch(e){if(announce)toast(t('bounceDown'))}
}
async function bounceClaim(){
  if(!currentAddr){toast(t('bounceNeedWallet'));showView('wallet');$('#addrForm').hidden=false;setTimeout(()=>$('#addrInput').focus(),60);return}
  const btn=$('#bounceClaim');btn.disabled=true;btn.querySelector('span').textContent=t('claiming');haptic();
  try{
    const {status,j}=await bounceApi('/bounce/claim');
    if(j&&j.ok){
      bounce=j;renderBounce();
      if(j.earned>0){toast(t('bounceEarned')+j.earned+' '+t('pointsUnit'));if(j.breakdown&&j.breakdown.reduced)setTimeout(()=>toast(t('bounceReduced')),3400)}
      else toast(t('bounceAlready'));
    }else if(status===429){toast(t('bounceRate'));renderBounce()}
    else if(status===409){toast(t('bounceAlready'));bounceSync(false)}
    else{toast(t('bounceDown'));renderBounce()}
  }catch(e){toast(t('bounceDown'));renderBounce()}
}
async function bounceAction(action,contract){
  if(!currentAddr)return;
  try{
    const {j}=await bounceApi('/bounce/action',{action,contract});
    if(j&&j.ok){bounce=j;renderBounce();if(j.earned>0)toast(t('bounceEarned')+j.earned+' '+t('pointsUnit'))}
  }catch(e){}
}
$('#bounceClaim').onclick=bounceClaim;
$('#bounceCoin').onclick=()=>{haptic();bounceClaim()};
if($('#searchInput'))$('#searchInput').addEventListener('input',()=>renderTokens());
if($('#checkAlertsBtn'))$('#checkAlertsBtn').onclick=async()=>{toast(t('refreshing'));await checkAlerts();renderAlerts()};
if($('#refreshBal'))$('#refreshBal').onclick=()=>{if(currentAddr)showBalance(currentAddr).then(()=>toast(t('loaded'))).catch(()=>toast(t('rpcDown')));else toast(t('connectFirst'))};
if($('#shareApp'))$('#shareApp').onclick=async()=>{
  const url='https://t.me/KineticWalletHQ_bot';
  if(tg&&tg.openTelegramLink){tg.openTelegramLink('https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent('Kinetic Wallet · Ink Mini App'))}
  else if(navigator.share){try{await navigator.share({title:'Kinetic Wallet',url})}catch(e){}}
  else{try{await navigator.clipboard.writeText(url);toast(t('linkCopied'))}catch(e){toast(url)}}
};
if($('#copyLink'))$('#copyLink').onclick=async()=>{try{await navigator.clipboard.writeText('https://t.me/KineticWalletHQ_bot');toast(t('linkCopied'))}catch(e){toast('https://t.me/KineticWalletHQ_bot')}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){bounceSync(false);checkAlerts()}});
setInterval(()=>{if(view==='bounce')renderBounce()},60000);

applyLang();
const saved=localStorage.getItem('kinetic_addr');
loadFeed(false).then(()=>{if(saved&&/^0x[0-9a-fA-F]{40}$/.test(saved))showBalance(saved).catch(()=>{})});
bounceSync(false);
const startView=(location.hash||'').slice(1);
if(['wallet','bounce','discover','verdict','alerts','profile'].includes(startView))showView(startView);

/* ===== v19 useful functions: sort, watchlist, recent, copy summary ===== */
Object.assign(I18N.en,{sortVolume:'Volume',sortScore:'Safest',sortGainers:'Gainers',sortWatch:'★ Watch',recentChecks:'Recent checks',copySummary:'Copy verdict summary',summaryCopied:'Verdict summary copied',watchAdded:'Added to watchlist',watchRemoved:'Removed from watchlist',noWatch:'No watchlist tokens yet. Tap ★ on any token.',liveNow:'Live on Ink now',yourTokens:'Your Ink tokens',holdNone:'No trending Ink tokens in this wallet yet',holdChecking:'checking…',holdNote:'top feed tokens'});
Object.assign(I18N.zh,{sortVolume:'成交量',sortScore:'最安全',sortGainers:'涨幅榜',sortWatch:'★ 关注',recentChecks:'最近检查',copySummary:'复制研判摘要',summaryCopied:'研判摘要已复制',watchAdded:'已加入关注列表',watchRemoved:'已移出关注列表',noWatch:'关注列表为空。点任意代币的 ★。',liveNow:'Ink 实时热门',yourTokens:'你的 Ink 代币',holdNone:'此钱包暂无热门 Ink 代币',holdChecking:'检查中…',holdNote:'热门代币'});
/* sortMode/getWatch/setWatch declared at top (v22 TDZ fix) */
function sortedFeed(){
  let list=feedItems.filter(x=>!EXCLUDE.has((x.symbol||'').toUpperCase()));
  if(sortMode==='watch'){const w=new Set(getWatch());list=list.filter(x=>w.has(x.contract))}
  const key=sortMode==='score'?'score':sortMode==='gainers'?'change24hPct':'volume24hUsd';
  return dedupeRows(list.slice().sort((a,b)=>(+b[key]||0)-(+a[key]||0)),sortMode!=='watch');
}
function starBtn(x){const on=getWatch().includes(x.contract);return `<button type="button" class="star${on?' on':''}" data-star="${esc(x.contract)}" aria-label="Watchlist">${on?'★':'☆'}</button>`}
function bindStars(box){box.querySelectorAll('[data-star]').forEach(b=>b.onclick=e=>{e.stopPropagation();const ca=b.dataset.star;let w=getWatch();if(w.includes(ca)){w=w.filter(x=>x!==ca);toast(t('watchRemoved'))}else{w.push(ca);toast(t('watchAdded'))}setWatch(w);renderTokens()})}
$$('.sortchips button').forEach(b=>b.onclick=()=>{sortMode=b.dataset.sort;$$('.sortchips button').forEach(x=>x.classList.toggle('on',x===b));b.scrollIntoView({behavior:REDUCED?'auto':'smooth',inline:'center',block:'nearest'});renderTokens()});
function getRecent(){try{return JSON.parse(localStorage.getItem('kinetic_recent_v1')||'[]')}catch(e){return[]}}
function saveRecent(ca){if(!/^0x[0-9a-f]{40}$/.test(ca))return;let r=getRecent().filter(x=>x!==ca);r.unshift(ca);localStorage.setItem('kinetic_recent_v1',JSON.stringify(r.slice(0,5)));renderRecent()}
function renderRecent(){
  const box=$('#recentBox'),items=$('#recentItems');if(!box||!items)return;
  const r=getRecent();box.hidden=!r.length;
  items.innerHTML=r.map(ca=>{const f=feedItems.find(x=>x.contract===ca);return `<button type="button" data-ca="${ca}">${f?esc(f.symbol):esc(short(ca))}</button>`}).join('');
  items.querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#caInput').value=b.dataset.ca;$('#verdictForm').requestSubmit()});
}
const vf19=$('#verdictForm');
/* recent saved only after successful verdict (v23) */
(function(){
  const box=$('#verdictBox');if(!box||!window.MutationObserver)return;
  new MutationObserver(()=>{
    if(box.querySelector('.score')&&!box.querySelector('.copysum')){
      const b=document.createElement('button');b.type='button';b.className='copysum';b.textContent=t('copySummary');
      b.onclick=async()=>{const ca=($('#caInput').value||'').trim();const clone=box.cloneNode(true);clone.querySelectorAll('.copysum,.rowbtns').forEach(x=>x.remove());const txt=clone.innerText.replace(/\n{3,}/g,'\n\n').trim()+'\nCA: '+ca+'\nkineticwallet.fun';
        try{await navigator.clipboard.writeText(txt);toast(t('summaryCopied'))}catch(e){toast(txt.slice(0,120))}};
      box.appendChild(b);
    }
  }).observe(box,{childList:true});
})();

function tokenRow(x){
  const cls=x.status==='Watch'?'g':x.status==='Risky'?'a':'r';
  return `<div class="row" role="button" tabindex="0"><span class="tok">${esc((x.symbol||'?').slice(0,1))}${x.image?`<img src="${esc(imgUrl(x.image))}" alt="" loading="lazy" onerror="this.remove()">`:''}</span><span class="mid"><b>${esc(rowTitle(x))}</b><span>${esc(rowSub(x))}</span></span><span class="amt"><span class="chip ${cls}">${x.score} ${t('state'+x.status)}</span><span class="${x.change24hPct>=0?'up':'dn'}">${fmtChange(x.change24hPct)}</span></span>${starBtn(x)}</div>`;
}
function renderTokens(){
  const q=($('#searchInput')?$('#searchInput').value:'').trim().toLowerCase();
  const list=sortedFeed().filter(x=>!q||x.name.toLowerCase().includes(q)||x.symbol.toLowerCase().includes(q)||x.contract.includes(q)).slice(0,20);
  const bind=(box,items)=>{
    if(!items.length){box.innerHTML='<p class="micro">'+(q?t('noMatch'):sortMode==='watch'?t('noWatch'):t('feedRestingMsg'))+'</p>';return}
    box.innerHTML=items.map((x,i)=>tokenRow(x).replace('class="row"','class="row" style="--i:'+i+'"')).join('');
    box.querySelectorAll('.row').forEach((el,i)=>{const go=()=>{showView('verdict');$('#caInput').value=items[i].contract;$('#verdictForm').requestSubmit()};el.onclick=go;el.onkeydown=e=>{if(e.key==='Enter')go()}});
    bindStars(box);
  };
  bind($('#tokenList'),list);
  bind($('#tokenPreview'),dedupeRows(sortedFeed(),true).slice(0,3));
  renderRecent();
}
/* holdings: real balanceOf for top feed tokens, one batched RPC */
let holdFor='';
async function loadHoldings(){
  const sec=$('#holdSec'),box=$('#holdings'),state=$('#holdState');
  if(!sec||!box||!currentAddr||!feedItems.length)return;
  const key=currentAddr+':'+feedItems.length;
  if(holdFor===key)return;holdFor=key;
  sec.hidden=false;state.textContent=t('holdChecking');
  const toks=feedItems.filter(x=>!EXCLUDE.has((x.symbol||'').toUpperCase())&&/^0x[0-9a-f]{40}$/.test(x.contract)).slice(0,10);
  try{
    const calls=[];
    toks.forEach((x,i)=>{
      calls.push({jsonrpc:'2.0',id:i*2,method:'eth_call',params:[{to:x.contract,data:'0x70a08231000000000000000000000000'+currentAddr.slice(2).toLowerCase()},'latest']});
      calls.push({jsonrpc:'2.0',id:i*2+1,method:'eth_call',params:[{to:x.contract,data:'0x313ce567'},'latest']});
    });
    const r=await fetch(RPC,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(calls)});
    const j=await r.json();const byId={};(Array.isArray(j)?j:[]).forEach(x=>byId[x.id]=x.result);
    const held=[];
    toks.forEach((x,i)=>{
      let raw=0n,dec=18;
      try{raw=BigInt(byId[i*2]||'0x0')}catch(e){}
      try{dec=Number(BigInt(byId[i*2+1]||'0x12'))}catch(e){}
      if(raw>0n){const amt=Number(raw)/Math.pow(10,dec);const usd=amt*(x.priceUsd||0);if(usd>=0.01)held.push({x,amt,usd})}
    });
    state.textContent=t('holdNote');
    box.innerHTML=held.length?held.sort((a,b)=>b.usd-a.usd).map(({x,amt,usd})=>`<div class="row" role="button" tabindex="0" data-ca="${esc(x.contract)}"><span class="tok">${esc((x.symbol||'?').slice(0,1))}${x.image?`<img src="${esc(imgUrl(x.image))}" alt="" loading="lazy" onerror="this.remove()">`:''}</span><span class="mid"><b>${esc(x.symbol)}</b><span>${amt.toLocaleString(lang==='zh'?'zh-CN':'en-US',{maximumFractionDigits:4})} ${esc(x.symbol)}</span></span><span class="amt"><span class="chip g">${fmtUsd(usd)}</span></span></div>`).join('')
      :'<p class="micro">'+t('holdNone')+'</p>';
    box.querySelectorAll('[data-ca]').forEach(el=>el.onclick=()=>{showView('verdict');$('#caInput').value=el.dataset.ca;$('#verdictForm').requestSubmit()});
  }catch(e){state.textContent='';box.innerHTML='<p class="micro">'+t('holdNone')+'</p>'}
}
async function showBalance(addr){
  currentAddr=addr;$('#addrLabel').textContent=short(addr)+' · Ink';$('#profileWallet').textContent=addr;
  const wei=BigInt(await rpc('eth_getBalance',[addr,'latest']));
  const eth=Number(wei)/1e18;lastEth=eth;const dec=eth<0.01?6:4;
  animateNumber($('#balance'),eth,v=>v.toFixed(dec)+' ETH',750);
  $('#balanceUsd').textContent=ethUsd?('≈ '+fmtUsd(eth*ethUsd)+' · '+t('readOnlyView')):t('inkMainnet');
  localStorage.setItem('kinetic_addr',addr);
  bounceSync(false);loadHoldings();
}
setInterval(()=>{if(currentAddr&&feedItems.length)loadHoldings()},4000);
applyLang();if(feedItems.length)renderTokens();renderRecent();

/* v26 Kinetic Alerts: Mako-style toggles, thresholds, watch NFT, alert inbox */
Object.assign(I18N.en,{kaTitle:'Kinetic Alerts',kaSub:'Real-time Ink alerts in Telegram chat and here. Toggle in bot with /alerts, fine-tune thresholds here.',
kaNew:'New token',kaBonding:'Bonding',kaPumping:'Pumping',kaBonded:'Bonded',kaDev:'Dev sell',kaBig:'Big buy/sell',kaNft:'NFT live',
kaNewD:'launch with real depth',kaBondingD:'depth passes 80% / 90% of target',kaPumpingD:'mcap jumps fast',kaBondedD:'depth reaches target',kaDevD:'creator balance drops',kaBigD:'flow 5%+ of pool depth',kaNftD:'watched name goes live',
kaDepth:'Graduation depth target $',kaPump:'Pumping threshold %',kaBigPct:'Big flow threshold % of depth',kaMinNew:'New token min depth $',
kaSave:'Save thresholds',kaSaved:'Alert settings saved',kaWatchT:'Watch NFT before launch',kaWatchPh:'Collection name or contract 0x…',kaWatchBtn:'Watch',
kaWatching:'Watching',kaLive:'live',kaInbox:'Recent alerts',kaInboxEmpty:'No alerts yet. Scans run every few minutes on Ink launches.',
kaPushOn:'Telegram push active for this bot chat.',kaPushOff:'Alerts land in this inbox now. Telegram push activates once bot push is enabled server-side.',
kaBotBtn:'Open bot alerts',kaLoadFail:'Alert settings resting. Try again soon.'});
Object.assign(I18N.zh,{kaTitle:'Kinetic 提醒',kaSub:'Telegram 聊天与此处同步的 Ink 实时提醒。在机器人里用 /alerts 开关，在此处微调阈值。',
kaNew:'新代币',kaBonding:'接近毕业',kaPumping:'拉升',kaBonded:'已毕业',kaDev:'开发者卖出',kaBig:'大额买卖',kaNft:'NFT 上线',
kaNewD:'有真实深度的新币',kaBondingD:'深度达目标 80% / 90%',kaPumpingD:'市值快速跳升',kaBondedD:'深度达到目标',kaDevD:'创建者余额下降',kaBigD:'流量达池深度 5%+',kaNftD:'关注名称上线',
kaDepth:'毕业深度目标 $',kaPump:'拉升阈值 %',kaBigPct:'大额流量阈值 %（占深度）',kaMinNew:'新币最低深度 $',
kaSave:'保存阈值',kaSaved:'提醒设置已保存',kaWatchT:'上线前关注 NFT',kaWatchPh:'系列名称或合约 0x…',kaWatchBtn:'关注',
kaWatching:'关注中',kaLive:'已上线',kaInbox:'最近提醒',kaInboxEmpty:'暂无提醒。系统每几分钟扫描 Ink 新币。',
kaPushOn:'此机器人聊天的 Telegram 推送已激活。',kaPushOff:'提醒先进入此收件箱。服务端启用机器人推送后将直达 Telegram。',
kaBotBtn:'打开机器人提醒',kaLoadFail:'提醒设置休息中，请稍后再试。'});
const KA_ROWS=[['new_token','kaNew','kaNewD'],['bonding','kaBonding','kaBondingD'],['pumping','kaPumping','kaPumpingD'],
['bonded','kaBonded','kaBondedD'],['dev_sell','kaDev','kaDevD'],['big_flow','kaBig','kaBigD'],['nft_live','kaNft','kaNftD']];
let kaSettings=null;
function kaIdentity(){return{deviceId:deviceId(),telegramInitData:(tg&&tg.initData)||'',telegramUserId:tgUser?String(tgUser.id):''}}
async function kaApi(path,payload){
  const r=await fetch(API+path,{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify(Object.assign(kaIdentity(),payload||{}))});
  const j=await r.json().catch(()=>({ok:false}));
  if(!j.ok)throw new Error(j.error||'ka_failed');
  return j;
}
function renderKa(){
  const box=$('#kaToggles');if(!box||!kaSettings)return;
  box.innerHTML=KA_ROWS.map(([k,label,desc])=>`<button type="button" class="karow${(kaSettings.toggles||{})[k]?' on':''}" data-ka="${k}" aria-pressed="${!!(kaSettings.toggles||{})[k]}">
    <span class="kamid"><b>${t(label)}</b><span>${t(desc)}</span></span><span class="kaswitch" aria-hidden="true"><i></i></span></button>`).join('');
  $$('#kaToggles .karow').forEach(b=>b.onclick=async()=>{
    b.disabled=true;
    try{const j=await kaApi('/alerts/settings',{toggle:b.dataset.ka});kaSettings=j.settings;renderKa();haptic('ok')}
    catch(e){toast(t('kaLoadFail'))}
    b.disabled=false;
  });
  $('#kaDepth').value=kaSettings.depthTarget??25000;$('#kaPump').value=kaSettings.pumpPct??20;
  $('#kaBigPct').value=kaSettings.bigPct??5;$('#kaMinNew').value=kaSettings.minNewLiq??1000;
  const wl=$('#kaWatchList');
  wl.innerHTML=(kaSettings.watchNft||[]).length?kaSettings.watchNft.map(w=>
    `<div class="row" style="cursor:default"><span class="tok">🎨</span><span class="mid"><b>${esc(w.name)}</b><span>${w.live?t('kaLive'):t('kaWatching')}</span></span>
     <span class="amt"><button class="del" data-watch="${esc(w.name)}">${t('del')}</button></span></div>`).join(''):'';
  $$('#kaWatchList .del').forEach(b=>b.onclick=async()=>{
    try{const j=await kaApi('/alerts/watch',{name:b.dataset.watch,remove:true});kaSettings=j.settings;renderKa()}catch(e){toast(t('kaLoadFail'))}
  });
}
async function loadKa(){
  try{
    const j=await kaApi('/alerts/settings',{});
    kaSettings=j.settings;renderKa();
    $('#kaPushNote').textContent=j.pushReady?t('kaPushOn'):t('kaPushOff');
    const ev=await kaApi('/alerts/events',{});
    const items=(ev.events&&ev.events.length?ev.events:ev.recent||[]).slice(0,12);
    $('#kaInbox').innerHTML=items.length?items.map(e=>
      `<div class="row" style="cursor:default"><span class="tok">${e.type==='dev_sell'?'⚠️':e.type==='pumping'?'🚀':e.type==='nft_live'?'🎨':'🔔'}</span>
       <span class="mid"><b>$${esc(e.symbol||'?')} ${esc(e.name||'')}</b><span>${esc(e.detail||'')}</span></span></div>`).join('')
      :'<p class="micro">'+t('kaInboxEmpty')+'</p>';
  }catch(e){const n=$('#kaPushNote');if(n)n.textContent=t('kaLoadFail')}
}
const kaSaveBtn=$('#kaSave');
if(kaSaveBtn)kaSaveBtn.onclick=async()=>{
  kaSaveBtn.disabled=true;
  try{
    const j=await kaApi('/alerts/settings',{patch:{depthTarget:+$('#kaDepth').value||25000,pumpPct:+$('#kaPump').value||20,
      bigPct:+$('#kaBigPct').value||5,minNewLiq:+$('#kaMinNew').value||1000}});
    kaSettings=j.settings;renderKa();toast(t('kaSaved'));
  }catch(e){toast(t('kaLoadFail'))}
  kaSaveBtn.disabled=false;
};
const kaWatchForm=$('#kaWatchForm');
if(kaWatchForm)kaWatchForm.onsubmit=async e=>{
  e.preventDefault();
  const name=$('#kaWatchName').value.trim();if(!name)return;
  try{const j=await kaApi('/alerts/watch',{name});kaSettings=j.settings;$('#kaWatchName').value='';renderKa();toast(t('kaSaved'))}
  catch(err){toast(t('kaLoadFail'))}
};
const kaBotBtn=$('#kaBotBtn');
if(kaBotBtn)kaBotBtn.onclick=()=>{
  const url='https://t.me/KineticWalletHQ_bot?start=alerts';
  if(tg&&tg.openTelegramLink)tg.openTelegramLink(url);else window.open(url,'_blank','noopener');
};
const _showViewKa=showView;
showView=function(name){_showViewKa(name);if(name==='alerts')loadKa()};
if(view==='alerts')loadKa();
const _applyLangKa=applyLang;
applyLang=function(){_applyLangKa();if(kaSettings)renderKa()};
applyLang();

/* v27 paste fix: auto-run, extract from link/text, wallet vs contract result */
Object.assign(I18N.en,{addrWallet:'Wallet address',addrContract:'Contract address',txCount:'Transactions',
openWalletView:'Open wallet view',checkVerdictBtn:'Check verdict',loadingAddr:'Reading Ink address…',
pasteManual:'Paste address into box, result runs automatically',contractNoPool:'Contract found on Ink. No live token pool in market feed yet. Do not trade blind.',
walletInVerdict:'Wallet address detected. Verdict scores token contracts, so Kinetic shows wallet balance instead.',
invalidInline:'Address not found in pasted text. Paste a full 0x address or explorer link.',
resultBalance:'ETH balance',resultType:'Type',explorerBtn:'Explorer'});
Object.assign(I18N.zh,{addrWallet:'钱包地址',addrContract:'合约地址',txCount:'交易数',
openWalletView:'打开钱包视图',checkVerdictBtn:'查看研判',loadingAddr:'正在读取 Ink 地址…',
pasteManual:'将地址粘贴到输入框，结果会自动运行',contractNoPool:'已在 Ink 找到合约。市场行情中暂无实时代币池。不要盲目交易。',
walletInVerdict:'检测到钱包地址。研判评分针对代币合约，因此 Kinetic 改为显示钱包余额。',
invalidInline:'粘贴文本中未找到地址。请粘贴完整 0x 地址或浏览器链接。',
resultBalance:'ETH 余额',resultType:'类型',explorerBtn:'浏览器'});
function extractAddr(v){
  const s=String(v||'').replace(/[\u200b-\u200d\ufeff]/g,'');
  const m=s.match(/0x[0-9a-fA-F]{40}/);
  if(m)return m[0];
  const b=s.trim().match(/^[0-9a-fA-F]{40}$/);
  return b?('0x'+b[0]):'';
}
async function addrInfo(a){
  const [bal,code,tx]=await Promise.all([
    rpc('eth_getBalance',[a,'latest']),
    rpc('eth_getCode',[a,'latest']).catch(()=>'0x'),
    rpc('eth_getTransactionCount',[a,'latest']).catch(()=>'0x0')]);
  return {eth:Number(BigInt(bal))/1e18,isContract:!!code&&code!=='0x',tx:Number(BigInt(tx||'0x0'))};
}
function addrResultHtml(a,info,note){
  const ethTxt=info.eth<0.01?info.eth.toFixed(6):info.eth.toFixed(4);
  return '<div class="vtop"><div class="vscore addrscore"><i></i><b>'+(info.isContract?'C':'W')+'</b></div>'
    +'<div class="vmain"><b class="vtitle">'+t(info.isContract?'addrContract':'addrWallet')+'</b>'
    +'<p class="vaddr">'+esc(a)+'</p></div></div>'
    +(note?'<p>'+esc(note)+'</p>':'')
    +'<div class="checks"><div>'+t('resultBalance')+'<span>'+ethTxt+' ETH'+(ethUsd?' · '+fmtUsd(info.eth*ethUsd):'')+'</span></div>'
    +'<div>'+t('txCount')+'<span>'+info.tx.toLocaleString()+'</span></div>'
    +'<div>'+t('resultType')+'<span>'+t(info.isContract?'addrContract':'addrWallet')+' · Ink 57073</span></div></div>'
    +'<div class="rowbtns addrbtns">'
    +(info.isContract
      ?'<button class="btn small" type="button" data-addr-act="verdict" data-addr="'+esc(a)+'">'+t('checkVerdictBtn')+'</button>'
      :'<button class="btn small" type="button" data-addr-act="wallet" data-addr="'+esc(a)+'">'+t('openWalletView')+'</button>')
    +'<button class="btn ghost small" type="button" data-addr-act="copy" data-addr="'+esc(a)+'">'+t('copy')+'</button>'
    +'<a class="btn ghost small addrbtn" target="_blank" rel="noopener" href="https://explorer.inkonchain.com/address/'+esc(a)+'">'+t('explorerBtn')+'</a></div>';
}
function bindAddrResult(box){
  if(!box)return;
  box.querySelectorAll('[data-addr-act]').forEach(b=>b.onclick=async()=>{
    const a=b.dataset.addr;
    if(b.dataset.addrAct==='copy'){try{await navigator.clipboard.writeText(a);toast(t('copied'))}catch(e){toast(a)}}
    if(b.dataset.addrAct==='wallet'){showView('wallet');$('#addrForm').hidden=false;$('#addrInput').value=a;try{await showBalance(a)}catch(e){toast(t('rpcDown'))}}
    if(b.dataset.addrAct==='verdict'){showView('verdict');$('#caInput').value=a;$('#verdictForm').requestSubmit()}
  });
}
function scrollResult(el){if(el)setTimeout(()=>el.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'nearest'}),80)}
let addrBusy=false,lastAddrAuto='';
async function runAddr(raw){
  const a=extractAddr(raw);
  const box=$('#addrResult');
  if(!a){if(box){box.hidden=false;box.innerHTML='<b>'+t('validAddr')+'</b><p>'+t('invalidInline')+'</p>';scrollResult(box)}toast(t('validAddr'));return}
  if(addrBusy&&a===lastAddrAuto)return;
  addrBusy=true;lastAddrAuto=a;$('#addrInput').value=a;
  const btn=$('#addrForm button[type=submit]');if(btn)btn.disabled=true;
  if(box){box.hidden=false;box.innerHTML='<b>'+t('loadingAddr')+'</b><p class="vaddr">'+esc(a)+'</p>'}
  try{
    const info=await addrInfo(a);
    await showBalance(a);
    if(box){box.innerHTML=addrResultHtml(a,info,'');bindAddrResult(box);scrollResult(box)}
    toast(t('loaded'));haptic('ok');
  }catch(err){
    if(box){box.innerHTML='<b>'+t('rpcDown')+'</b><p class="vaddr">'+esc(a)+'</p>';scrollResult(box)}
    toast(t('rpcDown'));
  }finally{addrBusy=false;if(btn)btn.disabled=false}
}
$('#addrForm').onsubmit=e=>{e.preventDefault();runAddr($('#addrInput').value)};
$('#pasteBtn').onclick=async()=>{
  $('#addrForm').hidden=false;
  try{const clip=await navigator.clipboard.readText();const a=extractAddr(clip);
    if(a){runAddr(a);return}}catch(e){}
  $('#addrInput').focus();toast(t('pasteManual'));
};
let verdictBusy27=false,lastCaAuto='',verdictSeq=0;
function fetchT(url,opts,ms){
  const c=new AbortController();const id=setTimeout(()=>c.abort(),ms);
  return fetch(url,Object.assign({},opts,{signal:c.signal})).finally(()=>clearTimeout(id));
}
async function isWalletAddr(ca){
  try{
    const r=await fetchT(RPC,{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_getCode',params:[ca,'latest']})},2500);
    const j=await r.json();
    return j&&j.result==='0x';
  }catch(e){return false}
}
function verdictRetryBind(ca){
  const b=$('#verdictRetry');
  if(b)b.onclick=()=>runVerdict(ca,true);
}
async function runVerdict(raw,force){
  const ca=extractAddr(raw).toLowerCase();
  const box=$('#verdictBox');
  if(!ca){box.innerHTML='<b>'+t('validContract')+'</b><p>'+t('invalidInline')+'</p>';scrollResult(box);toast(t('validContract'));return}
  if(verdictBusy27&&ca===lastCaAuto&&!force)return;
  const seq=++verdictSeq;
  verdictBusy27=true;lastCaAuto=ca;$('#caInput').value=ca;
  const btn=$('#verdictForm button[type=submit]');if(btn)btn.disabled=true;
  box.innerHTML='<b>'+t('checking')+'</b><p>'+t('reading')+'</p><p class="vaddr">'+esc(ca)+'</p><p class="micro">'+t('quotaNote')+'</p>';
  try{
    // Wallet paste must not burn one of 3 daily verdicts.
    if(await isWalletAddr(ca)){
      if(seq!==verdictSeq)return;
      const info=await addrInfo(ca).catch(()=>null);
      if(seq!==verdictSeq)return;
      if(info){box.innerHTML=addrResultHtml(ca,info,t('walletInVerdict'));bindAddrResult(box);scrollResult(box);return}
    }
    let aj=null,limit=null;
    try{
      const ar=await fetchT(API+'/agent/verdict',{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({contract:ca})},12000);
      aj=await ar.json().catch(()=>null);
      if(ar.status===429&&aj&&aj.error==='daily_limit')limit=aj;
    }catch(e){}
    if(seq!==verdictSeq)return;
    if(limit){
      box.innerHTML='<b>'+t('verdictLimitT')+'</b><p>'+t('verdictLimitMsg')+'</p>'
        +'<p class="micro">'+t('quotaLeft')+': 0 / '+(limit.limit||3)+' · '+t('quotaReset')+'</p>'
        +'<p class="vaddr">'+esc(ca)+'</p>';
      scrollResult(box);toast(t('verdictLimitT'));return;
    }
    if(aj&&aj.ok&&aj.symbol){renderAgentVerdict(aj);saveRecent(ca);scrollResult(box);return}
    const info=await addrInfo(ca).catch(()=>null);
    if(seq!==verdictSeq)return;
    if(info&&!info.isContract){
      box.innerHTML=addrResultHtml(ca,info,t('walletInVerdict'));bindAddrResult(box);
    }else if(info){
      box.innerHTML=addrResultHtml(ca,info,t('contractNoPool'))+'<button class="btn small" type="button" id="verdictRetry" style="margin-top:12px">'+t('retryBtn')+'</button>';
      bindAddrResult(box);verdictRetryBind(ca);
    }else{
      box.innerHTML='<b>'+t('verdictErrT')+'</b><p>'+t('verdictErrMsg')+'</p><p class="vaddr">'+esc(ca)+'</p>'
        +'<button class="btn small" type="button" id="verdictRetry" style="margin-top:12px">'+t('retryBtn')+'</button>';
      verdictRetryBind(ca);
    }
    scrollResult(box);
  }finally{
    if(seq===verdictSeq){verdictBusy27=false;const vb=$('#verdictForm button[type=submit]');if(vb)vb.disabled=false}
  }
}
$('#verdictForm').onsubmit=e=>{e.preventDefault();if(document.activeElement)$('#caInput').blur();runVerdict($('#caInput').value)};
/* paste anywhere in address inputs: extract + auto-run */
function wirePaste(input,run){
  if(!input)return;
  input.addEventListener('paste',e=>{
    const txt=(e.clipboardData&&e.clipboardData.getData('text'))||'';
    const a=extractAddr(txt);
    if(a){e.preventDefault();input.value=a;setTimeout(()=>run(a),30)}
  });
  let deb=null;
  input.addEventListener('input',()=>{
    const a=extractAddr(input.value);
    if(!a)return;
    clearTimeout(deb);deb=setTimeout(()=>{if(extractAddr(input.value)===a)run(a)},450);
  });
}
wirePaste($('#addrInput'),runAddr);
wirePaste($('#caInput'),runVerdict);
document.addEventListener('paste',e=>{
  const el=e.target;
  if(!el||!['alertCa','sendTo','swapCa','kaWatchName'].includes(el.id))return;
  const a=extractAddr((e.clipboardData&&e.clipboardData.getData('text'))||'');
  if(a){e.preventDefault();el.value=a}
});

/* v28 verdict card neat + Share to X */
Object.assign(I18N.en,{shareX:'Share to X',copyShort:'Copy',verdictOn:'verdict',exitDepthWord:'Exit depth',cloneWord:'Clone Shield',shareLine:'Verdict before you swap on @inkonchain.'});
Object.assign(I18N.zh,{shareX:'分享到 X',copyShort:'复制',verdictOn:'研判',exitDepthWord:'退出深度',cloneWord:'克隆防护',shareLine:'在 @inkonchain 兑换前，先看研判。'});
function verdictShareText(d){
  const lines=[
    '$'+d.symbol+' '+t('verdictOn')+' '+d.score+'/100 · '+t('state'+d.status)+' · Kinetic Wallet',
    t('exitDepthWord')+' '+fmtUsd(d.depth)+' · '+t('cloneWord')+': '+d.cloneTxt,
    t('shareLine'),
    'CA: '+d.contract,
    'https://kineticwallet.fun/app'
  ];
  return lines.join('\n');
}
function verdictCardHtml(d){
  const color=d.status==='Watch'?'#2ee6a8':d.status==='Risky'?'#ffb84d':'#ff8296';
  const rows=d.rows.map(r=>'<div class="vrow"><span class="vlabel">'+esc(r[0])+'</span><span class="vvalue">'+esc(r[1])+'</span></div>').join('');
  const reasons=d.reasons&&d.reasons.length
    ?'<div class="vreasons"><b>'+t('verdictReasons')+'</b>'+d.reasons.map(r=>'<span>'+esc(translateReason(r))+'</span>').join('')+'</div>':'';
  return '<div class="vhead">'
    +'<div class="score" style="--scoreColor:'+color+'"><i></i><b>'+d.score+'</b></div>'
    +'<div class="vmain"><div class="vtitle-row"><b class="vtitle">'+t('f1t')+'</b>'
    +'<span class="vpill" style="color:'+color+';border-color:'+color+'55;background:'+color+'1a">'+t('state'+d.status)+'</span></div>'
    +'<p class="vtoken">'+esc(d.name)+' <span>('+esc(d.symbol)+')</span></p>'
    +'<p class="vprice">'+fmtUsd(d.price)+'</p></div></div>'
    +'<div class="checks vchecks">'+rows+'</div>'
    +reasons
    +(d.quota?'<p class="micro" style="margin-top:10px">'+t('quotaLeft')+': '+d.quota.remaining+' / '+d.quota.limit+' · '+t('quotaReset')+'</p>':'')
    +'<p class="vrisk">'+t('riskNote')+' '+esc(short(d.contract))+' '+t('riskNote2')+'</p>'
    +'<div class="vactions">'
    +'<button class="btn small sharex" type="button" id="shareXBtn"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L2.8 2h6.4l4.4 5.9L18.9 2zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20z"/></svg>'+t('shareX')+'</button>'
    +'<button class="btn small" type="button" id="watchBtn">'+t('watchAlert')+'</button>'
    +'<a class="btn ghost small vlink" target="_blank" rel="noopener" href="https://www.hookit.fun/token/'+esc(d.contract)+'">Hookit</a>'
    +'<a class="btn ghost small vlink" target="_blank" rel="noopener" href="https://explorer.inkonchain.com/address/'+esc(d.contract)+'">'+t('explorerBtn')+'</a>'
    +'<button class="btn ghost small copysum" type="button" id="copySumBtn">'+t('copyShort')+'</button>'
    +'</div>';
}
function bindVerdictCard(d){
  const color=d.status==='Watch'?'#2ee6a8':d.status==='Risky'?'#ffb84d':'#ff8296';
  animateScoreRing($('#verdictBox'),d.score,color);
  const wb=$('#watchBtn');
  if(wb)wb.onclick=()=>{showView('alerts');$('#alertCa').value=d.contract;$('#alertPrice').value=(d.price||0).toPrecision(4);toast(t('setTarget'))};
  const sx=$('#shareXBtn');
  if(sx)sx.onclick=()=>{
    const url='https://twitter.com/intent/tweet?text='+encodeURIComponent(verdictShareText(d));
    haptic('ok');
    if(tg&&tg.openLink)tg.openLink(url);else window.open(url,'_blank','noopener');
  };
  const cp=$('#copySumBtn');
  if(cp)cp.onclick=async()=>{
    try{await navigator.clipboard.writeText(verdictShareText(d));toast(t('summaryCopied'))}
    catch(e){toast(verdictShareText(d).slice(0,120))}
  };
}
function renderVerdict(p,tk){
  const v=scorePool(p),a=p.attributes,clones=cloneCount(tk.symbol);
  const cloneTxt=clones>1?clones+' '+t('clonePools'):t('noTwin');
  const d={contract:tk.addr,name:tk.name,symbol:tk.symbol,price:+a.base_token_price_usd||0,
    score:v.s,status:v.status,depth:v.reserve,cloneTxt,
    rows:[[t('f3t'),t('depth')+' '+fmtUsd(v.reserve)],
      [t('volume24'),fmtUsd(v.vol)],
      [t('traders24'),String(v.traders)],
      [t('buyPressure'),v.buys+' '+t('buys')+' / '+v.sells+' '+t('sells')],
      [t('poolAge'),v.ageDays<1?t('underDay'):Math.floor(v.ageDays)+' '+t('days')],
      [t('f2t'),cloneTxt]]};
  $('#verdictBox').innerHTML=verdictCardHtml(d);
  $('#caInput').value=tk.addr;
  bindVerdictCard(d);bounceAction('verdict',tk.addr);
}
function renderAgentVerdict(j){
  const v=j.verdict||{},m=j.market||{},cl=j.clone||{},ex=j.exitReality||{};
  const cloneTxt=cl.sameTickerPools>0?cl.sameTickerPools+' '+t('cloneOther'):t('noTwin');
  const d={contract:j.contract,name:j.name||'Ink token',symbol:j.symbol||'?',price:j.priceUsd||0,
    score:v.score||0,status:v.status||'Avoid',depth:ex.depthUsd||0,cloneTxt,reasons:j.reasons||[],quota:j.quota||null,
    rows:[[t('f3t'),t('depth')+' '+fmtUsd(ex.depthUsd||0)],
      [t('volume24'),fmtUsd(ex.volume24hUsd||0)],
      [t('traders24'),String(m.uniqueTraders24h??m.trades24h??'·')],
      ...(m.buys24h!=null?[[t('buyPressure'),m.buys24h+' '+t('buys')+' / '+(m.sells24h??0)+' '+t('sells')]]:[]),
      [t('poolAge'),(m.poolAgeDays??0)<1?t('underDay'):Math.floor(m.poolAgeDays)+' '+t('days')],
      [t('f2t'),cloneTxt]]};
  $('#verdictBox').innerHTML=verdictCardHtml(d);
  bindVerdictCard(d);bounceAction('verdict',j.contract);
}

/* v29 verdict quota copy */
Object.assign(I18N.en,{quotaNote:'Limit 3 verdicts per day per IP. Re-checking same contract today is free.',
quotaLeft:'Verdicts left today',quotaReset:'resets 00:00 UTC',
verdictLimitT:'Daily verdict limit reached',
verdictLimitMsg:'This IP used 3 verdicts today. Recent checks above still open free today. New contracts unlock after 00:00 UTC.',
verdictErrT:'Verdict resting',verdictErrMsg:'Live pool data did not answer in time. Tap try again.',
retryBtn:'Try again'});
Object.assign(I18N.zh,{quotaNote:'每个 IP 每天限 3 次研判。今天重复检查同一合约免费。',
quotaLeft:'今日剩余研判',quotaReset:'00:00 UTC 重置',
verdictLimitT:'今日研判次数已用完',
verdictLimitMsg:'此 IP 今天已用 3 次研判。上面的最近检查今天仍可免费打开。新合约在 00:00 UTC 后解锁。',
verdictErrT:'研判暂时休息',verdictErrMsg:'实时池数据未及时响应。点重试。',
retryBtn:'重试'});

/* v31 channel copy */
Object.assign(I18N.en,{tgChannel:'Telegram channel'});
Object.assign(I18N.zh,{tgChannel:'Telegram 频道'});


/* ===== v33 smooth UX layer: directional views + scroll restore ===== */
(function(){
  var ORDER=['wallet','bounce','discover','verdict','alerts','profile'];
  var scrollMem={}, main=$('#main'), dock=document.querySelector('.dock');
  if(main&&dock){
    dock.addEventListener('click',function(e){
      var b=e.target.closest('button[data-view]');if(!b)return;
      var from=view, to=b.dataset.view;
      scrollMem[from]=main.scrollTop;
      if(to===from)return;
      requestAnimationFrame(function(){
        var el=$('#view-'+to);if(!el)return;
        el.classList.remove('in-r','in-l');void el.offsetWidth;
        el.classList.add(ORDER.indexOf(to)>ORDER.indexOf(from)?'in-r':'in-l');
        main.scrollTop=scrollMem[to]||0;
      });
    },true);
  }
  document.querySelectorAll('img').forEach(function(im){im.decoding='async'});
  addEventListener('keydown',function(e){
    if(e.key==='Escape'){closeSheet();return}
    var tag=(e.target&&e.target.tagName)||'';
    if(e.key==='/'&&tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT'){
      e.preventDefault();
      if(view==='discover'){var s=$('#searchInput');if(s)s.focus()}
      else{showView('verdict');setTimeout(function(){var c=$('#caInput');if(c)c.focus()},80)}
    }
  });
})();
