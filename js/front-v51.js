/* Kinetic v51 front door: language + copy CA only. Tracker lives on Products. Read-only. */
(function(){
"use strict";
var CA="0x92844dc569a7d26832c8882cf704E83Ef6C8B968";
function $(s){return document.querySelector(s)}
var toastEl=$("#toast"),toastTimer=null;
function toast(m){if(!toastEl)return;toastEl.textContent=m;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){toastEl.classList.remove("show")},2600)}
var ZH={brandSub:"Ink 钱包",navProducts:"产品",navHolder:"持有者",navDocs:"文档",eyebrow:"网页 + TELEGRAM 已上线 · 移动应用即将推出",h1a:"会自己",h1b:"检查的钱。",sub:"Ink 钱包，先判断再签名。只读、非托管，私钥永远属于你。",openApp:"打开 App",products:"查看产品",kinLive:"$KIN 已在 Hookit 上线",kinCopy:"复制 CA",kinHookit:"打开 Hookit ↗",copied:"CA 已复制"};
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
})();
