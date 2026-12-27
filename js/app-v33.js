/* Kinetic Wallet build v25 25-20261227-1100 */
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
en:{trust1:'Non-custodial',trust2:'Read-only by design',trust3:'Ink mainnet · 57073',trust4:'English · 中文',platWeb:'Web wallet',platTg:'Telegram Mini App',platMobile:'Mobile app',platLive:'Live',platSoon:'Play Store · App Store',platSoonChip:'SOON',platTgSub:'Telegram bot',getEye:'GET KINETIC',secEye:'SECURITY MODEL',secTitle:'Your keys never leave your wallet.',secSub:'Kinetic reads Ink in public. Signing stays inside a wallet you control, and no seed phrase is ever requested.',sec1t:'No custody',sec1p:'Funds stay at your address. Kinetic holds no balance for you.',sec2t:'No seed phrase',sec2p:'Connect or paste an address. Secrets are never asked for.',sec3t:'Verdict before signing',sec3p:'Risk, clones, and exit depth appear before any swap opens.',demoEye:'AGENT VERDICT · TAP A STATE',demoWatch:'Deep pool, real traders, clean exit. Still verify contract.',demoRisky:'Thin depth or clone twins nearby. Size down, verify first.',demoAvoid:'Shallow exit, sell pressure, clone risk. Walk away.',demoCheck:'Check a contract',abEye:'AUTO BOUNCE · FARM WHILE YOU HOLD',abTitle:'Your wallet bounces. Points stack.',abSub:'Connect once on web or Telegram. Ink activity, balance, verdicts, and alerts farm points automatically toward a $KIN allocation. Anti-bot IP, device, wallet, and Telegram limits keep farming human.',abS1t:'Connect once',abS1p:'Read-only Ink wallet, no seed phrase.',abS2t:'Bounce daily',abS2p:'Tap claim, streak grows, level rises.',abS3t:'Share at snapshot',abS3p:'Points share of a published pool. No amount promised.',abCta:'Start bouncing',agEye:'AGENT BOUNCE · API + MCP',agTitle:'Your AI agent checks Ink for you.',agSub:'Verdict, clone check, rug check, wallet monitor, Auto Bounce claim, watchlist, and price alerts as 10 agent tools. Plug Kinetic into any MCP client in one line.',agCopy:'Copy MCP endpoint',agSkill:'Read agent skill',agCopied:'MCP endpoint copied',brandSub:'wallet for Ink',navDocs:'Docs',navAbout:'About',connect:'Connect wallet',eyebrow:'WEB + TELEGRAM LIVE · MOBILE APP SOON',h1a:'Money that',h1b:'checks itself.',sub:'A living Ink wallet for web and Telegram, with a native mobile app on its way. View any wallet, read a verdict before any swap, spot clones, see real exit depth, and farm Auto Bounce points toward a $KIN allocation. No seed phrase. No custody. Keys stay yours.',f1t:'Agent Verdict',f1p:'Score, status, plain reasons from live pool depth, volume, traders, age.',f2t:'Clone Shield',f2p:'Duplicate tickers flagged from live Ink market data before you tap buy.',f3t:'Exit Reality',f3p:'Cash depth and sell pressure first. Headline cap comes last.',f4t:'Smart alerts',f4p:'Watch a token, set a price move, get pinged inside this app.',soonSub:'iOS + Android in preparation',tgTitle:'One wallet, every screen.',tgSub:'Use Kinetic on web and Telegram today. Native iOS and Android apps are in preparation.',tgOpen:'Open Telegram Mini App',tgCopy:'Copy Mini App link',tgCopied:'Mini App link copied',tgNote:'Mini App link, ready to paste into Telegram or share.',tgInside:'Running inside Telegram as a Mini App. Wallet view stays read-only.',noWallet:'No wallet · Ink',balLabel:'Wallet balance',readOnlyChip:'READ-ONLY',footKeys:'Keys stay yours. No custody, no seed phrase.',footRead:'Read-only · Non-custodial · EN / 中文',balHint:'Connect or paste an Ink address',send:'Send',receive:'Receive',swap:'Swap',check:'Check',paste:'Paste address',view:'View',readOnly:'Read-only. Kinetic never asks for a seed phrase and never signs for you.',tabDiscover:'Discover',tabVerdict:'Verdict',tabAlerts:'Alerts',trending:'Trending on Ink',feedNote:'Live Ink market snapshot from Kinetic feed, cached on device for 15 minutes. Example tokens are public Ink market tokens.',verdictEmpty:'Paste a contract, or tap a trending token. Score uses pool depth, 24h volume, unique traders, buy pressure, and pool age.',priceAlerts:'Price alerts',enableNotif:'Enable notifications',risesAbove:'rises above',fallsBelow:'falls below',addAlert:'Add alert',alertNote:'Alerts live on this device and check on open and refresh. Open Kinetic bot in Telegram for Mini App access; alert push is not promised here.',home:'Home',footTag:'Ink wallet for web and Telegram. Mobile app soon. Read-only, non-custodial.',footProject:'Project',noToken:'$KIN official contract: 0x92844dc569a7d26832c8882cf704E83Ef6C8B968',connected:'Wallet connected, read-only',declined:'Connection declined',noInjected:'No injected wallet here. Paste an address for a read-only view.',validAddr:'Paste a valid 0x address',loaded:'Wallet loaded',rpcDown:'Ink RPC unavailable, try again',feedResting:'feed resting',feedRestingMsg:'Market feed resting right now. Verdict by contract still works.',snapshot:'snapshot',liveSnap:'live · Kinetic feed',vol:'vol',checking:'Checking contract…',reading:'Reading live Ink pool data.',noPool:'No live pool found',noPoolMsg:'Contract may be new, unlisted, or feed may be resting. Do not trade blind.',validContract:'Paste a valid Ink contract',depth:'depth',volume24:'24h volume',traders24:'Unique traders 24h',buyPressure:'Buy pressure',buys:'buys',sells:'sells',poolAge:'Pool age',underDay:'under 1 day',days:'days',clonePools:'same-ticker pools in snapshot',noTwin:'no twin in snapshot',riskNote:'Score is a risk snapshot, not financial advice. Verify contract',riskNote2:'on Ink explorer before any trade.',watchAlert:'Watch with alert',setTarget:'Set a target price, then add alert',noAlerts:'No alerts yet. Tap a trending token, choose Watch, set a target.',del:'Delete',triggered:'triggered',alertSaved:'Alert saved on this device',addContractPrice:'Add a contract and target price',notifOn:'Notifications on',notifOff:'Notifications not enabled',notifNA:'Notifications unavailable in this browser',alertHit:'Alert triggered',now:'now',hi:'Hi',readOnlyView:'read-only view',inkMainnet:'Read-only view · Ink mainnet',receiveT:'Receive on Ink',receiveP:'Share this Ink address. Only send Ink network assets (chain 57073).',copy:'Copy address',copied:'Address copied',connectFirst:'Connect or paste a wallet first',sendT:'Send ETH on Ink',sendP:'Kinetic prepares a request. Your own wallet reviews and signs. Kinetic never holds keys.',toAddr:'Recipient 0x…',amountEth:'Amount ETH',sendBtn:'Review in my wallet',needInjected:'Sending needs an injected wallet in this browser.',swapT:'Swap with a verdict first',swapP:'Paste a token contract. Kinetic scores risk first, then opens trading on Hookit.',checkSwap:'Check, then trade',openHookit:'Open on Hookit',txSent:'Transaction sent from your wallet',f5t:'Auto Bounce points',f5p:'Connect once. Wallet activity, balance, verdicts, and alerts farm points automatically toward a $KIN allocation.',tabBounce:'Bounce',bounceEyebrow:'AUTO BOUNCE · POINTS FARMING',pointsUnit:'points',streakUnit:'day streak',bounceReady:'Ready today',bounceDone:'Claimed today',claimToday:'Claim today',claimedBtn:'Claimed · back tomorrow',bounceHint:'Points farm from wallet activity, balance, verdicts, and alerts.',earnDaily:'Daily Auto Bounce',earnDailyPts:'100+ pts',earnActivity:'Ink activity + balance',earnActivityPts:'up to 100 pts',earnVerdict:'Verdict checks',earnVerdictPts:'10 pts · max 3/day',earnAlert:'Price alerts',earnAlertPts:'15 pts · max 3/day',antiBot:'Anti-bot backend: IP, device, wallet, and Telegram rate limits. One claim per wallet, device, and Telegram account each day.',allocationNote:'Allocation rule: your points share of a published points pool at snapshot. Pool size stays unpublished, so no allocation amount is promised here.',level:'Level',nextLevel:'to next level',bounceEarned:'Auto Bounce +',bounceAlready:'Already claimed today',bounceRate:'Slow down. Anti-bot limit reached, try again soon.',bounceDown:'Points backend resting. Try again soon.',bounceNeedWallet:'Connect or paste an Ink wallet to farm points',bounceReduced:'Web rate applied. Open inside Telegram for verified full rate.'},
zh:{trust1:'非托管',trust2:'只读设计',trust3:'Ink 主网 · 57073',trust4:'中文 · English',platWeb:'网页钱包',platTg:'Telegram 小程序',platMobile:'移动应用',platLive:'已上线',platSoon:'Google Play · App Store',platSoonChip:'即将推出',platTgSub:'Telegram 机器人',getEye:'获取 KINETIC',secEye:'安全模型',secTitle:'私钥永远留在你的钱包里。',secSub:'Kinetic 只读取 Ink 公开数据。签名留在你控制的钱包内，永不索要助记词。',sec1t:'不托管',sec1p:'资金留在你的地址，Kinetic 不替你持有余额。',sec2t:'不要助记词',sec2p:'连接钱包或粘贴地址即可，永不索要秘密。',sec3t:'签名之前先研判',sec3p:'风险、克隆与退出深度在兑换打开之前呈现。',demoEye:'智能研判 · 点一个状态',demoWatch:'池深、真交易者、退出干净。仍要核对合约。',demoRisky:'深度偏薄或附近有克隆币。减小仓位，先核对。',demoAvoid:'退出浅、卖压大、克隆风险高。直接避开。',demoCheck:'检查合约',abEye:'自动弹跳 · 持仓即挖矿',abTitle:'钱包在弹跳，积分在堆叠。',abSub:'在网页或 Telegram 连接一次。Ink 活跃度、余额、研判与提醒会自动挖积分，面向 $KIN 分配。IP、设备、钱包与 Telegram 防机器人限流，保证真人挖矿。',abS1t:'连接一次',abS1p:'只读 Ink 钱包，不要助记词。',abS2t:'每日弹跳',abS2p:'点领取，连签增长，等级上升。',abS3t:'快照按比例分配',abS3p:'按积分占已公布积分池的比例，不承诺数量。',abCta:'开始弹跳',agEye:'智能体弹跳 · API + MCP',agTitle:'你的 AI 智能体替你检查 Ink。',agSub:'研判、克隆检查、跑路检查、钱包监控、自动弹跳领取、关注列表与价格提醒，共 10 个智能体工具。一行接入任意 MCP 客户端。',agCopy:'复制 MCP 端点',agSkill:'阅读智能体技能',agCopied:'MCP 端点已复制',brandSub:'Ink 动能钱包',navDocs:'文档',navAbout:'关于',connect:'连接钱包',eyebrow:'网页 + TELEGRAM 已上线 · 移动应用即将推出',h1a:'会自检的',h1b:'链上资金。',sub:'面向网页与 Telegram 的活态 Ink 钱包，原生移动应用正在准备中。查看任意钱包、兑换前先看研判、识别克隆币、看清真实退出深度，并挖自动弹跳积分面向 $KIN 分配。不要助记词，不托管，私钥永远归你。',f1t:'智能研判',f1p:'评分、状态与通俗理由，来自实时池深度、成交量、交易者与池龄。',f2t:'克隆防护',f2p:'点买入之前，先用 Ink 实时市场数据标记同名克隆币。',f3t:'退出真相',f3p:'先看现金深度与卖压，市值标题最后再看。',f4t:'智能提醒',f4p:'关注代币、设定价格异动，在应用内收到提醒。',soonSub:'iOS + Android 准备中',tgTitle:'一个钱包，处处可用。',tgSub:'现在即可在网页与 Telegram 使用 Kinetic。原生 iOS 与 Android 应用正在准备中。',tgOpen:'打开 Telegram 小程序',tgCopy:'复制小程序链接',tgCopied:'小程序链接已复制',tgNote:'小程序链接，可粘贴到 Telegram 或分享。',tgInside:'正在 Telegram 小程序内运行。钱包视图保持只读。',noWallet:'未连接 · Ink',balLabel:'钱包余额',readOnlyChip:'只读',footKeys:'私钥永远归你。不托管，不要助记词。',footRead:'只读 · 非托管 · 中文 / EN',balHint:'连接钱包或粘贴 Ink 地址',send:'发送',receive:'接收',swap:'兑换',check:'检查',paste:'粘贴地址',view:'查看',readOnly:'只读。Kinetic 永不索要助记词，也永不替你签名。',tabDiscover:'发现',tabVerdict:'研判',tabAlerts:'提醒',trending:'Ink 热门',feedNote:'Kinetic 行情提供的 Ink 实时市场快照，在设备上缓存 15 分钟。示例均为 Ink 公开市场代币。',verdictEmpty:'粘贴合约，或点一个热门代币。评分依据池深度、24 小时成交量、独立交易者、买压与池龄。',priceAlerts:'价格提醒',enableNotif:'开启通知',risesAbove:'涨破',fallsBelow:'跌破',addAlert:'添加提醒',alertNote:'提醒保存在本设备，打开与刷新时检查。在 Telegram 打开 Kinetic 机器人即可进入小程序；这里不承诺提醒推送。',home:'主页',footTag:'面向网页与 Telegram 的 Ink 钱包。移动应用即将推出。只读，非托管。',footProject:'项目',noToken:'$KIN 官方合约：0x92844dc569a7d26832c8882cf704E83Ef6C8B968',connected:'钱包已连接，只读',declined:'连接已拒绝',noInjected:'此处没有注入式钱包。粘贴地址即可只读查看。',validAddr:'请粘贴有效的 0x 地址',loaded:'钱包已加载',rpcDown:'Ink RPC 暂不可用，请重试',feedResting:'行情休息中',feedRestingMsg:'市场行情暂时休息。按合约研判仍可使用。',snapshot:'快照',liveSnap:'实时 · Kinetic 行情',vol:'量',checking:'正在检查合约…',reading:'正在读取 Ink 实时池数据。',noPool:'未找到实时池',noPoolMsg:'合约可能太新、未收录，或行情休息中。不要盲目交易。',validContract:'请粘贴有效的 Ink 合约',depth:'深度',volume24:'24 小时成交量',traders24:'24 小时独立交易者',buyPressure:'买压',buys:'买',sells:'卖',poolAge:'池龄',underDay:'不足 1 天',days:'天',clonePools:'个同名池在快照中',noTwin:'快照中无同名币',riskNote:'评分只是风险快照，不是投资建议。交易前请在 Ink 浏览器核对合约',riskNote2:'。',watchAlert:'关注并设提醒',setTarget:'设定目标价，再添加提醒',noAlerts:'还没有提醒。点一个热门代币，选择关注，设定目标。',del:'删除',triggered:'已触发',alertSaved:'提醒已保存在本设备',addContractPrice:'请填写合约与目标价',notifOn:'通知已开启',notifOff:'通知未开启',notifNA:'此浏览器不支持通知',alertHit:'提醒已触发',now:'现价',hi:'你好',readOnlyView:'只读视图',inkMainnet:'只读视图 · Ink 主网',receiveT:'在 Ink 上接收',receiveP:'分享此 Ink 地址。只接收 Ink 网络资产（链 57073）。',copy:'复制地址',copied:'地址已复制',connectFirst:'请先连接或粘贴钱包',sendT:'在 Ink 上发送 ETH',sendP:'Kinetic 只准备请求，由你自己的钱包审核并签名。Kinetic 永不持有私钥。',toAddr:'收款地址 0x…',amountEth:'ETH 数量',sendBtn:'在我的钱包中审核',needInjected:'发送需要此浏览器中有注入式钱包。',swapT:'先研判，再兑换',swapP:'粘贴代币合约。Kinetic 先评分风险，再打开 Hookit 交易。',checkSwap:'先检查，再交易',openHookit:'在 Hookit 打开',txSent:'交易已从你的钱包发出',f5t:'自动弹跳积分',f5p:'连接一次即可。钱包活跃度、余额、研判与提醒会自动挖积分，面向 $KIN 分配。',tabBounce:'弹跳',bounceEyebrow:'自动弹跳 · 积分挖矿',pointsUnit:'积分',streakUnit:'天连签',bounceReady:'今日可领',bounceDone:'今日已领',claimToday:'领取今日积分',claimedBtn:'已领取 · 明天再来',bounceHint:'积分来自钱包活跃度、余额、研判与提醒。',earnDaily:'每日自动弹跳',earnDailyPts:'100+ 分',earnActivity:'Ink 活跃度 + 余额',earnActivityPts:'最高 100 分',earnVerdict:'研判检查',earnVerdictPts:'10 分 · 每日最多 3 次',earnAlert:'价格提醒',earnAlertPts:'15 分 · 每日最多 3 次',antiBot:'防机器人后端：IP、设备、钱包与 Telegram 限流。每个钱包、设备与 Telegram 账号每天限领一次。',allocationNote:'分配规则：快照时按你的积分占已公布积分池的比例分配。积分池规模尚未公布，这里不承诺分配数量。',level:'等级',nextLevel:'升到下一级',bounceEarned:'自动弹跳 +',bounceAlready:'今日已领取',bounceRate:'慢一点。已触发防机器人限流，请稍后再试。',bounceDown:'积分后端休息中，请稍后再试。',bounceNeedWallet:'连接或粘贴 Ink 钱包即可挖积分',bounceReduced:'已按网页费率计算。在 Telegram 内打开并验证后可享全额。'}};
Object.assign(I18N.en,{stateWatch:'Watch',stateRisky:'Risky',stateAvoid:'Avoid',wrongChain:'Switch wallet to Ink (57073) first',insufficient:'Amount above balance',cloneOther:'other same-ticker pools',verdictReasons:'Why this score',currentPrice:'now',addrPh:'0x… Ink address',caPh:'Paste Ink contract 0x…',alertCaPh:'Contract 0x…'});
Object.assign(I18N.zh,{stateWatch:'观察',stateRisky:'有风险',stateAvoid:'避开',wrongChain:'请先将钱包切换到 Ink (57073)',insufficient:'金额超过余额',cloneOther:'个其他同名池',verdictReasons:'评分理由',currentPrice:'现价',addrPh:'0x… Ink 地址',caPh:'粘贴 Ink 合约 0x…',alertCaPh:'合约 0x…'});
const t=k=>(I18N[lang]&&I18N[lang][k])||I18N.en[k]||k;
function applyLang(){
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  $$('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n)});
  $('#langEn').classList.toggle('on',lang==='en');$('#langZh').classList.toggle('on',lang==='zh');
  localStorage.setItem('kinetic_lang',lang);
  const u=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;
  if(u)$('#hello').textContent=t('hi')+', '+(u.first_name||'Kinetic');
  if(u)$('#tgNote').textContent=t('tgInside');
  if(!currentAddr){$('#addrLabel').textContent=t('noWallet');$('#balanceUsd').textContent=t('balHint')}
  else{$('#addrLabel').textContent=short(currentAddr)+' · Ink';$('#balanceUsd').textContent=ethUsd?('≈ '+fmtUsd(lastEth*ethUsd)+' · '+t('readOnlyView')):t('inkMainnet')}
  $('#addrInput').placeholder=t('addrPh');$('#caInput').placeholder=t('caPh');$('#alertCa').placeholder=t('alertCaPh');
  const demoBtn=$('#heroDemo [data-demo].on')||$('#heroDemo [data-demo]');
  if(demoBtn){$('#demoState').textContent=t('state'+demoBtn.dataset.state)}
  if(feedItems.length)renderTokens();
  if(feedLabel&&$('#feedState'))$('#feedState').textContent=feedLabel.k==='snapshot'?t('snapshot')+' '+new Date(feedLabel.at).toUTCString().slice(17,25)+' UTC':t(feedLabel.k);
  renderAlerts();
  renderBounce();
}
$('#langEn').onclick=()=>{lang='en';applyLang()};
$('#langZh').onclick=()=>{lang='zh';applyLang()};
const tg=window.Telegram&&window.Telegram.WebApp;
if(tg){try{tg.ready();tg.expand();if(tg.setHeaderColor)tg.setHeaderColor('#14101f');const u=tg.initDataUnsafe&&tg.initDataUnsafe.user;if(u){$('#hello').textContent=t('hi')+', '+(u.first_name||'Kinetic');$('#tgNote').textContent=t('tgInside');if(u.language_code&&u.language_code.startsWith('zh')&&!localStorage.getItem('kinetic_lang')){lang='zh'}}}catch(e){}}
Object.assign(I18N.en,{kinLive:'$KIN live on Hookit',kinSub:'Official contract. Verify this exact address before any swap. Clone Shield flags same-ticker copies.',kinSubMini:'Official Kinetic contract on Ink',kinLiveMini:'LIVE',kinCopy:'Copy CA',kinHookit:'Open Hookit ↗',kinCopyProfile:'Copy $KIN contract',kinCopied:'$KIN contract copied'});Object.assign(I18N.zh,{kinLive:'$KIN 已上线 Hookit · 官方合约',kinSub:'兑换前请核对这个确切合约。克隆防护会标记同名复制币。',kinSubMini:'Ink 上的 Kinetic 官方合约',kinLiveMini:'已上线',kinCopy:'复制合约',kinHookit:'打开 Hookit ↗',kinCopyProfile:'复制 $KIN 合约',kinCopied:'$KIN 合约已复制'});
const KIN_CA='0x92844dc569a7d26832c8882cf704E83Ef6C8B968';document.querySelectorAll('#copyKin,#copyKinProfile').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(KIN_CA);toast(t('kinCopied'))}catch(e){toast(KIN_CA)}}));
function toast(m){const el=$('#toast');el.textContent=m;el.classList.add('show');clearTimeout(el._h);el._h=setTimeout(()=>el.classList.remove('show'),3200);if(tg&&tg.HapticFeedback)try{tg.HapticFeedback.notificationOccurred('success')}catch(e){}}
function showEthPrice(){const c=$('#ethPrice');if(c&&ethUsd){c.hidden=false;c.textContent='ETH $'+Math.round(ethUsd).toLocaleString('en-US')}}
function fmtUsd(n){n=+n;if(!isFinite(n)||n<=0)return '$0';if(n>=1e6)return '$'+(n/1e6).toFixed(2)+'M';if(n>=1e5)return '$'+Math.round(n/1e3)+'k';if(n>=1e3)return '$'+(n/1e3).toFixed(1)+'k';if(n>=1)return '$'+n.toFixed(2);return '$'+n.toPrecision(3)}
function short(a){return a.slice(0,6)+'…'+a.slice(-4)}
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

async function rpc(method,params){const r=await fetch(RPC,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});const j=await r.json();if(j.error)throw new Error(j.error.message);return j.result}
async function showBalance(addr){
  currentAddr=addr;$('#addrLabel').textContent=short(addr)+' · Ink';
  const wei=BigInt(await rpc('eth_getBalance',[addr,'latest']));
  const eth=Number(wei)/1e18;lastEth=eth;
  const dec=eth<0.01?6:4;
  animateNumber($('#balance'),eth,v=>v.toFixed(dec)+' ETH',750);
  $('#balanceUsd').textContent=ethUsd?('≈ '+fmtUsd(eth*ethUsd)+' · '+t('readOnlyView')):t('inkMainnet');
  localStorage.setItem('kinetic_addr',addr);
  bounceSync(false);
}
async function ensureInk(){
  if(!window.ethereum)return false;
  try{
    const cid=await window.ethereum.request({method:'eth_chainId'});
    if(cid==='0xdef1')return true;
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
    try{const acc=await window.ethereum.request({method:'eth_requestAccounts'});await ensureInk();if(acc&&acc[0]){await showBalance(acc[0]);toast(t('connected'))}}
    catch(e){toast(t('declined'))}
  }else{$('#addrForm').hidden=false;$('#addrInput').focus();toast(t('noInjected'))}
}
$('#connectBtn').onclick=connect;$('#connectTop').onclick=connect;
$('#pasteBtn').onclick=async()=>{$('#addrForm').hidden=false;try{const clip=await navigator.clipboard.readText();const m=(clip||'').match(/0x[0-9a-fA-F]{40}/);if(m){$('#addrInput').value=m[0];$('#addrForm').requestSubmit();return}}catch(e){}$('#addrInput').focus()};
$('#addrForm').onsubmit=async e=>{e.preventDefault();const a=$('#addrInput').value.trim();if(!/^0x[0-9a-fA-F]{40}$/.test(a))return toast(t('validAddr'));try{await showBalance(a);toast(t('loaded'))}catch(err){toast(t('rpcDown'))}};
/* action sheets */
function openSheet(html){const w=$('#sheetWrap');clearTimeout(w._h);$('#sheetBody').innerHTML=html;w.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>w.classList.add('open')))}
function closeSheet(){const w=$('#sheetWrap');if(w.hidden)return;w.classList.remove('open');clearTimeout(w._h);w._h=setTimeout(()=>{w.hidden=true},REDUCED?0:290)}
$('#sheetX').onclick=closeSheet;
$('#sheetWrap').addEventListener('click',e=>{if(e.target.id==='sheetWrap')closeSheet()});
$$('.actions button').forEach(b=>b.onclick=()=>{
  const act=b.dataset.act;
  if(act==='check'){switchTab('verdict');$('#caInput').focus();return}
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
    $('#swapForm').onsubmit=e=>{e.preventDefault();const ca=$('#swapCa').value.trim().toLowerCase();if(!/^0x[0-9a-f]{40}$/.test(ca))return toast(t('validContract'));closeSheet();switchTab('verdict');$('#caInput').value=ca;$('#verdictForm').requestSubmit()};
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

function renderTokens(){
  const box=$('#tokenList');
  const list=feedItems.filter(x=>!EXCLUDE.has((x.symbol||'').toUpperCase())).slice(0,8);
  if(!list.length){box.innerHTML='<p class="micro">'+t('feedRestingMsg')+'</p>';return}
  box.innerHTML=list.map(x=>{
    const cls=x.status==='Watch'?'g':x.status==='Risky'?'a':'r';
    return `<button class="row" style="--i:${list.indexOf(x)}"><span class="tok">${esc((x.symbol||'?').slice(0,1))}${x.image?`<img src="${esc(imgUrl(x.image))}" alt="" loading="lazy" onerror="this.remove()">`:''}</span><span><b>${esc(rowTitle(x))}</b><span>${esc(rowSub(x))}</span></span><span class="amt"><span class="chip ${cls}">${x.score} ${t('state'+x.status)}</span><br><span class="${x.change24hPct>=0?'up':'dn'}">${fmtChange(x.change24hPct)}</span></span></button>`;
  }).join('');
  box.querySelectorAll('.row').forEach((el,i)=>el.onclick=()=>{switchTab('verdict');$('#caInput').value=list[i].contract;$('#verdictForm').requestSubmit()});
}
async function loadFeed(force){
  try{
    const cached=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');
    if(!force&&cached&&cached.items&&Date.now()-cached.at<CACHE_MS){feedItems=cleanFeed(cached.items);ethUsd=cached.ethUsd||0;showEthPrice();feedLabel={k:'snapshot',at:cached.at};$('#feedState').textContent=t('snapshot')+' '+new Date(cached.at).toUTCString().slice(17,25)+' UTC';renderTokens();checkAlerts();return}
    let items=null;
    try{const j=await fetchJsonT(API+'/feed',8000);if(j.ok&&j.pools&&j.pools.length){items=j.pools;ethUsd=j.ethUsd||ethUsd}}catch(e){}
    if(!items){
      const j=await fetchJsonT(GT+'/trending_pools?page=1&include=base_token',8000);const inc={};(j.included||[]).forEach(x=>inc[x.id]=x);
      pools=(j.data||[]).map(p=>({...p,_included:inc}));
      items=pools.map(p=>{const tk=tokenOf(p),v=scorePool(p),a=p.attributes;return{contract:tk.addr.toLowerCase(),symbol:tk.symbol,name:tk.name,image:tk.image,priceUsd:+a.base_token_price_usd||0,volume24hUsd:v.vol,depthUsd:v.reserve,trades24h:v.traders,change24hPct:+(a.price_change_percentage&&a.price_change_percentage.h24)||0,poolAgeDays:v.ageDays,score:v.s,status:v.status}});
      const q=pools[0]&&pools[0].attributes;ethUsd=q?+q.quote_token_price_usd||ethUsd:ethUsd;
    }
    feedItems=cleanFeed(items);showEthPrice();
    localStorage.setItem(CACHE_KEY,JSON.stringify({at:Date.now(),items:feedItems,ethUsd}));
    feedLabel={k:'liveSnap'};$('#feedState').textContent=t('liveSnap');
    renderTokens();checkAlerts();
    if(currentAddr)showBalance(currentAddr).catch(()=>{});
  }catch(e){
    try{const stale=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');
      if(stale&&stale.items&&stale.items.length){feedItems=cleanFeed(stale.items);ethUsd=stale.ethUsd||ethUsd;showEthPrice();
        feedLabel={k:'snapshot',at:stale.at};$('#feedState').textContent=t('snapshot')+' '+new Date(stale.at).toUTCString().slice(17,25)+' UTC';
        renderTokens();checkAlerts();return}
    }catch(e2){}
    feedLabel={k:'feedResting'};$('#feedState').textContent=t('feedResting');
    if(!feedItems.length)$('#tokenList').innerHTML='<p class="micro">'+t('feedRestingMsg')+'</p>';
  }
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
    <p><b>${t('verdictReasons')}</b><br>${(j.reasons||[]).map(r=>esc(translateReason(r))).join('<br>')}</p>
    <p>${t('riskNote')} ${esc(short(j.contract))} ${t('riskNote2')}</p>
    <div class="rowbtns" style="justify-content:flex-start">
      <button class="btn small" id="watchBtn">${t('watchAlert')}</button>
      <a class="btn ghost small" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.hookit.fun/token/${esc(j.contract)}">${t('openHookit')}</a>
      <a class="btn ghost small" style="text-decoration:none" target="_blank" rel="noopener" href="https://explorer.inkonchain.com/address/${esc(j.contract)}">Explorer</a>
    </div>`;
  $('#caInput').value=j.contract;
  animateScoreRing($('#verdictBox'),v.score||0,color);bounceAction('verdict',j.contract);
  const wb=$('#watchBtn');if(wb)wb.onclick=()=>{switchTab('alerts');$('#alertCa').value=j.contract;$('#alertPrice').value=(j.priceUsd||0).toPrecision(4);toast(t('setTarget'))};
}
function renderVerdict(p,tk){
  const v=scorePool(p),a=p.attributes;
  const twins=Math.max(0,feedItems.filter(x=>(x.symbol||'').toUpperCase()===(tk.symbol||'').toUpperCase()).length-1);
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
      <div>${t('f2t')}<span>${twins>0?twins+' '+t('cloneOther'):t('noTwin')}</span></div>
    </div>
    <p>${t('riskNote')} ${esc(short(tk.addr))} ${t('riskNote2')}</p>
    <div class="rowbtns" style="justify-content:flex-start">
      <button class="btn small" id="watchBtn">${t('watchAlert')}</button>
      <a class="btn ghost small" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.hookit.fun/token/${esc(tk.addr)}">${t('openHookit')}</a>
      <a class="btn ghost small" style="text-decoration:none" target="_blank" rel="noopener" href="https://explorer.inkonchain.com/address/${esc(tk.addr)}">Explorer</a>
    </div>`;
  $('#caInput').value=tk.addr;
  animateScoreRing($('#verdictBox'),v.s,color);bounceAction('verdict',tk.addr);
  const wb=$('#watchBtn');if(wb)wb.onclick=()=>{switchTab('alerts');$('#alertCa').value=tk.addr;$('#alertPrice').value=(+a.base_token_price_usd||0).toPrecision(4);toast(t('setTarget'))};
}
$('#verdictForm').onsubmit=async e=>{
  e.preventDefault();const ca=$('#caInput').value.trim().toLowerCase();
  if(!/^0x[0-9a-f]{40}$/.test(ca))return toast(t('validContract'));
  const btn=$('#verdictForm button[type=submit]');if(btn)btn.disabled=true;
  $('#verdictBox').innerHTML='<b>'+t('checking')+'</b><p>'+t('reading')+'</p>';
  try{
    const c=new AbortController();const tid=setTimeout(()=>c.abort(),12000);
    const ar=await fetch(API+'/agent/verdict',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({contract:ca}),signal:c.signal}).finally(()=>clearTimeout(tid));
    const aj=await ar.json().catch(()=>null);
    if(ar.status===429&&aj&&aj.error==='daily_limit'){
      $('#verdictBox').innerHTML='<b>'+(lang==='zh'?'今日研判次数已用完':'Daily verdict limit reached')+'</b><p>'
        +(lang==='zh'?'此 IP 今天已用 3 次研判。00:00 UTC 后解锁。':'This IP used 3 verdicts today. New contracts unlock after 00:00 UTC.')+'</p>';
      return;
    }
    if(aj&&aj.ok&&aj.symbol){renderAgentVerdict(aj);return}
    $('#verdictBox').innerHTML='<b>'+t('noPool')+'</b><p>'+t('noPoolMsg')+'</p>';
  }catch(err){
    $('#verdictBox').innerHTML='<b>'+t('noPool')+'</b><p>'+t('noPoolMsg')+'</p>';
  }finally{if(btn)btn.disabled=false}
};
let currentTab='discover';
function switchTab(name){
  if(name===currentTab&&!$('#tab-'+name).hidden)return;
  currentTab=name;
  $$('.tabs button,.dock button').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));const tb=$('.tabs');if(tb)tb.dataset.active=name;
  ['discover','verdict','bounce','alerts'].forEach(n=>$('#tab-'+n).hidden=n!==name);
  const pane=$('#tab-'+name);pane.classList.remove('pane-in');void pane.offsetWidth;pane.classList.add('pane-in');
  try{history.replaceState(null,'','#'+name)}catch(e){}
}
$$('.tabs button,.dock button').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
$('#alertBell').onclick=()=>switchTab('alerts');
const AKEY='kinetic_alerts_v1';
const getAlerts=()=>JSON.parse(localStorage.getItem(AKEY)||'[]');
const setAlerts=a=>{localStorage.setItem(AKEY,JSON.stringify(a));renderAlerts()};
function renderAlerts(){
  const a=getAlerts();const bc=$('#bellCount');bc.hidden=!a.length;bc.textContent=a.length;
  $('#alertList').innerHTML=a.length?a.map((x,i)=>`<div class="row" style="cursor:default"><span class="tok">◎</span><span><b>${esc(short(x.ca))}</b><span>${x.dir==='above'?t('risesAbove'):t('fallsBelow')} ${fmtUsd(x.price)}${x.lastPrice?' · '+t('currentPrice')+' '+fmtUsd(x.lastPrice):''}${x.hit?' · '+t('triggered'):''}</span></span><span class="amt"><button class="del" data-i="${i}">${t('del')}</button></span></div>`).join(''):'<p class="micro">'+t('noAlerts')+'</p>';
  $$('#alertList .del').forEach(b=>b.onclick=()=>{const a=getAlerts();a.splice(+b.dataset.i,1);setAlerts(a)});
}
$('#alertForm').onsubmit=e=>{
  e.preventDefault();const ca=$('#alertCa').value.trim().toLowerCase(),price=parseFloat($('#alertPrice').value);
  if(!/^0x[0-9a-f]{40}$/.test(ca)||!(price>0))return toast(t('addContractPrice'));
  const a=getAlerts();a.push({ca,dir:$('#alertDir').value,price,hit:false});setAlerts(a);toast(t('alertSaved'));bounceAction('alert',ca);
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
      /* price via GeckoTerminal only: verdict quota is 3/day per IP */
      if(!price){try{const r=await fetch(`${GT}/tokens/${x.ca}`,{headers:{accept:'application/json'}});const j=await r.json();price=+(j.data&&j.data.attributes&&j.data.attributes.price_usd)||0}catch(e){}}
      if(price&&price!==x.lastPrice){x.lastPrice=price;changed=true}
      if(price&&(x.dir==='above'?price>=x.price:price<=x.price)){
        x.hit=true;changed=true;toast(t('alertHit')+': '+short(x.ca)+' '+t('now')+' '+fmtUsd(price));
        if('Notification' in window&&Notification.permission==='granted')new Notification('Kinetic Wallet',{body:short(x.ca)+' '+fmtUsd(price),icon:'/img/logo-v25.png'});
      }
    }catch(e){}
  }
  if(changed)setAlerts(a);
}
applyLang();
const saved=localStorage.getItem('kinetic_addr');
loadFeed(false).then(()=>{if(saved&&/^0x[0-9a-fA-F]{40}$/.test(saved))showBalance(saved).catch(()=>{})});


/* Auto Bounce farming: server-authoritative points, anti-bot rate limits on backend */
function deviceId(){
  let id=localStorage.getItem('kinetic_device');
  if(!id){id=(crypto.randomUUID?crypto.randomUUID():'d'+Date.now()+Math.random().toString(36).slice(2));localStorage.setItem('kinetic_device',id)}
  return id;
}
function fingerprint(){
  return [navigator.userAgent,navigator.language,screen.width+'x'+screen.height,
    Intl.DateTimeFormat().resolvedOptions().timeZone||'',navigator.hardwareConcurrency||''].join('|');
}
function bouncePayload(extra){
  const u=tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user;
  return Object.assign({deviceId:deviceId(),fingerprint:fingerprint(),wallet:currentAddr||'',
    telegramInitData:(tg&&tg.initData)||'',telegramUserId:u?String(u.id):''},extra||{});
}
async function bounceApi(path,extra){
  const r=await fetch(API+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(bouncePayload(extra))});
  const j=await r.json().catch(()=>({ok:false}));
  return {status:r.status,j};
}
function bounceLevel(points){return Math.floor(Math.sqrt(Math.max(0,points)/250))+1}
function renderBounce(){
  const ptsEl=$('#bouncePoints');if(!ptsEl)return;
  animateNumber(ptsEl,bounce.points||0,v=>Math.round(v).toLocaleString(lang==='zh'?'zh-CN':'en-US'),700);
  $('#bounceStreak').textContent=bounce.streak||0;
  const lv=bounceLevel(bounce.points||0);
  $('#bounceLevel').textContent=t('level')+' · '+lv;
  $('#bounceState').textContent=bounce.claimedToday?t('bounceDone'):t('bounceReady');
  const cur=Math.pow(lv-1,2)*250,next=Math.pow(lv,2)*250;
  const pct=Math.min(100,Math.max(0,((bounce.points||0)-cur)/(next-cur)*100));
  $('#bounceBarFill').style.width=pct+'%';
  $('#bounceNext').textContent=Math.max(0,next-(bounce.points||0)).toLocaleString()+' '+t('pointsUnit')+' '+t('nextLevel');
  const btn=$('#bounceClaim');
  btn.disabled=!!bounce.claimedToday;
  btn.querySelector('span').textContent=bounce.claimedToday?t('claimedBtn'):t('claimToday');
  $('#bounceHint').textContent=currentAddr?t('bounceHint'):t('bounceNeedWallet');
}
async function bounceSync(announce){
  try{
    const {status,j}=await bounceApi('/bounce/state');
    if(j&&j.ok){bounce=j;renderBounce()}
    else if(announce)toast(status===429?t('bounceRate'):t('bounceDown'));
  }catch(e){if(announce)toast(t('bounceDown'))}
}
async function bounceClaim(){
  if(!currentAddr){toast(t('bounceNeedWallet'));$('#addrForm').hidden=false;$('#addrInput').focus();return}
  const btn=$('#bounceClaim');btn.disabled=true;
  try{
    const {status,j}=await bounceApi('/bounce/claim');
    if(j&&j.ok){
      bounce=j;renderBounce();
      if(j.earned>0){toast(t('bounceEarned')+j.earned+' '+t('pointsUnit'));if(j.breakdown&&j.breakdown.reduced)setTimeout(()=>toast(t('bounceReduced')),3400)}
      else toast(t('bounceAlready'));
    }else if(status===429){toast(t('bounceRate'));btn.disabled=false}
    else if(status===409){toast(t('bounceAlready'));bounceSync(false)}
    else{toast(t('bounceDown'));btn.disabled=false}
  }catch(e){toast(t('bounceDown'));btn.disabled=false}
}
async function bounceAction(action,contract){
  if(!currentAddr||!bounce.claimedToday)return;
  try{
    const {j}=await bounceApi('/bounce/action',{action,contract});
    if(j&&j.ok){bounce=j;renderBounce();if(j.earned>0)toast(t('bounceEarned')+j.earned+' '+t('pointsUnit'))}
  }catch(e){}
}
const bounceClaimBtn=$('#bounceClaim');if(bounceClaimBtn)bounceClaimBtn.onclick=bounceClaim;
const bounceCoin=$('#bounceCoin');if(bounceCoin)bounceCoin.onclick=()=>{if(tg&&tg.HapticFeedback)try{tg.HapticFeedback.impactOccurred('medium')}catch(e){}bounceClaim()};
$$('.feat,[data-go]').forEach(el=>el.addEventListener('click',()=>{
  const go=el.dataset.go;if(!go)return;
  switchTab(go);
  if(window.innerWidth<921)$('#wallet').scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'start'});
  if(go==='bounce')bounceSync(false);
}));
bounceSync(false);
if(['discover','verdict','bounce','alerts'].includes((location.hash||'').slice(1)))switchTab(location.hash.slice(1));

const copyMiniAppBtn=document.querySelector('#copyMiniApp');if(copyMiniAppBtn)copyMiniAppBtn.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('https://t.me/KineticWalletHQ_bot');toast(t('tgCopied'))}catch(e){toast('https://t.me/KineticWalletHQ_bot')}});

/* v9 bands */
$$('[data-go]').forEach(b=>{if(b.classList.contains('bandcta'))b.onclick=()=>{switchTab(b.dataset.go);document.querySelector('.phone').scrollIntoView({behavior:'smooth',block:'center'})}});
const cm=$('#copyMcp');if(cm)cm.onclick=async()=>{try{await navigator.clipboard.writeText('https://kinetic-api.houseartbase.workers.dev/mcp');toast(t('agCopied'))}catch(e){toast('https://kinetic-api.houseartbase.workers.dev/mcp')}};
const revealEls=$$('.band,.feat,.tgcta,.store,.getpanel,.secgrid>div,.steps>div');
if('IntersectionObserver' in window&&!REDUCED){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  revealEls.forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--i',i%4);io.observe(el)});
  setTimeout(()=>revealEls.forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight*1.4)el.classList.add('in')}),1200);addEventListener('scroll',()=>revealEls.forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*.94)el.classList.add('in')}),{passive:true});
}else{revealEls.forEach(el=>el.classList.add('in'))}

/* v11 hero verdict demo */
(function(){const bar=$('#demoBar'),score=$('#demoScore'),state=$('#demoState'),note=$('#demoNote');if(!bar)return;
function setDemo(btn){$$('#heroDemo [data-demo]').forEach(b=>b.classList.toggle('on',b===btn));const v=+btn.dataset.demo;
animateNumber(score,v,x=>String(Math.round(x)),560);
state.classList.add('swap');note.classList.add('swap');
setTimeout(()=>{state.textContent=t('state'+btn.dataset.state);note.textContent=t(btn.dataset.note);note.dataset.i18n=btn.dataset.note;state.classList.remove('swap');note.classList.remove('swap')},REDUCED?0:150);
bar.style.width=v+'%';bar.dataset.tone=v>=75?'good':v>=40?'mid':'bad';state.dataset.tone=bar.dataset.tone}
$$('#heroDemo [data-demo]').forEach(b=>b.onclick=()=>setDemo(b));setDemo($('#heroDemo [data-demo]'));})();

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
if(vf19)vf19.addEventListener('submit',()=>saveRecent(($('#caInput').value||'').trim().toLowerCase()),true);
(function(){
  const box=$('#verdictBox');if(!box||!window.MutationObserver)return;
  new MutationObserver(()=>{
    if(box.querySelector('.score')&&!box.querySelector('.copysum')){
      const b=document.createElement('button');b.type='button';b.className='copysum';b.textContent=t('copySummary');
      b.onclick=async()=>{const ca=($('#caInput').value||'').trim();const txt=box.innerText.replace(/\n{3,}/g,'\n\n').trim()+'\nCA: '+ca+'\nkineticwallet.fun';
        try{await navigator.clipboard.writeText(txt);toast(t('summaryCopied'))}catch(e){toast(txt.slice(0,120))}};
      box.appendChild(b);
    }
  }).observe(box,{childList:true});
})();

function renderTokens(){
  const box=$('#tokenList');if(!box)return;
  const list=sortedFeed().slice(0,8);
  if(!list.length){box.innerHTML='<p class="micro">'+(sortMode==='watch'?t('noWatch'):t('feedRestingMsg'))+'</p>';renderLiveStrip();return}
  box.innerHTML=list.map((x,i)=>{
    const cls=x.status==='Watch'?'g':x.status==='Risky'?'a':'r';
    return `<div class="row" role="button" tabindex="0" style="--i:${i}"><span class="tok">${esc((x.symbol||'?').slice(0,1))}${x.image?`<img src="${esc(imgUrl(x.image))}" alt="" loading="lazy" onerror="this.remove()">`:''}</span><span><b>${esc(rowTitle(x))}</b><span>${esc(rowSub(x))}</span></span><span class="amt"><span class="chip ${cls}">${x.score} ${t('state'+x.status)}</span><br><span class="${x.change24hPct>=0?'up':'dn'}">${fmtChange(x.change24hPct)}</span></span>${starBtn(x)}</div>`;
  }).join('');
  box.querySelectorAll('.row').forEach((el,i)=>{const go=()=>{switchTab('verdict');$('#caInput').value=list[i].contract;$('#verdictForm').requestSubmit()};el.onclick=go;el.onkeydown=e=>{if(e.key==='Enter')go()}});
  bindStars(box);renderLiveStrip();renderRecent();
}
function renderLiveStrip(){
  const strip=$('#liveStrip'),items=$('#liveItems');if(!strip||!items)return;
  const top=dedupeRows(feedItems.filter(x=>!EXCLUDE.has((x.symbol||'').toUpperCase())).slice().sort((a,b)=>(b.volume24hUsd||0)-(a.volume24hUsd||0)),true).slice(0,3);
  if(!top.length){strip.hidden=true;return}
  strip.hidden=false;
  items.innerHTML=top.map(x=>`<button type="button" data-ca="${esc(x.contract)}"><b>$${esc(x.symbol)}</b><span>${x.score} ${t('state'+x.status)}</span><span class="${x.change24hPct>=0?'up':'dn'}">${fmtChange(x.change24hPct)}</span></button>`).join('');
  items.querySelectorAll('button').forEach(b=>b.onclick=()=>{switchTab('verdict');$('#caInput').value=b.dataset.ca;$('#verdictForm').requestSubmit();$('#wallet').scrollIntoView({behavior:REDUCED?'auto':'smooth'})});
}
(function(){
  const bar=$('#stickyCta');if(!bar)return;
  let dismissed=sessionStorage.getItem('kinetic_sticky_off')==='1';
  const onScroll=()=>{bar.hidden=dismissed;bar.classList.toggle('show',!dismissed&&scrollY>620)};
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  $('#stickyClose').onclick=()=>{dismissed=true;sessionStorage.setItem('kinetic_sticky_off','1');bar.classList.remove('show');bar.hidden=true};
})();
applyLang();if(feedItems.length)renderTokens();renderRecent();

/* v30 web feed refresh */
Object.assign(I18N.en,{refreshFeed:'Refresh',refreshingFeed:'Refreshing feed'});
Object.assign(I18N.zh,{refreshFeed:'刷新',refreshingFeed:'正在刷新行情'});
(function(){const b=$('#feedRefresh');if(!b)return;
  b.onclick=async()=>{b.disabled=true;b.classList.add('spin');toast(t('refreshingFeed'));
    try{await loadFeed(true)}finally{b.disabled=false;b.classList.remove('spin')}};
})();

/* v31 channel copy */
Object.assign(I18N.en,{tgChannel:'Telegram channel',channelSub:'Product updates and alerts'});
Object.assign(I18N.zh,{tgChannel:'Telegram 频道',channelSub:'产品更新与提醒'});


/* ===== v33 smooth UX layer ===== */
(function(){
  document.body.classList.add('ready');
  var rail=document.createElement('div');rail.id='scrollRail';rail.setAttribute('aria-hidden','true');
  document.body.appendChild(rail);
  var top=document.querySelector('.top'), ticking=false;
  function onScroll(){
    var max=document.documentElement.scrollHeight-innerHeight;
    rail.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';
    if(top)top.classList.toggle('scrolled',scrollY>24);
    ticking=false;
  }
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();
  document.querySelectorAll('img').forEach(function(im){im.decoding='async'});
  addEventListener('keydown',function(e){
    if(e.key==='Escape'){closeSheet();return}
    var tag=(e.target&&e.target.tagName)||'';
    if(e.key==='/'&&tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT'){
      e.preventDefault();switchTab('verdict');
      var w=document.querySelector('#wallet');if(w)w.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'});
      setTimeout(function(){var c=$('#caInput');if(c)c.focus({preventScroll:true})},REDUCED?0:420);
    }
  });
  var prefetch=function(){var l=document.createElement('link');l.rel='prefetch';l.href='/app';document.head.appendChild(l)};
  if('requestIdleCallback' in window)requestIdleCallback(prefetch,{timeout:4000});else setTimeout(prefetch,2500);
})();
