/* Kinetic v39 UPGRADE: buyback tracker, sweep tracker, holder checker, reveal countdown. Read-only. */
(function(){
"use strict";
var RPC="https://rpc-gel.inkonchain.com";
var PASS="0x41B345FE51462cC44CbcE4e43761bd3F8bB81AA1";
var KIN="0x92844dc569a7d26832c8882cf704E83Ef6C8B968";
var CREATOR="0x4C2D46CD837f6609a3CC06231DfAF9850cE2Fc3c";
var REVEAL=Date.parse("2026-12-29T13:00:00Z");
function $(s){return document.querySelector(s)}
function fmt(n,d){return Number(n).toLocaleString("en-US",{maximumFractionDigits:d==null?0:d,minimumFractionDigits:d==null?0:d})}
function set(id,v){var e=document.getElementById(id);if(e)e.textContent=v}
async function rpc(method,params){var r=await fetch(RPC,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:method,params:params})});var j=await r.json();if(j.error)throw new Error(j.error.message);return j.result}
function call(to,data){return rpc("eth_call",[{to:to,data:data},"latest"])}
function balData(a){return "0x70a08231"+a.toLowerCase().replace("0x","").padStart(64,"0")}
function big(hex){try{return BigInt(hex)}catch(e){return 0n}}
async function live(){
 try{
  var supply=big(await call(PASS,"0x18160ddd"));
  set("upMinted",fmt(Number(supply))+" / 2,222");
  var bar=$("#upMintBar");if(bar)bar.style.width=Math.min(100,Number(supply)/2222*100)+"%";
  var kin=big(await call(KIN,balData(CREATOR)));
  set("upCreatorKin",fmt(Number(kin/1000000000000000000n))+" $KIN");
 }catch(e){}
 try{
  var r=await fetch("https://api.opensea.io/api/v2/collections/kinetic-bounce-utility-pass/stats",{headers:{accept:"application/json"}});
  var j=await r.json(),t=j.total||{};
  if(t.num_owners!=null)set("upHolders",fmt(t.num_owners));
  if(t.floor_price!=null)set("upFloor",Number(t.floor_price).toFixed(5).replace(/0+$/,"").replace(/\.$/,"")+" ETH");
  if(t.volume!=null)set("upVolume",Number(t.volume).toFixed(5)+" ETH");
  if(t.sales!=null)set("upSales",fmt(t.sales));
  set("upSweepState","live · OpenSea");
 }catch(e){set("upSweepState","OpenSea resting")}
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
 var a=($("#upHolderInput").value||"").trim();
 var title=$("#upHolderTitle"),note=$("#upHolderNote"),badge=$("#upHolderBadge");
 if(!/^0x[0-9a-fA-F]{40}$/.test(a)){title.textContent="Paste a valid Ink wallet";note.textContent="Address format: 0x plus 40 hex characters.";badge.textContent="CHECK";badge.className="upbadge off";return}
 title.textContent="Checking Ink…";note.textContent=a;badge.textContent="…";
 try{
  var pass=big(await call(PASS,balData(a)));
  var kin=big(await call(KIN,balData(a)));
  var kinN=Number(kin/1000000000000000000n);
  document.querySelectorAll(".upperk").forEach(function(el){el.classList.toggle("on",pass>0n)});
  if(pass>0n){
   title.textContent="Pass holder · "+fmt(Number(pass))+" pass"+(pass>1n?"es":"");
   note.textContent=a+" · "+fmt(kinN)+" $KIN · holder lane active: Auto Bounce priority, wider Verdict quota, premium alerts, holder badge.";
   badge.textContent="HOLDER ●";badge.className="upbadge";
  }else{
   title.textContent="No Pass at this wallet";
   note.textContent=a+" · "+fmt(kinN)+" $KIN · Pass access opens holder lane. Secondary market stays open on OpenSea.";
   badge.textContent="NO PASS";badge.className="upbadge off";
  }
  try{localStorage.setItem("kinetic_holder_wallet",a)}catch(e){}
 }catch(e){title.textContent="Ink RPC resting";note.textContent="Try again in a moment. No funds move during a check.";badge.textContent="RETRY";badge.className="upbadge off"}
});
try{var saved=localStorage.getItem("kinetic_holder_wallet");if(saved&&$("#upHolderInput"))$("#upHolderInput").value=saved}catch(e){}
tick();setInterval(tick,1000);live();setInterval(live,60000);
})();
