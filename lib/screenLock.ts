/**
 * iPhone and iPad only. Safari (and the browsers inside WhatsApp, Instagram and the like) loses track of pinned
 * bars while the whole page scrolls: the bottom menu lifts and drops back, or stops half way up the screen.
 * So on those devices the page itself never scrolls. <body> becomes a box exactly the size of the screen and its
 * contents scroll inside it, which leaves pinned bars nothing to move against. Styles: html[data-lock] in globals.css.
 *
 * The rest of the app keeps using window.scrollY, window.scrollTo and the window "scroll" event; this script points
 * them at <body>. It runs in <head>, before anything else reads them.
 */
export const SCREEN_LOCK = `(function(){try{
if(!(window.CSS&&CSS.supports("-webkit-touch-callout","none")))return;
var w=window,d=document,h=d.documentElement,real=w.scrollTo.bind(w);
function y(){return d.body?d.body.scrollTop:0}
function def(o,k,set){Object.defineProperty(o,k,{configurable:true,get:y,set:set})}
def(w,"scrollY",function(){});def(w,"pageYOffset",function(){});
def(h,"scrollTop",function(v){if(d.body)d.body.scrollTop=v});
w.scrollTo=w.scroll=function(){if(d.body)d.body.scrollTo.apply(d.body,arguments)};
w.scrollBy=function(){if(d.body)d.body.scrollBy.apply(d.body,arguments)};
h.setAttribute("data-lock","1");
var at={},timers=[];
function key(){return location.pathname+location.search}
function stop(){timers.forEach(clearTimeout);timers=[]}
d.addEventListener("scroll",function(e){if(e.target!==d.body)return;at[key()]=y();w.dispatchEvent(new Event("scroll"))},true);
w.addEventListener("popstate",function(){stop();var v=at[key()]||0;timers=[30,120,300,700].map(function(t){return setTimeout(function(){if(d.body)d.body.scrollTop=v},t)})});
d.addEventListener("touchstart",stop,{passive:true,capture:true});
function typing(){var a=d.activeElement;return !!a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))}
function settle(){setTimeout(function(){if(!typing())real(0,0)},300)}
d.addEventListener("focusout",settle);
["pageshow","orientationchange","resize"].forEach(function(n){w.addEventListener(n,settle)});
if(w.visualViewport)w.visualViewport.addEventListener("resize",settle);
}catch(e){}})();`;
