// overrides38.js — 2026-12-17 — Homepage fixes (Manar, live on call Dec 17, 2026).
// (1) Remove every empty X / "not included" row from the homepage value stack — the stack
//     shows green-check included rows only, no empty rows left behind.
// (2) Remove the entire "Included / Not included" legend line.
// (3) Remove the whole "Free Two-Page Concept Summary" card (pricing table + explained article).
// (4) Price card: "SAT Math Academy" big, "(self-paced)" small underneath; the
//     "Starting at $49" block is left exactly as it is; the plan line drops
//     "(about $25/month)"; the card's "Get notified" button becomes "Join".
// (5) Bottom CTA becomes "Take the free assessment and claim your free two-page guide."
// (6) Sticky bottom bar right button becomes "Join the Academy".
// Join buttons: renamed as briefed. Their Academy-app destination is pending — the
// Academy app has no public URL yet (being set up separately as
// academy.outscoremath.com). The buttons keep their current destination until then.
// Additive override layer only. Never edit earlier layers.
(function(){
"use strict";
try{ if(window.top!==window.self) return; }catch(e){ return; }
if(window.__OS38) return;
window.__OS38=true;
var ACADEMY_URL=null; // Set when academy.outscoremath.com is live.
var XRE=/[✗✕×]/;
var SYMRE=/[✓✗✕×›‹⌄⌃\s]/g;
function txt(el){ return (el&&el.textContent)||""; }
function inDialog(el){
  var a=el;
  while(a){
    if(a.getAttribute && (a.getAttribute("role")==="dialog"||a.getAttribute("aria-modal")==="true")) return true;
    var t=(a.tagName||"").toLowerCase();
    if(t==="header"||t==="nav"||t==="footer") return true;
    a=a.parentElement;
  }
  return false;
}
function stackScopes(){
  var out=[];
  function add(el){ if(el && out.indexOf(el)<0) out.push(el); }
  var hs=document.querySelectorAll("h1,h2,h3");
  for(var i=0;i<hs.length;i++){
    var h=hs[i];
    if(/What's included/i.test(txt(h))) add(h.closest("section,article,div")||document.body);
    if(/SAT Math Academy \(self-paced\)/i.test(txt(h))) add(h.closest("article,section,div")||document.body);
  }
  var tbl=document.querySelector("table");
  if(tbl) add(tbl.closest("section,article,div")||tbl.parentElement);
  if(!out.length) add(document.body);
  return out;
}
function removeEmptyXRows(){
  var scopes=stackScopes();
  for(var s=0;s<scopes.length;s++){
    var rows=scopes[s].querySelectorAll("li,tr,button,[role='button']");
    for(var i=0;i<rows.length;i++){
      var r=rows[i];
      if(!r.isConnected||inDialog(r)) continue;
      var raw=txt(r);
      var stripped=raw.replace(SYMRE,"");
      if(stripped.length===0 && (XRE.test(raw)||r.querySelector("svg"))){
        var wrap=r.closest("li,tr")||r;
        if(wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }
    }
  }
}
function removeLegend(){
  var els=document.querySelectorAll("p,div,span,li");
  for(var i=0;i<els.length;i++){
    var el=els[i];
    var t=txt(el).trim();
    if(t.length<70 && /Included/i.test(t) && /Not included/i.test(t)){
      if(el.parentNode) el.parentNode.removeChild(el);
    }
  }
}
function removeFreeCard(){
  var hs=document.querySelectorAll("h1,h2,h3");
  for(var i=0;i<hs.length;i++){
    var h=hs[i];
    if(txt(h).trim().toLowerCase()==="free two-page concept summary"){
      var th=h.closest("th");
      var art=h.closest("article");
      var target=th||art||h.closest("section,div");
      if(target && target.parentNode) target.parentNode.removeChild(target);
    }
  }
}
function fixPriceCard(){
  var hs=document.querySelectorAll("h1,h2,h3");
  for(var i=0;i<hs.length;i++){
    var h=hs[i];
    if(/SAT Math Academy \(self-paced\)/i.test(txt(h))){
      if(h.getAttribute("data-os38")) continue;
      h.setAttribute("data-os38","1");
      h.textContent="SAT Math Academy";
      var nx=h.nextSibling;
      if(!(nx && nx.nodeType===1 && /\(self-paced\)/i.test(txt(nx)))){
        var sub=document.createElement("div");
        sub.textContent="(self-paced)";
        sub.style.fontSize="14px";
        sub.style.fontWeight="400";
        sub.style.marginTop="2px";
        h.parentNode.insertBefore(sub,h.nextSibling);
      }
    }
  }
  var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null);
  var nodes=[];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  for(var j=0;j<nodes.length;j++){
    var n=nodes[j];
    if(n.nodeValue && /\(about \$25\/month\)/i.test(n.nodeValue)){
      n.nodeValue=n.nodeValue.replace(/\(about \$25\/month\)/i,"").replace(/\s+/g," ").trim();
    }
  }
  var btns=document.querySelectorAll("a,button");
  for(var k=0;k<btns.length;k++){
    var b=btns[k];
    if(/^\s*Get notified\s*$/i.test(txt(b))){
      b.textContent="Join";
      if(ACADEMY_URL) b.setAttribute("href",ACADEMY_URL);
    }
  }
}
function inStickyBar(el){
  var a=el;
  while(a){
    var pos="";
    try{ pos=getComputedStyle(a).position; }catch(e){}
    if(pos==="fixed"||pos==="sticky") return true;
    a=a.parentElement;
  }
  return false;
}
function fixBottomCta(){
  var links=document.querySelectorAll("a,button");
  for(var i=0;i<links.length;i++){
    var a=links[i];
    var t=txt(a);
    if(/Take the free SAT Math Assessment and claim your free two-page summary/i.test(t)){
      a.textContent="Take the free assessment and claim your free two-page guide.";
    }
    if(/^\s*Reserve your spot in SAT Math Academy\s*$/i.test(t) && inStickyBar(a)){
      a.textContent="Join the Academy";
      if(ACADEMY_URL) a.setAttribute("href",ACADEMY_URL);
    }
  }
}
function run(){
  try{ removeEmptyXRows(); }catch(e){}
  try{ removeLegend(); }catch(e){}
  try{ removeFreeCard(); }catch(e){}
  try{ fixPriceCard(); }catch(e){}
  try{ fixBottomCta(); }catch(e){}
}
function init(){
  run();
  try{
    var mo=new MutationObserver(function(){ run(); });
    mo.observe(document.body,{childList:true,subtree:true});
  }catch(e){}
  setInterval(run,1500);
}
if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",init);
}else{ init(); }
window.__OS38={version:"2026-12-17",run:run};
})();
