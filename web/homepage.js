"use strict";
// SPEC RS103: the home page's own behaviour (scroll reveals, copy buttons). Search and results live in app.js.
(function(){
  var $=function(id){ return document.getElementById(id); }, still=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
  // prices come from pro-core.js, so the page can never show a price the checkout does not have
  if(typeof proConfig==="function"&&typeof proButtons==="function"){
    var p=proButtons(proConfig(),location.hostname);
    if(p.on){ $("home-pro-offer").hidden=false; $("home-pro-price").textContent=p.month.price; }
  }
  document.querySelectorAll("[data-focus-search]").forEach(function(b){ b.addEventListener("click",function(){
    if(window.__lenis) window.__lenis.scrollTo(0); else window.scrollTo({top:0,behavior:still?"auto":"smooth"});
    $("q").focus({preventScroll:true}); }); });
  document.querySelectorAll('a[href="#how"]').forEach(function(a){ a.addEventListener("click",function(e){ e.preventDefault();
    if(document.body.classList.contains("has-results")&&typeof resetAllNow==="function") resetAllNow();
    var t=$("how"); if(window.__lenis) window.__lenis.scrollTo(t,{offset:-24}); else t.scrollIntoView({behavior:still?"auto":"smooth"}); }); });
  document.querySelectorAll("[data-launch]").forEach(function(b){ b.addEventListener("click",function(){ if(window.__launch) window.__launch.open(null); }); });
  var copy=$("copy-agent-setup");
  if(copy) copy.addEventListener("click",function(){ var s=$("agent-copy-status"), label=copy.textContent;
    function say(t){ copy.textContent=t; s.textContent=t; setTimeout(function(){ copy.textContent=label; },1800); }
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText($("ccCmd").textContent).then(function(){ say("Copied"); },function(){ say("Select the lines to copy"); });
    else say("Select the lines to copy"); });

  // each part of the story arrives once, in the order it is told (Motion, transform and opacity only)
  var M=window.Motion; if(still||!M||!M.inView||!M.animate) return;
  var ease=[.22,1,.36,1];
  function rise(els,o){ o=o||{}; els=[].slice.call(els); els.forEach(function(e){ e.style.opacity="0"; });
    return function(){ els.forEach(function(e,i){ M.animate(e,{opacity:[0,1],transform:["translateY("+(o.y||18)+"px)","translateY(0px)"]},{duration:.5,delay:(o.delay||0)+i*(o.gap||.07),ease:ease})
      .then(function(){ e.style.opacity=""; e.style.transform=""; }); }); }; }
  function when(el,plays,amount){ if(!el) return; if(el.getBoundingClientRect().top<innerHeight*.9){ plays.forEach(function(f){ f(); }); return; }
    M.inView(el,function(){ plays.forEach(function(f){ f(); }); },{amount:amount||.3}); }
  var ask=document.querySelector(".bd-ask"), chk=document.querySelector(".bd-check"), plan=document.querySelector(".bd-plan");
  when(ask,[rise(ask.querySelectorAll("mark"),{y:8,gap:.16,delay:.15}),rise(ask.querySelectorAll("img"),{y:40,delay:.1})]);
  when(chk,[rise(chk.querySelectorAll(".pick-list li"),{gap:.16}),rise(chk.querySelectorAll(".pick-list em"),{y:0,delay:.75})]);
  when(plan,[rise(plan.querySelectorAll(".bp-p p"),{y:10,gap:.12}),rise(plan.querySelectorAll("img"),{y:40,delay:.2})]);
  var la=document.querySelector(".launch"); if(la) M.scroll(M.animate(la.querySelector("img"),{transform:["translateX(-60px)","translateX(24px)"]},{ease:"linear"}),{target:la,offset:["start end","end start"]});
})();
