"use strict";
// SPEC RS103: the home page's own behaviour (scroll reveals, copy buttons). Search and results live in app.js.
(function(){
  var $=function(id){ return document.getElementById(id); }, still=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
  document.querySelectorAll("[data-focus-search]").forEach(function(b){ b.addEventListener("click",function(){
    if(window.__lenis) window.__lenis.scrollTo(0); else window.scrollTo({top:0,behavior:still?"auto":"smooth"});
    $("q").focus({preventScroll:true}); }); });
  document.querySelectorAll('a[href="#how"]').forEach(function(a){ a.addEventListener("click",function(e){ e.preventDefault();
    if(document.body.classList.contains("has-results")&&typeof resetAllNow==="function") resetAllNow();
    var t=$("tour"), gap=Math.max(0,(innerHeight-t.offsetHeight)/2);   // the film in the middle of the screen
    if(window.__lenis) window.__lenis.scrollTo(t,{offset:-gap,duration:1.2,easing:function(x){ return 1-Math.pow(1-x,4); }}); else t.scrollIntoView({block:"center",behavior:still?"auto":"smooth"}); }); });
  document.querySelectorAll("[data-launch]").forEach(function(b){ b.addEventListener("click",function(){ if(window.__launch) window.__launch.open(null); }); });
  var copy=$("copy-agent-setup");
  if(copy) copy.addEventListener("click",function(){ var s=$("agent-copy-status"), label=copy.textContent;
    function say(t){ copy.textContent=t; s.textContent=t; setTimeout(function(){ copy.textContent=label; },1800); }
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText($("ccCmd").textContent).then(function(){ say("Copied"); },function(){ say("Select the lines to copy"); });
    else say("Select the lines to copy"); });

  // the walkthrough: plays muted while it is in view, never by itself under reduced motion or data saver; the button always stops it
  var vid=$("tourVid"), vb=$("tourBtn"), held=still||!!(navigator.connection&&navigator.connection.saveData);
  if(vid&&vb){
    // three cuts of one film, so its words stay readable: phones, tablets and small laptops, and the full desktop width
    var cuts=[["(max-width:640px)","tour-phone"],["(max-width:1240px)","tour-mid"]], V="?v=9ec30f9829", cut=function(){ var n="tour"; cuts.some(function(c){ return matchMedia(c[0]).matches&&(n=c[1]); });
      if(vid.getAttribute("src")===n+".mp4"+V) return; var at=vid.currentTime||0, on=!vid.paused; vid.poster=n+".webp"+V; vid.src=n+".mp4"+V; if(at) vid.currentTime=at; if(on) vid.play().catch(function(){}); };
    cut(); cuts.forEach(function(c){ matchMedia(c[0]).addEventListener("change",cut); });
    var label=function(){ vb.textContent=vid.paused?(vid.currentTime?"Play":"Watch it work"):"Pause"; $("tour").classList.toggle("on",!vid.paused); };
    var play=function(){ var p=vid.play(); if(p) p.catch(label); };
    ["play","pause","ended"].forEach(function(e){ vid.addEventListener(e,label); });
    // the line beside Leo follows the film: [second it starts, what it says]
    var LINES=[[0,"Leo finds free code that fits"],[4,"He reads the licence for you"],[8.5,"Fill in the parts you still need"],[13.5,"Send the plan to your own AI"],[18.5,"Set it up with free guides"],[23,"Or start from a finished design"],[26.95,"Now say what you want to build"]];
    var line=$("tourLine"), said=0;
    vid.addEventListener("timeupdate",function(){ var n=0; LINES.forEach(function(l,i){ if(vid.currentTime>=l[0]-.12) n=i; }); if(n===said) return; said=n;
      var A=!still&&window.Motion&&window.Motion.animate; if(!A){ line.textContent=LINES[n][1]; return; }
      A(line,{opacity:0,transform:"translateY(-10px)"},{duration:.16,ease:"easeIn"}).then(function(){ line.textContent=LINES[said][1];
        A(line,{opacity:[0,1],transform:["translateY(14px)","translateY(0px)"]},{type:"spring",visualDuration:.45,bounce:0}); }); });
    var flip=function(){ if(vid.paused){ held=false; play(); } else { held=true; vid.pause(); } };
    vb.addEventListener("click",flip); vid.addEventListener("click",flip);
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ var on=es[es.length-1].isIntersecting;
      if(on&&!held) play(); else if(!on&&!vid.paused) vid.pause(); },{threshold:.3}).observe(vid);
    if(!held) window.addEventListener("scroll",function(){ if(vid.preload==="none") vid.preload="auto"; },{once:true,passive:true});   // ready before it is reached
  }

  // Leo moves once he is loaded: a wave, then the magnifying glass. The still is the clip's first frame, so nothing jumps. He
  // acts again when he comes back into view. Apple's browsers cannot show this clip's see-through background: they keep the still.
  var leo=$("heroLeo");
  if(leo&&!held&&!/Apple/.test(navigator.vendor)&&window.IntersectionObserver) window.addEventListener("load",function(){
    var v=document.createElement("video"); v.muted=true; v.playsInline=true; v.preload="auto"; v.src="leo/hello.webm"; v.className="turn"; v.style.opacity="0"; leo.appendChild(v);
    v.addEventListener("playing",function(){ var on=function(){ v.style.opacity=""; leo.querySelector("img").style.opacity="0"; }; if(v.requestVideoFrameCallback) v.requestVideoFrameCallback(on); else on(); },{once:true});
    setTimeout(function(){ new IntersectionObserver(function(es){ if(es[es.length-1].isIntersecting){ var p=v.play(); if(p) p.catch(function(){}); } else v.pause(); },{threshold:.4}).observe(leo); },900); });

  // RS106: one feel for the whole page. Motion's springs with no bounce, transform and opacity only, each part once, in the order it is told
  var M=window.Motion; if(still||!M||!M.inView||!M.animate) return;
  var soft={type:"spring",visualDuration:.65,bounce:0};
  function rise(els,o){ o=o||{}; els=[].slice.call(els); els.forEach(function(e){ e.style.opacity="0"; });
    return function(){ els.forEach(function(e,i){ var y=o.y==null?26:o.y;
      M.animate(e,{opacity:[0,1],transform:["translateY("+y+"px)","translateY(0px)"]},Object.assign({delay:(o.delay||0)+i*(o.gap||.07)},soft))
        .then(function(){ e.style.opacity=""; e.style.transform=""; }); }); }; }
  function when(el,plays,amount){ if(!el) return; var go=function(){ plays.forEach(function(f){ f(); }); };
    if(el.getBoundingClientRect().top<innerHeight*.9) go(); else M.inView(el,go,{amount:amount||.18}); }
  var all=function(s,r){ return (r||document).querySelectorAll(s); };
  [[".how","h2"],[".trend",".trend-h>*"],[".tools",".tools-t>*,.term"],[".launch","div>*"],[".price",">*"],[".faq","h2,details"]].forEach(function(p){
    var s=document.querySelector(p[0]); if(s) when(p[0]===".how"?s.querySelector("h2"):s,[rise(all(p[1][0]===">"?":scope"+p[1]:p[1],s))]); });
  [].forEach.call(all(".bd"),function(card){ var more={"bd-ask":[["mark",{y:8,gap:.14,delay:.25}],[".heard li",{y:14,gap:.1,delay:.3}]],"bd-check":[[".pick-list li",{gap:.12,delay:.12}],[".pick-list em",{y:0,delay:.8}]],
    "bd-plan":[[".bp-p p",{y:12,gap:.1,delay:.15}]]}[card.classList[1]]||[];
    when(card,[rise([card],{y:36})].concat(more.map(function(m){ return rise(all(m[0],card),m[1]); }))); });
  when(document.querySelector(".foot-in"),[rise(all(".foot-in>*"),{y:16})],.1);

  // tied to the scroll itself: the words fall back as the film comes up
  var tie=function(el,frames,o){ if(el) M.scroll(M.animate(el,frames,{ease:"linear"}),o); };
  if(matchMedia("(min-width:861px)").matches){
    tie(document.querySelector(".hero-copy"),{transform:["translateY(0px)","translateY(-28px)"],opacity:[1,0]},{target:document.querySelector(".hero"),offset:["start start","end start"]});
  }
})();
