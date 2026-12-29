/* Kinetic v54 front door: single Open App CTA, Products as text link. Video backdrop from v53: language + calm interactive video backdrop.
   Pointer parallax + gentle playback-rate response; pauses offscreen,
   on hidden tab, reduced motion, or data saver. Read-only. */
(function(){
"use strict";
function $(s){return document.querySelector(s)}
var ZH={brandSub:"Ink 钱包",navProducts:"产品",navHolder:"持有者",navDocs:"文档",eyebrow:"网页 + TELEGRAM 已上线 · 移动应用即将推出",h1a:"会自己",h1b:"检查的钱。",sub:"Ink 钱包，先判断再签名。只读、非托管，私钥永远属于你。",openApp:"打开 App",products:"查看产品"};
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

var front=$(".front"),bg=$(".frontbg"),video=$("#frontVideo");
if(!front||!bg||!video)return;
var calm=window.matchMedia("(prefers-reduced-motion: reduce)").matches||
  (navigator.connection&&navigator.connection.saveData);
if(calm){video.removeAttribute("autoplay");video.pause();return}
var tx=0,ty=0,cx=0,cy=0,rate=1,targetRate=1,lastMove=0,raf=null,visible=true;
function frame(){
  cx+=(tx-cx)*0.045;cy+=(ty-cy)*0.045;
  rate+=(targetRate-rate)*0.04;
  if(Math.abs(rate-video.playbackRate)>0.01)video.playbackRate=rate;
  bg.style.setProperty("--vx",(-cx*14).toFixed(2)+"px");
  bg.style.setProperty("--vy",(-cy*10).toFixed(2)+"px");
  bg.style.setProperty("--mx",(50+cx*36).toFixed(1)+"%");
  bg.style.setProperty("--my",(42+cy*30).toFixed(1)+"%");
  if(performance.now()-lastMove>900)targetRate=1;
  if(Math.abs(tx-cx)>0.001||Math.abs(ty-cy)>0.001||Math.abs(targetRate-rate)>0.005){
    raf=requestAnimationFrame(frame);
  }else raf=null;
}
function kick(){if(!raf&&visible)raf=requestAnimationFrame(frame)}
front.addEventListener("pointermove",function(e){
  var r=front.getBoundingClientRect();
  tx=((e.clientX-r.left)/r.width-0.5)*2;
  ty=((e.clientY-r.top)/r.height-0.5)*2;
  targetRate=1+Math.min(0.22,Math.abs(tx)*0.14);
  lastMove=performance.now();kick();
},{passive:true});
front.addEventListener("pointerleave",function(){tx=0;ty=0;targetRate=1;kick()});
function sync(){
  if(visible&&!document.hidden){var p=video.play();if(p)p.catch(function(){})}
  else video.pause();
}
if("IntersectionObserver" in window){
  new IntersectionObserver(function(en){visible=en[0].isIntersecting;sync()},{threshold:0.05}).observe(front);
}
document.addEventListener("visibilitychange",sync);
sync();
})();
