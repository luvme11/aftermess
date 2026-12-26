/* posts.json에 있는 글을 LOG, TRIVIA, Q&A에 보여줘요. 진짜 글이 있는 곳은 예시 글을 숨겨요 */
(function(){
var NAME={log:'LOG',trivia:'TRIVIA',qna:'Q&A'},posts=[];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function body(p){var d=el('div','content');d.innerHTML=cleanHTML(p.html);return d;}
var read=el('div');read.dataset.v='read';read.style.display='none';document.querySelector('main').appendChild(read);
function route(){var h=location.hash.slice(1),p=posts.filter(function(x){return 'p-'+x.id===h;})[0];read.textContent='';
if(h.indexOf('p-')!==0){read.style.display='none';return;}
document.querySelectorAll('[data-v]').forEach(function(e){e.style.display=e===read?'':'none';});
var a=el('article','post');if(p){a.append(el('small','',NAME[p.cat]+' · '+p.date),el('h2','',p.title),body(p));}else a.append(el('h2','','글을 찾을 수 없어요'));read.appendChild(a);}
function render(){
var log=posts.filter(function(p){return p.cat==='log';});
if(log.length){var ul=document.querySelector('[data-v="list"] .records'),box=document.querySelectorAll('[data-v="list"]')[1];
ul.textContent='';box.textContent='';document.querySelectorAll('[data-v="list"] .paging').forEach(function(e){e.remove();});
log.forEach(function(p){var li=el('li'),a=el('a');a.href='#p-'+p.id;a.append(el('time','',p.date),el('span','',p.title));li.appendChild(a);ul.appendChild(li);
var c=el('article','card'),l=el('a'),d=el('div');l.href='#p-'+p.id;d.append(el('small','','LOG · '+p.date),el('h3','',p.title),el('p','',body(p).textContent.slice(0,120)));l.appendChild(d);c.appendChild(l);box.appendChild(c);});}
['trivia','qna'].forEach(function(cat){var list=posts.filter(function(p){return p.cat===cat;});if(!list.length)return;
var w=document.querySelectorAll('[data-v="'+cat+'"]'),box=w[w.length-1];box.textContent='';
list.forEach(function(p){var c=el('article','card full gp'),a=el('a','',p.date);a.href='#p-'+p.id;a.style.cssText='display:inline;padding:0;font-size:11px;color:var(--dim)';c.append(el('h3','',p.title),a,body(p));box.appendChild(c);});});}
function count(){var h=location.hash.slice(1),cat=h==='log'?'log':(h==='trivia'||h==='qna')?h:null;if(!cat)return;
var n=posts.filter(function(p){return p.cat===cat;}).length;if(!n)return;
document.querySelectorAll('[data-v="'+(cat==='log'?'list':cat)+'"] .list-head em').forEach(function(e){e.textContent=n+' RECORDS';});}
addEventListener('hashchange',function(){setTimeout(function(){route();count();});});
fetch('posts.json?t='+Date.now()).then(function(r){return r.ok?r.json():[];}).then(function(x){posts=x;render();route();count();}).catch(function(){});
})();
