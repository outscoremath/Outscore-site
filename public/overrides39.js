// overrides39.js — 2026-12-17 — TEMPORARY diagnostic badge for the checkout layers.
// Reports whether __OS35/__OS36/__OS37/__OS38 exist, whether #root and the join/desmos
// pages exist, any error from calling __OS37.openJoin, and whether overrides35.js and
// overrides37.js parse (via new Function). Additive layer only.
// Remove after diagnosis (delete this file and its index.html tag).
(function(){
"use strict";
try{ if(window.top!==window.self) return; }catch(e){ return; }
if(window.__OS39) return;
window.__OS39=true;
function state(){
  var s="path:"+window.location.pathname;
  s+=" OS35:"+typeof window.__OS35;
  s+=" OS36:"+typeof window.__OS36;
  s+=" OS37:"+typeof window.__OS37;
  s+=" OS38:"+typeof window.__OS38;
  s+=" root:"+(document.getElementById("root")?"yes":"no");
  s+=" join:"+(document.getElementById("os-join")?"yes":"no");
  s+=" desmos:"+(document.querySelector(".os-desmos")?"yes":"no");
  return s;
}
function show(msg){
  var b=document.getElementById("os39-badge");
  if(!b){
    b=document.createElement("div");
    b.id="os39-badge";
    b.style.cssText="position:fixed;left:8px;bottom:8px;z-index:999999;background:#000;color:#ffe;font:12px/1.5 monospace;padding:8px 10px;border-radius:8px;max-width:94vw;white-space:pre-wrap;";
    document.body.appendChild(b);
  }
  b.textContent=msg;
}
function showParse(msg){
  var b=document.getElementById("os39-parse");
  if(!b){
    b=document.createElement("div");
    b.id="os39-parse";
    b.style.cssText="position:fixed;left:8px;bottom:110px;z-index:999999;background:#300;color:#fff;font:12px/1.5 monospace;padding:8px 10px;border-radius:8px;max-width:94vw;white-space:pre-wrap;";
    document.body.appendChild(b);
  }
  b.textContent=(b.textContent ? b.textContent+" | " : "")+msg;
}
function run(){
  var msg=state();
  try{
    if(window.__OS37 && window.__OS37.openJoin){ window.__OS37.openJoin(); msg+=" openJoin:ok"; }
    else { msg+=" openJoin:missing"; }
  }catch(e){ msg+=" openJoin:ERROR "+(e && e.message ? e.message : e); }
  msg+=" | "+state();
  show(msg);
}
function checkParse(url,label){
  fetch(url).then(function(r){ return r.text(); }).then(function(t){
    try{ new Function(t); showParse(label+": parse OK"); }
    catch(e){ showParse(label+": PARSE ERROR: "+(e && e.message ? e.message : e)); }
  }).catch(function(){ showParse(label+": fetch failed"); });
}
if(document.readyState==="loading"){ document.addEventListener("DOMContentLoaded",function(){ setTimeout(run,1200); setTimeout(function(){ checkParse("/overrides35.js","OS35"); checkParse("/overrides37.js","OS37"); },1500); }); }
else { setTimeout(run,1200); setTimeout(function(){ checkParse("/overrides35.js","OS35"); checkParse("/overrides37.js","OS37"); },1500); }
setInterval(run,4000);
})();
