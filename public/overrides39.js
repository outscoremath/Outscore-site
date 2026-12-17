// overrides39.js — 2026-12-17 — TEMPORARY diagnostic badge for the checkout layers.
// Reports whether __OS35/__OS36/__OS37/__OS38 exist, whether #root and the join/desmos
// pages exist, any error from calling __OS37.openJoin, and whether overrides35.js and
// overrides37.js parse (via new Function). Reports the fetched file length and, on a
// parse error, bisects the file by top-level function to name the failing one. Also
// tests the raw GitHub copy of overrides35.js to tell whether the live file differs.
// Additive layer only. Remove after diagnosis (delete this file and its index.html tag).
(function(){
"use strict";
try{if(window.top!==window.self)return;}catch(e){return;}
if(window.__OS39)return;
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
if(window.__OS37&&window.__OS37.openJoin){window.__OS37.openJoin();msg+=" openJoin:ok";}
else{msg+=" openJoin:missing";}
}catch(e){msg+=" openJoin:ERROR "+(e&&e.message?e.message:e);}
msg+=" | "+state();
show(msg);
}
function bisect(t){
var a=t.indexOf("(function(){");
var b=t.lastIndexOf("})();");
var body=(a>=0&&b>a)?t.slice(a+12,b):t;
var lines=body.split("\n");
var items=[];var cur="";var curName="head";
for(var i=0;i<lines.length;i++){
var ln=lines[i];
var m=/^function\s+([A-Za-z0-9_$]+)/.exec(ln);
if(m&&cur){items.push({name:curName,code:cur});cur=ln;curName=m[1];}
else{cur+=(cur?"\n":"")+ln;}
}
if(cur)items.push({name:curName,code:cur});
var bad=[];
for(var j=0;j<items.length;j++){
try{new Function(items[j].code);}
catch(e){bad.push(items[j].name+": "+(e&&e.message?e.message:e));}
}
return "items:"+items.length+(bad.length?(" BAD ["+bad.join(" ;; ")+"]"):" all-ok");
}
function checkParse(url,label){
fetch(url).then(function(r){return r.text();}).then(function(t){
var info=label+" len:"+t.length+" head:"+t.slice(0,25).replace(/\s+/g," ")+" tail:"+t.slice(-25).replace(/\s+/g," ");
try{new Function(t);showParse(info+" parse OK");}
catch(e){showParse(info+" PARSE ERROR: "+(e&&e.message?e.message:e)+" | "+bisect(t));}
}).catch(function(){showParse(label+": fetch failed");});
}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",function(){setTimeout(run,1200);setTimeout(function(){checkParse("/overrides35.js","OS35");checkParse("/overrides37.js","OS37");checkParse("https://raw.githubusercontent.com/outscoremath/Outscore-site/main/public/overrides35.js","OS35raw");},1500);});}
else{setTimeout(run,1200);setTimeout(function(){checkParse("/overrides35.js","OS35");checkParse("/overrides37.js","OS37");checkParse("https://raw.githubusercontent.com/outscoremath/Outscore-site/main/public/overrides35.js","OS35raw");},1500);}
setInterval(run,4000);
})();
