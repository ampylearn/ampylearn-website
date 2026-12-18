/**
 * Runs in <head>, before the first paint. The loader plays in full on every page
 * load and refresh. For testing: ?loader=skip, ?loader=debug.
 * The last line is a failsafe: if the page never hydrates, it still unlocks.
 * First: the footer's "Pause animations" choice (PAUSE_KEY in lib/store.ts).
 */
export const loaderScript = `(function(d){
try{if(localStorage.getItem("ampylearn:animations-paused")==="1")d.dataset.animations="paused"}catch(e){}
if(new URLSearchParams(location.search).get("loader")==="skip"){d.dataset.loader="skip";return}
d.dataset.loader="full";
history.scrollRestoration="manual";
window.__ampyLoader=setTimeout(function(){d.dataset.loader="done"},10000)
})(document.documentElement)`;
