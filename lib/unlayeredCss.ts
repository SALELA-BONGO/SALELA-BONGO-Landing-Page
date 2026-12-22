/**
 * Older browsers (iOS before 15.4, Chrome before 99) skip everything inside a CSS "@layer" block, which is most of what
 * Tailwind 4 writes: the page showed with almost no styling.
 *
 * On those browsers only, this reads each stylesheet again and adds a copy of it without the layers. Every other browser
 * leaves at the first line, so their styles are untouched. Each copy sits right after its stylesheet, keeping the
 * order of the rules. (Flattening the styles when the site is built was tried first:
 * it changed how modern browsers drew the pages.) It goes into the page as an inline script and stays ES5.
 */
export const UNLAYERED_CSS_SCRIPT = String.raw`(function(){
if(window.CSSLayerBlockRule||!window.MutationObserver)return;
var seen={};
function unwrap(css,base){
var out='',open=[],from=0,i=0,c,brace,semi;
for(;i<css.length;i++){
c=css.charAt(i);
if(c==='\\'){i++;continue}
if(c==='/'&&css.charAt(i+1)==='*'){semi=css.indexOf('*/',i+2);i=semi<0?css.length:semi+1;continue}
if(c==='"'||c==="'"){for(i++;i<css.length&&css.charAt(i)!==c;i++){if(css.charAt(i)==='\\')i++}continue}
if(c==='@'&&css.substr(i,6)==='@layer'){
brace=css.indexOf('{',i);semi=css.indexOf(';',i);
out+=css.slice(from,i);
if(semi>-1&&(brace<0||semi<brace))i=semi;else if(brace>-1){i=brace;open.push(1)}
from=i+1;continue}
if(c==='{')open.push(0);
else if(c==='}'&&open.pop()===1){out+=css.slice(from,i);from=i+1}}
out+=css.slice(from);
return out.replace(/url\((["']?)(?![a-z]+:|\/|#)([^)"']+)\1\)/gi,function(m,q,path){return 'url("'+new URL(path,base).href+'")'})}
function load(link){
var href=link.href;
if(!href||seen[href])return;seen[href]=1;
var request=new XMLHttpRequest();
request.onload=function(){
if(request.status!==200||request.responseText.indexOf('@layer')<0)return;
var style=document.createElement('style');
style.textContent=unwrap(request.responseText,href);
link.parentNode.insertBefore(style,link.nextSibling)};
request.open('GET',href);request.send()}
function scan(){var links=document.querySelectorAll('link[rel="stylesheet"]');for(var i=0;i<links.length;i++)load(links[i])}
scan();
new MutationObserver(scan).observe(document.head,{childList:true});
document.addEventListener('DOMContentLoaded',scan);
})();`;
