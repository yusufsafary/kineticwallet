/* Kinetic cookie consent v25 */
(function(){
"use strict";
var KEY='kinetic_cookie_consent_v1';
var T={
en:{text:'Kinetic uses essential cookies and local storage to make this site work. With your consent, Kinetic may also use non-essential cookies to improve your experience and analyze site traffic. By clicking \u201cAccept,\u201d you agree to cookie use as described in our ',policy:'Cookie Policy',text2:'. You can change your cookie settings at any time by clicking \u201cPreferences.\u201d',accept:'Accept',prefs:'Preferences',title:'Cookie preferences',essential:'Essential',essentialP:'Required for wallet view, language, alerts, watchlist, and security. Always on.',analytics:'Analytics',analyticsP:'Optional traffic measurement that helps improve Kinetic. Off unless you allow it.',save:'Save preferences',reject:'Reject non-essential',settings:'Cookie settings',saved:'Cookie choice saved'},
zh:{text:'Kinetic 使用必要的 Cookie 与本地存储来让本站正常运行。经你同意，Kinetic 也可能使用非必要 Cookie 来改善体验并分析站点流量。点击\u201c接受\u201d即表示你同意按我们的',policy:'Cookie 政策',text2:'使用 Cookie。你可以随时点击\u201c偏好设置\u201d更改 Cookie 设置。',accept:'接受',prefs:'偏好设置',title:'Cookie 偏好设置',essential:'必要',essentialP:'钱包视图、语言、提醒、关注列表与安全所必需，始终开启。',analytics:'分析',analyticsP:'可选的流量统计，帮助改进 Kinetic。未经允许默认关闭。',save:'保存偏好',reject:'拒绝非必要',settings:'Cookie 设置',saved:'Cookie 选择已保存'}};
function lang(){var q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='zh')return q;var s=null;try{s=localStorage.getItem('kinetic_lang')}catch(e){}if(s==='en'||s==='zh')return s;return (navigator.language||'').indexOf('zh')===0?'zh':'en'}
function read(){try{var v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&typeof v==='object'?v:null}catch(e){return null}}
function save(analytics){var v={essential:true,analytics:!!analytics,version:1,at:new Date().toISOString()};try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}
document.cookie='kinetic_consent='+(analytics?'all':'essential')+'; Max-Age=15552000; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
window.dispatchEvent(new CustomEvent('kinetic:consent',{detail:v}));return v}
var banner,panel,analyticsOn=false;
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function closeAll(){if(banner)banner.remove();if(panel)panel.remove();banner=panel=null;document.body.classList.remove('cookie-open')}
function showBanner(){closeAll();var t=T[lang()];
banner=el('section','cookiebar');banner.setAttribute('role','region');banner.setAttribute('aria-label',t.title);
var p=el('p','cookiebar-text');p.appendChild(document.createTextNode(t.text));
var a=el('a','cookiebar-link',t.policy);a.href='/privacy#cookies';p.appendChild(a);p.appendChild(document.createTextNode(t.text2));
var btns=el('div','cookiebar-btns');
var acc=el('button','cookie-accept',t.accept);acc.type='button';
acc.onclick=function(){save(true);closeAll()};
var pre=el('button','cookie-prefs',t.prefs);pre.type='button';
pre.onclick=function(){showPrefs()};
btns.appendChild(acc);btns.appendChild(pre);banner.appendChild(p);banner.appendChild(btns);
document.body.appendChild(banner);document.body.classList.add('cookie-open');
requestAnimationFrame(function(){banner.classList.add('show')})}
function showPrefs(){var t=T[lang()];var cur=read();analyticsOn=cur?!!cur.analytics:false;
if(panel)panel.remove();
panel=el('div','cookiepanel-wrap');
var card=el('section','cookiepanel');card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label',t.title);
card.appendChild(el('h2','cookiepanel-title',t.title));
function row(name,desc,on,disabled,onToggle){var r=el('div','cookierow');var tx=el('div','cookierow-tx');
tx.appendChild(el('b','',name));tx.appendChild(el('p','',desc));r.appendChild(tx);
var sw=el('button','cookieswitch'+(on?' on':''));sw.type='button';sw.setAttribute('role','switch');sw.setAttribute('aria-checked',on?'true':'false');sw.setAttribute('aria-label',name);
if(disabled){sw.disabled=true}else{sw.onclick=function(){onToggle();sw.classList.toggle('on',analyticsOn);sw.setAttribute('aria-checked',analyticsOn?'true':'false')}}
sw.appendChild(el('i'));r.appendChild(sw);return r}
card.appendChild(row(t.essential,t.essentialP,true,true,null));
card.appendChild(row(t.analytics,t.analyticsP,analyticsOn,false,function(){analyticsOn=!analyticsOn}));
var btns=el('div','cookiebar-btns');
var sv=el('button','cookie-accept',t.save);sv.type='button';sv.onclick=function(){save(analyticsOn);closeAll()};
var rj=el('button','cookie-prefs',t.reject);rj.type='button';rj.onclick=function(){save(false);closeAll()};
btns.appendChild(sv);btns.appendChild(rj);card.appendChild(btns);
panel.appendChild(card);document.body.appendChild(panel);
panel.addEventListener('click',function(e){if(e.target===panel){panel.remove();panel=null;if(!read()&&!banner)showBanner()}});
requestAnimationFrame(function(){panel.classList.add('show')})}
function footerLink(){var cols=document.querySelectorAll('footer .fcol');var legal=null;
cols.forEach(function(c){var b=c.querySelector('b');if(b&&/Legal|法律/.test(b.textContent))legal=c});
if(!legal||legal.querySelector('.cookie-settings-link'))return;
var a=el('a','cookie-settings-link',T[lang()].settings);a.href='#cookies';
a.onclick=function(e){e.preventDefault();showPrefs()};legal.appendChild(a)}
function refreshLang(){var link=document.querySelector('.cookie-settings-link');if(link)link.textContent=T[lang()].settings;
if(banner)showBanner();else if(panel)showPrefs()}
document.addEventListener('DOMContentLoaded',function(){footerLink();if(!read())showBanner();
['langEn','langZh'].forEach(function(id){var b=document.getElementById(id);if(b)b.addEventListener('click',function(){setTimeout(refreshLang,0)})})});
window.KineticCookies={get:read,open:function(){showPrefs()},reset:function(){try{localStorage.removeItem(KEY)}catch(e){}showBanner()}};
})();
