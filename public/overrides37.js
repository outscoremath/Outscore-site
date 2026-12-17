// overrides37.js — 2026-12-17 — JOIN capture page (ManyChat "JOIN" link).
// Unlisted page at /join. Flow in order:
// (1) Capture name, email, phone, SAT test date, grade level — saved as a lead immediately.
// (2) What's-inside value stack (same 9-item stack as the homepage price card).
// (3) Plans and price ($49/mo, $99/3mo, $149/6mo, $199/yr).
// (4) Settled checkout via __OS35.openCheckout (account → card, 3-day free trial,
//     ROSCA disclosure above the pay button, in-account cancel).
// Price never appears before the capture step. Unlinked from public navigation.
// Additive override layer only. Never edit earlier layers.
(function(){
"use strict";
try{ if(window.top!==window.self) return; }catch(e){ return; }
if(window.__OS37) return;
window.__OS37=true;
var TEST_DATES=["March 6, 2027","May 1, 2027","June 5, 2027","August 28, 2027","September 18, 2027","October 9, 2027","November 6, 2027","December 4, 2027","March 4, 2028","May 6, 2028","June 3, 2028","Not sure yet"];
var GRADES=["9th","10th","11th","12th","Other"];
var STACK=[
"Over 11 hours of long-form video lectures and lessons",
"Practice bank — questions for all 59 concepts",
"Every question with a full step-by-step solution",
"Every question mapped to its concept",
"Filter by concept and difficulty — drill exactly your gaps",
"The Complete SAT Math PDF Guide",
"Progress report when you retake the assessment",
"Weekly progress report — practice done, questions right and wrong, and the concepts that still need work",
"One login for the whole family"
];
var PLANS=[
{key:"monthly",label:"Monthly",price:"$49",per:"per month",detail:"$49 every month"},
{key:"quarterly",label:"Every 3 months",price:"$99",per:"every 3 months",detail:"$99 every 3 months"},
{key:"semiannual",label:"Every 6 months",price:"$149",per:"every 6 months",detail:"$149 every 6 months"},
{key:"annual",label:"1 year",price:"$199",per:"per year",detail:"$199 for 1 year"}
];
var captured=null;
var root=null;
function postAction(name,body){
  var payload={action:name,args:body||{}};
  return fetch("/actions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}).then(function(r){ return r.json(); }).then(function(j){ return (j&&j.data)?j.data:j; }).catch(function(e){ return {ok:false,error:"network error",message:String(e&&e.message||e)}; });
}
function el(tag,cls,txt){
  var d=document.createElement(tag);
  if(cls) d.className=cls;
  if(txt!=null) d.textContent=txt;
  return d;
}
function injectStyles(){
  if(document.getElementById("os-join-style")) return;
  var st=document.createElement("style");
  st.id="os-join-style";
  st.textContent=".os-join{max-width:640px;margin:0 auto;padding:24px 18px 64px;font-family:inherit;color:#1c1a17;}.os-join h1{font-size:28px;line-height:1.2;margin:0 0 8px;}.os-join h2{font-size:22px;margin:28px 0 10px;}.os-join p{line-height:1.55;}.os-join label{display:block;font-weight:600;margin:14px 0 4px;}.os-join input,.os-join select{display:block;width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;border:1px solid #c9c2b8;border-radius:10px;background:#fff;}.os-join button{cursor:pointer;}.os-join .os-btn{display:inline-block;margin-top:18px;padding:14px 22px;font-size:17px;font-weight:700;border:0;border-radius:999px;background:#e8a33d;color:#fff;}.os-join .os-plan{border:1px solid #e0d9cf;border-radius:14px;padding:16px;margin:12px 0;}.os-join .os-plan .os-price{font-size:28px;font-weight:800;}.os-join ul.os-stack{list-style:none;padding:0;margin:0;}.os-join ul.os-stack li{padding:10px 0;border-bottom:1px solid #f0ebe3;}.os-join .os-note{font-size:14px;color:#6b6259;}.os-join .os-err{color:#b3261e;font-weight:600;}";
  document.head.appendChild(st);
}
function buildJoin(){
  injectStyles();
  if(root) return root;
  root=el("div","os-join",null);
  root.id="os-join";
  var opts=function(arr,ph){
    var s="<option value=\"\">"+ph+"</option>";
    for(var i=0;i<arr.length;i++) s+="<option value=\""+arr[i]+"\">"+arr[i]+"</option>";
    return s;
  };
  root.innerHTML=
    "<h1>Join SAT Math Academy</h1>"+
    "<p>You're one step away. Tell us where to send your spot — we save your details first, then show you what's inside and the plans.</p>"+
    "<div id=\"os-join-step1\">"+
    "<form id=\"os-join-form\">"+
    "<label for=\"os-j-name\">Your name</label><input id=\"os-j-name\" name=\"name\" type=\"text\" required autocomplete=\"name\" />"+
    "<label for=\"os-j-email\">Email address</label><input id=\"os-j-email\" name=\"email\" type=\"email\" required autocomplete=\"email\" />"+
    "<label for=\"os-j-phone\">Phone number</label><input id=\"os-j-phone\" name=\"phone\" type=\"tel\" required autocomplete=\"tel\" />"+
    "<label for=\"os-j-date\">Student's SAT test date</label><select id=\"os-j-date\" name=\"testDate\" required>"+opts(TEST_DATES,"Choose a test date")+"</select>"+
    "<label for=\"os-j-grade\">Student's grade level</label><select id=\"os-j-grade\" name=\"grade\" required>"+opts(GRADES,"Choose a grade level")+"</select>"+
    "<p class=\"os-note\">No price yet — you'll see the plans after this step. If you stop here, your details are already saved.</p>"+
    "<button class=\"os-btn\" type=\"submit\">Continue — see what you're getting</button>"+
    "<p class=\"os-err\" id=\"os-j-err\" hidden></p>"+
    "</form></div>"+
    "<div id=\"os-join-step2\" hidden><h2>What you're getting</h2><ul class=\"os-stack\" id=\"os-j-stack\"></ul></div>"+
    "<div id=\"os-join-step3\" hidden><h2>Choose your plan</h2><p>Every plan starts with a 3-day free trial — $0 charged today. Your plan starts on day 4 if you don't cancel, and it renews automatically until you cancel in your account.</p><div id=\"os-j-plans\"></div><p class=\"os-note\">You can cancel anytime in your account — no call or email needed — and your access continues to the end of the paid period.</p></div>";
  var ul=root.querySelector("#os-j-stack");
  for(var i=0;i<STACK.length;i++){
    var li=document.createElement("li");
    li.textContent="✓ "+STACK[i];
    ul.appendChild(li);
  }
  var pc=root.querySelector("#os-j-plans");
  for(var j=0;j<PLANS.length;j++){
    (function(p){
      var card=el("div","os-plan",null);
      var lab=el("div",null,p.label); lab.style.fontWeight="700";
      var pr=el("div","os-price",p.price+" ");
      var per=el("span",null,p.per); per.style.fontSize="15px"; per.style.fontWeight="400";
      pr.appendChild(per);
      var det=el("p","os-note",p.detail);
      var btn=el("button","os-btn","Start my 3-day free trial");
      btn.setAttribute("data-plan",p.key);
      btn.addEventListener("click",function(){ startCheckout(p.key); });
      card.appendChild(lab); card.appendChild(pr); card.appendChild(det); card.appendChild(btn);
      pc.appendChild(card);
    })(PLANS[j]);
  }
  var form=root.querySelector("#os-j-form");
  form.addEventListener("submit",function(ev){ ev.preventDefault(); submitCapture(); });var sb=root.querySelector("#os-join-form button");if(sb)sb.type="button";
  return root;
}
function submitCapture(){
  var err=document.getElementById("os-j-err");
  function fail(msg){ if(err){ err.hidden=false; err.textContent=msg; } }
  if(err) err.hidden=true;
  var name=document.getElementById("os-j-name").value.trim();
  var email=document.getElementById("os-j-email").value.trim();
  var phone=document.getElementById("os-j-phone").value.trim();
  var testDate=document.getElementById("os-j-date").value;
  var grade=document.getElementById("os-j-grade").value;
  if(!name||!email||!phone||!testDate||!grade){ fail("Please fill in every field so we can save your spot."); return; }
  if(email.indexOf("@")<1){ fail("Please enter a valid email address."); return; }
  var btn=root.querySelector("#os-j-form button[type='submit']");
  if(btn) btn.disabled=true;
  postAction("submitLead",{kind:"join",name:name,email:email,phone:phone,testDate:testDate,grade:grade,source:"join"}).then(function(res){
    if(btn) btn.disabled=false;
    if(!res||res.ok===false){ fail("We couldn't save your details just now — please try again."); return; }
    captured={name:name,email:email,phone:phone,testDate:testDate,grade:grade};
    try{ sessionStorage.setItem("os_join_email",email); }catch(e){}
    var s1=document.getElementById("os-join-step1");
    var s2=document.getElementById("os-join-step2");
    var s3=document.getElementById("os-join-step3");
    if(s1) s1.hidden=true;
    if(s2) s2.hidden=false;
    if(s3) s3.hidden=false;
    window.scrollTo(0,0);
  });
}
function startCheckout(planKey){
  if(window.__OS35 && window.__OS35.openCheckout){
    try{
      window.__OS35.openCheckout({product:"academy",plan:planKey,email:captured?captured.email:null});
    }catch(e){
      alert("Checkout couldn't open just now — please try again.");
    }
  }else{
    alert("Checkout is still loading — please wait a moment and try again.");
  }
}
function isJoin(){
  return window.location.pathname==="/join" || window.location.pathname==="/join/";
}
function applyRoute(){
  var on=isJoin();
  var app=document.getElementById("root");var app2=document.querySelector("[data-generated-space-root]");
  if(on){
    document.title="Join — OutScore Math";
    if(app) app.style.display="none";if(app2) app2.style.display="none";
    var j=null;try{j=buildJoin();}catch(e){j=null;}
    if(j&&!j.parentNode) document.body.appendChild(j);
    if(j) j.style.display="block";
  }else{
    if(app) app.style.display="";if(app2) app2.style.display="";
    if(root) root.style.display="none";
  }
}
function init(){
  try{applyRoute();}catch(e){}
  window.addEventListener("popstate",applyRoute);
  setInterval(applyRoute,800);document.addEventListener("click",function(ev){var t=ev.target;if(t&&t.closest&&t.closest("#os-join-form")&&t.tagName==="BUTTON"){ev.preventDefault();submitCapture();}});
}
if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",init);
}else{ try{ init(); }catch(e){} }
window.__OS37={version:"2026-12-17",openJoin:function(){ try{applyRoute();}catch(e){} }};
})();
