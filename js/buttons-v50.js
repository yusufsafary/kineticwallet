/* Kinetic v50: pointer sheen on buttons, scroll reveal, copy success morph. */
(function(){
"use strict";
var reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var SEL=".btn,.kinactions button,.kinactions a,.chanpill,.xpill,.upcta a,.bandcta,.bandlink,.docnav a,#connectTop,.wlsubmit,.claimbtn,.upform button";
if(!reduced&&window.PointerEvent){
 document.addEventListener("pointermove",function(e){
  var t=e.target.closest?e.target.closest(SEL):null;if(!t)return;
  var r=t.getBoundingClientRect();
  t.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");
  t.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");
 },{passive:true});
}
/* copy buttons flash a check, then restore label */
["copyKin","copyMcp","copyMiniApp"].forEach(function(id){
 var b=document.getElementById(id);if(!b)return;
 b.addEventListener("click",function(){
  var old=b.textContent;b.classList.add("copied");b.textContent="Copied ✓";
  setTimeout(function(){b.classList.remove("copied");b.textContent=old},1600);
 });
});
/* scroll reveal for bands / cards / rows below fold */
if(!reduced&&"IntersectionObserver" in window){
 var els=document.querySelectorAll(".feat,.upband .upin,.quietcol,.getpanel,.upcard,.upperk,.wlcard,.page h2,.footgrid,.phone");
 var io=new IntersectionObserver(function(es){
  es.forEach(function(en){if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}});
 },{threshold:.12,rootMargin:"0px 0px -6% 0px"});
 els.forEach(function(el,i){el.classList.add("rv");el.style.transitionDelay=(Math.min(i%4,3)*70)+"ms";io.observe(el)});
}
})();
