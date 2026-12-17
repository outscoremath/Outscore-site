// overrides40.js — 2026-12-17 — Re-hide the non-Academy tiers and DELETE the empty/workshop stack rows.
// The public site shows ONLY the Academy. Two different treatments, per the owner's rulings:
// (1) Packages tier cards (12 Weeks of Live Workshops, One Year Gold Mastery) and the
// comparison-table non-Academy columns stay HIDDEN-not-deleted (reversible override-layer
// hide, display:none, nothing deleted) — the standing switch rule. A container is NEVER
// hidden if it also holds the Academy waitlist or the $49 Academy price (same protection
// as overrides21.js), so the Academy price card can never be hidden by this layer.
// (2) The empty stack rows (an X + chevron with NO label) whose expandable detail says
// "every workshop..." are DELETED from the rendered page entirely (row AND its expandable
// content removed from the DOM), per the owner's Dec 17, 2026 ruling: "those lines should
// be completely deleted." The stack keeps only the real included rows (green checks).
// This layer was needed because the Dec 17 checkout layers resurrected the tiers and the
// empty rows (a React re-render restores hidden/removed nodes); it re-applies continuously
// via MutationObserver + interval so a re-render cannot bring them back.
// Additive layer only. Nothing in earlier layers or source is edited or deleted.
(function(){
"use strict";
try{ if(window.top!==window.self) return; }catch(e){ return; }
if(window.__OS40) return;
window.__OS40=true;
var TIER_RE=/one year gold|12 weeks/i;
var PRICE_RE=/\$1,999|\$649/;
var WS_RE=/workshop/i;
var SYM_RE=/[\u2713\u2717\u2715\u00d7\u203a\u2039\u2304\u2303\s]/g;
var X_RE=/[\u2717\u2715\u00d7]/;
function isProtected(el){
var t=el.textContent||"";
return t.indexOf("Reserve your spot in SAT Math Academy")!==-1 || t.indexOf("$49")!==-1;
}
function inDialog(el){
var n=el;
while(n){
if(n.tagName==="HEADER"||n.tagName==="NAV"||n.tagName==="FOOTER") return true;
if(n.getAttribute && (n.getAttribute("role")==="dialog"||n.getAttribute("aria-modal")==="true")) return true;
n=n.parentElement;
}
return false;
}
function inStack(el){
var n=el;
while(n && n!==document.body){
if(n.tagName==="TABLE") return true;
if((n.tagName==="SECTION"||n.tagName==="ARTICLE"||n.tagName==="DIV") && /what'?s included/i.test(n.textContent||"") && (n.textContent||"").length<5000) return true;
n=n.parentElement;
}
return false;
}
function stripSym(s){ return (s||"").replace(SYM_RE,""); }
function mentionsWorkshop(el){
if(WS_RE.test(el.textContent||"")) return true;
var ctrl=el.getAttribute && el.getAttribute("aria-controls");
if(ctrl){
var p=document.getElementById(ctrl);
if(p && WS_RE.test(p.textContent||"")) return true;
}
var sib=el.nextElementSibling;
if(sib && WS_RE.test(sib.textContent||"")) return true;
return false;
}
function deleteEmptyWorkshopRows(){
var cands=document.querySelectorAll("li,tr,button,[role='button']");
for(var i=0;i<cands.length;i++){
var el=cands[i];
if(inDialog(el)) continue;
if(!inStack(el)) continue;
var empty=stripSym(el.textContent||"").length===0;
var ws=mentionsWorkshop(el);
var isX=X_RE.test(el.textContent||"") || !!el.querySelector("svg");
if(!empty && !ws) continue;
if(empty && !isX && !ws) continue;
var panel=null;
var ctrl=el.getAttribute && el.getAttribute("aria-controls");
if(ctrl) panel=document.getElementById(ctrl);
if(!panel){
var sib=el.nextElementSibling;
if(sib && (WS_RE.test(sib.textContent||"") || stripSym(sib.textContent||"").length===0)) panel=sib;
}
var rowEl=el.closest("li,tr")||el;
if(panel && panel!==rowEl) panel.remove();
rowEl.remove();
}
}
function hideTierColumns(){
var tables=document.querySelectorAll("table");
for(var ti=0;ti<tables.length;ti++){
var tbl=tables[ti];
var ths=tbl.querySelectorAll("th");
for(var hi=0;hi<ths.length;hi++){
var th=ths[hi];
var t=th.textContent||"";
if(!TIER_RE.test(t) && !PRICE_RE.test(t)) continue;
var idx=th.cellIndex;
if(th.style.display!=="none") th.style.display="none";
var rows=tbl.querySelectorAll("tr");
for(var ri=0;ri<rows.length;ri++){
var cells=rows[ri].children;
if(cells && idx>=0 && idx<cells.length) cells[idx].style.display="none";
}
}
}
}
function hideTierCards(){
var heads=document.querySelectorAll("h1,h2,h3,h4");
for(var i=0;i<heads.length;i++){
var h=heads[i];
if(inDialog(h)) continue;
var t=(h.textContent||"").trim();
if(!TIER_RE.test(t)) continue;
var card=h.closest("article");
if(card && !isProtected(card)){ card.style.display="none"; continue; }
var sec=h.closest("section");
if(sec && !isProtected(sec)){ sec.style.display="none"; continue; }
h.style.display="none";
}
}
function hideBadCopy(){
var els=document.querySelectorAll("a,button,p,li,span");
for(var i=0;i<els.length;i++){
var el=els[i];
if(inDialog(el)) continue;
if(el.children.length>0) continue;
var t=el.textContent||"";
if(/\$700|700\s*(promise|guarantee)|sibling/i.test(t) || (/reserve your spot/i.test(t) && WS_RE.test(t))){
el.style.display="none";
}
}
}
function run(){
try{ deleteEmptyWorkshopRows(); }catch(e){}
try{ hideTierColumns(); }catch(e){}
try{ hideTierCards(); }catch(e){}
try{ hideBadCopy(); }catch(e){}
}
function init(){
run();
if(document.body){
var mo=new MutationObserver(function(){ run(); });
mo.observe(document.body,{childList:true,subtree:true});
}
setInterval(run,1500);
}
if(document.readyState==="loading"){ document.addEventListener("DOMContentLoaded",init); }
else{ init(); }
window.__OS40={version:"2026-12-17",run:run};
})();
