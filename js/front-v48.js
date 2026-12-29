/* Kinetic v48 front door: language, copy CA, live tracker ringkas, reveal countdown. Read-only. */
(function(){
"use strict";
var CA="0x92844dc569a7d26832c8882cf704E83Ef6C8B968";
var RPC="https://rpc-gel.inkonchain.com";
var PASS="0x41B345FE51462cC44CbcE4e43761bd3F8bB81AA1";
var CREATOR="0x4C2D46CD837f6609a3CC06231DfAF9850cE2Fc3c";
var REVEAL=Date.parse("2026-12-29T13:00:00Z");
function $(s){return document.querySelector(s)}
function set(id,v){var e=document.getElementById(id);if(e)e.textContent=v}
function fmt(n){return Number(n).toLocaleString("en-US",{maximumFractionDigits:0})}
var toastEl=$("#toast"),toastTimer=null;
function toast(m){if(!toastEl)return;toastEl.textContent=m;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){toastEl.classList.remove("show")},2600)}
var ZH={brandSub:"Ink 钱包",navProducts:"产品",navHolder:"持有者",navDocs:"文档",eyebrow:"网页 + TELEGRAM 已上线 · 移动应用即将推出",h1a:"会自己",h1b:"检查的钱。",sub:"Ink 钱包，先判断再签名。只读、非托管，私钥永远属于你。",openApp:"打开 App",products:"查看产品",kinLive:"$KIN 已在 Hookit 上线",kinCopy:"复制 CA",kinHookit:"打开 Hookit ↗",trBuyback:"回购总额",trCreator:"创作者持有",trPass:"Pass 铸造",trPassSub:"已售罄 · 公开 FCFS",trMarket:"持有者 · 地板价",trReveal:"揭晓 · 12月29日 13:00 UTC",trRevealSub:"铸造后 24 小时",linkUpgrade:"回购阶段 ↗",linkHolder:"持有者页面 ↗",linkDocs:"文档 ↗",copied:"CA 已复制"};
var EN={};
document.querySelectorAll("[data-i18n]").forEach(function(el){EN[el.dataset.i18n]=el.textContent});
function lang(zh){
  document.querySelectorAll("[data-i18n]").forEach(function(el){
    var k=el.dataset.i18n;el.textContent=zh?(ZH[k]||EN[k]):EN[k];
  });
  document.documentElement.lang=zh?"zh-CN":"en";
  var en=$("#langEn"),z=$("#langZh");
  if(en)en.classList.toggle("on",!zh);if(z)z.classList.toggle("on",zh);
  try{localStorage.setItem("kinetic_lang",zh?"zh":"en")}catch(e){}
}
var enB=$("#langEn"),zhB=$("#langZh");
if(enB)enB.addEventListener("click",function(){lang(false)});
if(zhB)zhB.addEventListener("click",function(){lang(true)});
try{if(localStorage.getItem("kinetic_lang")==="zh"||/[?&]lang=zh/.test(location.search))lang(true)}catch(e){}
var copy=$("#copyKin");
if(copy)copy.addEventListener("click",async function(){
  try{await navigator.clipboard.writeText(CA);toast(document.documentElement.lang==="zh-CN"?ZH.copied:"CA copied")}
  catch(e){toast(CA)}
});
async function rpc(method,params){
  var ctl=("AbortController" in window)?new AbortController():null;
  var timer=ctl?setTimeout(function(){ctl.abort()},12000):null;
  try{
    var r=await fetch(RPC,{method:"POST",headers:{"content-type":"application/json"},
      body:JSON.stringify({jsonrpc:"2.0",id:1,method:method,params:params}),
      signal:ctl?ctl.signal:undefined});
    var j=await r.json();if(j.error)throw new Error("rpc");return j.result;
  }finally{if(timer)clearTimeout(timer)}
}
function call(to,data){return rpc("eth_call",[{to:to,data:data},"latest"])}
function balData(a){return "0x70a08231"+a.toLowerCase().replace("0x","").padStart(64,"0")}
function big(h){try{return BigInt(h)}catch(e){return 0n}}
async function live(){
  try{
    var res=await Promise.all([call(PASS,"0x18160ddd"),call(CA,balData(CREATOR))]);
    set("upMinted",fmt(Number(big(res[0])))+" / 2,222");
    set("upCreatorKin",fmt(Number(big(res[1])/1000000000000000000n))+" $KIN");
  }catch(e){}
  try{
    var r=await fetch("https://api.opensea.io/api/v2/collections/kinetic-bounce-utility-pass/stats",{headers:{accept:"application/json"}});
    if(!r.ok)throw new Error("os");
    var t=(await r.json()).total||{};
    if(t.num_owners!=null)set("upHolders",fmt(t.num_owners));
    if(t.floor_price!=null)set("upFloor",Number(t.floor_price).toFixed(5).replace(/0+$/,"").replace(/\.$/,"")+" ETH");
    set("upMarketState","live · OpenSea");
  }catch(e){set("upMarketState","OpenSea")}
}
function tick(){
  var ms=Math.max(0,REVEAL-Date.now()),s=Math.floor(ms/1000);
  set("upCdD",String(Math.floor(s/86400)).padStart(2,"0"));
  set("upCdH",String(Math.floor(s%86400/3600)).padStart(2,"0"));
  set("upCdM",String(Math.floor(s%3600/60)).padStart(2,"0"));
  set("upCdS",String(s%60).padStart(2,"0"));
  if(ms===0)set("upRevealNote","Reveal window open.");
}
tick();setInterval(tick,1000);live();setInterval(live,60000);
})();
