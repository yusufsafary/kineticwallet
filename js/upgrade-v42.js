/* Kinetic v42 UPGRADE: buyback tracker (6 stages), Pass market, holder checker, reveal countdown. Read-only. */
(function(){
"use strict";
var RPC="https://rpc-gel.inkonchain.com";
var PASS="0x41B345FE51462cC44CbcE4e43761bd3F8bB81AA1";
var KIN="0x92844dc569a7d26832c8882cf704E83Ef6C8B968";
var CREATOR="0x4C2D46CD837f6609a3CC06231DfAF9850cE2Fc3c";
var REVEAL=Date.parse("2026-12-29T13:00:00Z");
function $(s){return document.querySelector(s)}
function fmt(n){return Number(n).toLocaleString("en-US",{maximumFractionDigits:0})}
function set(id,v){var e=document.getElementById(id);if(e)e.textContent=v}
async function rpc(method,params){
  var ctl=("AbortController" in window)?new AbortController():null;
  var timer=ctl?setTimeout(function(){ctl.abort()},12000):null;
  try{
    var r=await fetch(RPC,{method:"POST",headers:{"content-type":"application/json"},
      body:JSON.stringify({jsonrpc:"2.0",id:1,method:method,params:params}),
      signal:ctl?ctl.signal:undefined});
    var j=await r.json();
    if(j.error)throw new Error(j.error.message||"rpc");
    return j.result;
  }finally{if(timer)clearTimeout(timer)}
}
function call(to,data){return rpc("eth_call",[{to:to,data:data},"latest"])}
function balData(a){return "0x70a08231"+a.toLowerCase().replace("0x","").padStart(64,"0")}
function big(hex){try{return BigInt(hex)}catch(e){return 0n}}
function whole(wei){return Number(wei/1000000000000000000n)}
async function live(){
  try{
    var res=await Promise.all([call(PASS,"0x18160ddd"),call(KIN,balData(CREATOR))]);
    var supply=big(res[0]);
    set("upMinted",fmt(Number(supply))+" / 2,222");
    var bar=$("#upMintBar");if(bar)bar.style.width=Math.min(100,Number(supply)/2222*100)+"%";
    set("upCreatorKin",fmt(whole(big(res[1])))+" $KIN");
  }catch(e){/* keep last honest static values */}
  try{
    var r=await fetch("https://api.opensea.io/api/v2/collections/kinetic-bounce-utility-pass/stats",{headers:{accept:"application/json"}});
    if(!r.ok)throw new Error("os "+r.status);
    var j=await r.json(),t=j.total||{};
    if(t.num_owners!=null)set("upHolders",fmt(t.num_owners));
    if(t.floor_price!=null)set("upFloor",Number(t.floor_price).toFixed(5).replace(/0+$/,"").replace(/\.$/,"")+" ETH");
    if(t.volume!=null)set("upVolume",Number(t.volume).toFixed(5)+" ETH");
    if(t.sales!=null)set("upSales",fmt(t.sales));
    set("upMarketState","live · OpenSea");
  }catch(e){set("upMarketState","OpenSea syncing")}
}
function tick(){
  var ms=Math.max(0,REVEAL-Date.now()),s=Math.floor(ms/1000);
  set("upCdD",String(Math.floor(s/86400)).padStart(2,"0"));
  set("upCdH",String(Math.floor(s%86400/3600)).padStart(2,"0"));
  set("upCdM",String(Math.floor(s%3600/60)).padStart(2,"0"));
  set("upCdS",String(s%60).padStart(2,"0"));
  if(ms===0)set("upRevealNote","Reveal window open. Refresh OpenSea metadata.");
}
var form=$("#upHolderForm");
if(form)form.addEventListener("submit",async function(ev){
  ev.preventDefault();
  var input=$("#upHolderInput"),btn=form.querySelector("button[type=submit],button");
  var a=(input.value||"").trim();
  var title=$("#upHolderTitle"),note=$("#upHolderNote"),badge=$("#upHolderBadge");
  function show(t,n,b,cls){title.textContent=t;note.textContent=n;badge.textContent=b;badge.className="upbadge"+(cls?" "+cls:"")}
  if(!/^0x[0-9a-fA-F]{40}$/.test(a)){
    show("Paste a valid Ink wallet","Address format: 0x plus 40 hex characters.","CHECK","off");
    input.focus();return;
  }
  var label=btn?btn.textContent:"";
  if(btn){btn.disabled=true;btn.textContent="Checking…"}
  show("Checking Ink…",a,"…","off");
  try{
    var res=await Promise.all([call(PASS,balData(a)),call(KIN,balData(a))]);
    var pass=big(res[0]),kinN=whole(big(res[1]));
    document.querySelectorAll(".upperk").forEach(function(el){el.classList.toggle("on",pass>0n)});
    if(pass>0n){
      show("Pass holder · "+fmt(Number(pass))+" pass"+(pass>1n?"es":""),
        a+" · "+fmt(kinN)+" $KIN · holder lane active: Auto Bounce priority, wider Verdict quota, premium alerts, holder badge.",
        "HOLDER ●","");
    }else{
      show("No Pass at this wallet",
        a+" · "+fmt(kinN)+" $KIN · Pass access opens holder lane. Secondary market stays open on OpenSea.",
        "NO PASS","off");
    }
    try{localStorage.setItem("kinetic_holder_wallet",a)}catch(e){}
  }catch(e){
    show("Ink RPC syncing","Try again in a moment. No funds move during a check.","RETRY","off");
  }finally{
    if(btn){btn.disabled=false;btn.textContent=label}
  }
});
try{
  var saved=localStorage.getItem("kinetic_holder_wallet");
  if(saved&&$("#upHolderInput"))$("#upHolderInput").value=saved;
}catch(e){}
tick();setInterval(tick,1000);
live();setInterval(live,60000);
})();
