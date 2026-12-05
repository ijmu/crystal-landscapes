
(function(){
"use strict";
var LS_UTM="chp_utm_v1", LS_EV="chp_events_v1";
function qs(){var o={},p=new URLSearchParams(location.search);
["utm_source","utm_medium","utm_campaign","utm_content","spot"].forEach(function(k){
var v=p.get(k); if(v) o[k]=v;}); return o;}
function read(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var now=new Date().toISOString();
var incoming=qs();
var stored=read(LS_UTM,null);
var utm;
if(Object.keys(incoming).length){
  utm={first:(stored&&stored.first)||incoming,last:incoming,updated:now};
  write(LS_UTM,utm);
}else{ utm=stored||{first:{},last:{},updated:now}; }
var eff=Object.assign({},utm.first,utm.last);
function log(ev,data){
  var arr=read(LS_EV,[]);
  arr.push({event:ev,data:data||{},utm:eff,page:location.pathname,at:new Date().toISOString()});
  if(arr.length>200) arr=arr.slice(arr.length-200);
  write(LS_EV,arr);
  if(window.console) console.info("[CHP]",ev,data||{});
}
window.CHP={log:log,utm:eff};
/* Cloudflare Web Analytics: set window.CF_WA_TOKEN before this script to enable.
   Without a token we keep a local-only event log (see DEPLOY.md). */
if(window.CF_WA_TOKEN){
  var s=document.createElement("script"); s.defer=true;
  s.src="https://static.cloudflareinsights.com/beacon.min.js";
  s.setAttribute("data-cf-beacon",JSON.stringify({token:window.CF_WA_TOKEN}));
  document.head.appendChild(s);
}
var SPOTS=["zhangjiajie","yalong-bay","li-river","yuanyang-terraces","wild-elephant-valley"];
function spotFromUtm(){
  var hay=[eff.spot,eff.utm_content,eff.utm_campaign].filter(Boolean).join(" ");
  for(var i=0;i<SPOTS.length;i++){ if(hay.indexOf(SPOTS[i])>-1) return SPOTS[i]; }
  return "";
}
var landingSpot=spotFromUtm()||document.body.getAttribute("data-spot")||"";
document.querySelectorAll("form.capture").forEach(function(f){
  ["utm_source","utm_medium","utm_campaign","utm_content"].forEach(function(k){
    var inp=f.querySelector('[name="'+k+'"]'); if(inp) inp.value=eff[k]||"";
  });
  var ls=f.querySelector('[name="landing_spot"]'); if(ls) ls.value=landingSpot;
  var sel=f.querySelector('[name="chosen_map"]');
  if(sel&&landingSpot) sel.value=landingSpot;
  f.addEventListener("submit",function(){
    log("map_form_submit",{chosen_map:sel?sel.value:""});
  });
});
document.querySelectorAll("[data-interest]").forEach(function(el){
  el.addEventListener("click",function(){
    var interest=el.getAttribute("data-interest");
    log(el.getAttribute("data-event")||"interest_click",{interest:interest});
    document.querySelectorAll('[name="product_interest"]').forEach(function(inp){
      inp.value=interest;
    });
    var note=document.getElementById("interest-note");
    if(note) note.textContent="Selected: "+interest+" — add your email and we will send details. No charge today.";
  });
});
document.querySelectorAll("[data-pin]").forEach(function(el){
  el.addEventListener("click",function(){log("pinterest_click",{});});
});
log("page_view",{spot:landingSpot});
})();
