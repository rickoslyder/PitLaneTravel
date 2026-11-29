/**
 * Installed in the /races document head after the deferred Tailwind links.
 * Promotes those print-media sheets once they have loaded. It only touches
 * links marked data-races-defer, so it does not mutate stylesheets React
 * manages with data-precedence during hydration.
 */
export function racesCriticalUnblockScript(): string {
  return `(function(){var path=location.pathname;if(path.length>1&&path.charAt(path.length-1)==="/")path=path.slice(0,-1);if(path!=="/races")return;function arm(link){if(!link||link.tagName!=="LINK")return;if((link.getAttribute("rel")||"").indexOf("stylesheet")===-1)return;if(link.getAttribute("data-races-defer")===null)return;if(link.getAttribute("data-races-armed")==="1")return;link.setAttribute("data-races-armed","1");function enable(){link.media="all"}link.addEventListener("load",function(){setTimeout(enable,0)});if(link.sheet)setTimeout(enable,0)}var list=document.querySelectorAll("link[data-races-defer]");for(var i=0;i<list.length;i++)arm(list[i])})();`
}
