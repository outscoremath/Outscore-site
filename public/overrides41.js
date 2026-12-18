// overrides41.js — 2026-12-18 — Manar's live line-by-line homepage review rulings (Dec 18, 2026).
// Four fixes, all in this one additive layer (earlier layers untouched; removing this
// layer + its script tag reverts everything below):
// FIX 1 — Hero headline restructure: remove the separate small eyebrow "SAT Math Prep"
//   (hidden reversibly) and rebuild the headline as ONE block of two lines that belong
//   together — big: "Precision SAT Math Prep." / smaller directly underneath:
//   "Engineered for Top-Percentile Scores."
// FIX 2 — Wrong 1-year price in the Academy section body copy: "1 year $149" -> "1 year $199"
//   (settled prices: $49 monthly / $99 every 3 months / $149 every 6 months / $199 every year).
//   Only year-price phrasings are touched; "6 months $149" and every other price stay as-is.
// FIX 3 — Hero sub-line replaced with her exact words:
//   "Founded by an automotive mechanical engineer, OutScore Math Academy helps your teen
//    reach their personal highest SAT Math score — all in one place, and without the help
//    of a tutor."
// FIX 4 — The standalone stats line under the assessment paragraph is HIDDEN reversibly
//   (NOT deleted — same treatment as the hidden tiers; it returns when this layer comes
//   off). Its exact text, preserved for word-for-word restoration on her say-so:
//   "59 concepts. 2,065 practice questions. A full Desmos course, a 24/7 instructor, and
//    a brand-new timed test every week — all inside one Academy."
// Safeguards (standing rulings): this layer never hides anything containing
// "Reserve your spot in SAT Math Academy" or "$49"; the hero/price-card/sticky-bar
// elements are not touched except the hero headline block itself (Fix 1).
// Re-applies via MutationObserver + interval so a React re-render cannot undo it
// (same discipline as overrides40.js).
(function(){
"use strict";
try{ if(window.top!==window.self) return; }catch(e){ return; }
if(window.__OS41) return;
window.__OS41=true;

var HERO_MAIN="Precision SAT Math Prep.";
var HERO_SUB="Engineered for Top-Percentile Scores.";
var OLD_FOUNDER="Founded by an automotive mechanical engineer, OutScore Math Academy helps your teen reach their personal highest SAT math score.";
var NEW_FOUNDER="Founded by an automotive mechanical engineer, OutScore Math Academy helps your teen reach their personal highest SAT Math score \u2014 all in one place, and without the help of a tutor.";
var STATS_LINE="59 concepts. 2,065 practice questions. A full Desmos course, a 24/7 instructor, and a brand-new timed test every week \u2014 all inside one Academy.";

function norm(s){ return (s||"").replace(/\s+/g," ").trim(); }
function isProtected(el){
  var t=el.textContent||"";
  return t.indexOf("Reserve your spot in SAT Math Academy")!==-1 || t.indexOf("$49")!==-1;
}
function inChrome(el){
  var n=el;
  while(n){
    if(n.tagName==="HEADER"||n.tagName==="NAV"||n.tagName==="FOOTER") return true;
    if(n.getAttribute && (n.getAttribute("role")==="dialog"||n.getAttribute("aria-modal")==="true")) return true;
    n=n.parentElement;
  }
  return false;
}

/* ---------- FIX 1: hero headline restructure ---------- */
function fixHero(){
  var heads=document.querySelectorAll("h1,h2");
  var hero=null;
  for(var i=0;i<heads.length;i++){
    var t=norm(heads[i].textContent);
    if(t.indexOf("Precision SAT Math Prep")!==-1 && t.indexOf("Engineered for Top-Percentile Scores")!==-1){ hero=heads[i]; break; }
  }
  if(hero){
    // Hide the separate eyebrow: an element whose ENTIRE text is "SAT Math Prep",
    // sitting in the same hero section, that is not (and does not contain) the headline.
    var sec=hero.closest("section")||hero.parentElement;
    if(sec){
      var all=sec.querySelectorAll("p,span,div,small,strong,em");
      for(var j=0;j<all.length;j++){
        var el=all[j];
        if(el===hero || el.contains(hero) || hero.contains(el)) continue;
        if(norm(el.textContent)==="SAT Math Prep" && !isProtected(el)){
          if(el.style.display!=="none") el.style.display="none";
          el.setAttribute("data-os41-eyebrow","hidden");
        }
      }
    }
    // Rebuild the headline as one block: big main line + smaller sub line.
    if(!hero.querySelector("[data-os41-sub]")){
      var main=document.createElement("span");
      main.textContent=HERO_MAIN;
      main.style.display="block";
      var sub=document.createElement("span");
      sub.textContent=HERO_SUB;
      sub.setAttribute("data-os41-sub","1");
      sub.style.display="block";
      sub.style.fontSize="0.42em";
      sub.style.lineHeight="1.3";
      sub.style.marginTop="0.35em";
      sub.style.fontWeight="500";
      hero.textContent="";
      hero.appendChild(main);
      hero.appendChild(sub);
    }
  }
}

/* ---------- FIX 2 + FIX 3: text-node sweeps ---------- */
function fixTextNodes(){
  var walker=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  var nodes=[];
  var n;
  while((n=walker.nextNode())) nodes.push(n);
  for(var i=0;i<nodes.length;i++){
    var node=nodes[i];
    var v=node.nodeValue;
    if(!v) continue;
    var parent=node.parentElement;
    if(!parent || inChrome(parent)) continue;
    var nv=v;
    // FIX 3 — founder sentence (exact full sentence, else the distinctive tail
    // within the founder paragraph only).
    if(nv.indexOf(OLD_FOUNDER)!==-1){
      nv=nv.split(OLD_FOUNDER).join(NEW_FOUNDER);
    } else if(nv.indexOf("reach their personal highest SAT math score")!==-1 &&
              ((parent.textContent||"").indexOf("automotive mechanical engineer")!==-1 || nv.indexOf("automotive mechanical engineer")!==-1)){
      nv=nv.replace("reach their personal highest SAT math score.",
                    "reach their personal highest SAT Math score \u2014 all in one place, and without the help of a tutor.");
    }
    // FIX 2 — year price only. Anchored to "year" so "6 months $149" is never touched.
    nv=nv.replace(/1 year \$149/g,"1 year $199");
    nv=nv.replace(/1-year \$149/g,"1-year $199");
    if(nv!==v) node.nodeValue=nv;
  }
}

/* ---------- FIX 4: hide the standalone stats line (reversible) ---------- */
function hideStatsLine(){
  var els=document.querySelectorAll("p,div,span,li,section,article");
  var best=null;
  for(var i=0;i<els.length;i++){
    var el=els[i];
    if(norm(el.textContent)===STATS_LINE){
      if(!best || best.contains(el)) best=el; // keep the deepest matching element
    }
  }
  if(best && !inChrome(best) && !best.querySelector("button,a,input,form")){
    if(best.style.display!=="none") best.style.display="none";
    best.setAttribute("data-os41-stats","hidden");
  }
}

function run(){
  try{ fixHero(); }catch(e){}
  try{ fixTextNodes(); }catch(e){}
  try{ hideStatsLine(); }catch(e){}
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
window.__OS41={version:"2026-12-18",run:run};
})();
