/* posts.json에 있는 글을 LOG, TRIVIA, Q&A에 보여줘요. 진짜 글이 있는 곳은 예시 글을 숨겨요 */
(function(){
var NAME={log:'LOG',asset:'ASSETS',trivia:'TRIVIA',qna:'Q&A'},posts=[],prof={};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function thumb(p,a){var i=body(p).querySelector('img');if(i)a.prepend(i);}
function mine(){try{return !!localStorage.getItem('am-token');}catch(e){return false;}}
function tagBox(p,c){var d=el('div',c);p.tags.forEach(function(t){var a=el('a','',t);a.href='#asset';d.appendChild(a);});return d;}
function tools(p){var box=el('span','own'),e=el('button','','수정'),x=el('button','','삭제');e.type=x.type='button';
e.onclick=function(){window.editPost(p.id);};x.onclick=function(ev){ev.stopPropagation();if(x.dataset.sure!=='1'){x.dataset.sure='1';x.textContent='정말 삭제';return;}
x.disabled=true;window.deletePost(p.id).then(function(){location.hash=p.cat;}).catch(function(err){x.disabled=false;x.textContent=err.message;});};box.append(e,x);return box;}
function body(p){var d=el('div','content');d.innerHTML=cleanHTML(p.html);return d;}
var read=el('div');read.dataset.v='read';read.style.display='none';document.querySelector('main').appendChild(read);
function route(){var h=location.hash.slice(1),p=posts.filter(function(x){return 'p-'+x.id===h;})[0];read.textContent='';
if(h.indexOf('p-')!==0){read.style.display='none';return;}
document.querySelectorAll('[data-v]').forEach(function(e){e.style.display=e===read?'':'none';});
var a=el('article','post');if(p){a.append(el('small','',NAME[p.cat]+' · '+p.date),body(p));if(p.cat==='log'||p.cat==='asset'){var h2=el('h2','',p.title);if(mine())h2.appendChild(tools(p));a.insertBefore(h2,a.lastChild);if(p.tags)a.insertBefore(tagBox(p,'peek-type'),a.lastChild);}}else a.append(el('h2','','글을 찾을 수 없어요'));read.appendChild(a);
document.body.classList.add('cat-list');var cur=p?p.cat:'log';document.querySelectorAll('.side nav a').forEach(function(x){if(x.getAttribute('href')==='#'+cur)x.setAttribute('aria-current','page');});}
function render(){
var log=posts.filter(function(p){return p.cat==='log';});
if(log.length){var ul=document.querySelector('[data-v="list"] .records'),box=document.querySelectorAll('[data-v="list"]')[1];
ul.textContent='';box.textContent='';document.querySelectorAll('[data-v="list"] .paging').forEach(function(e){e.remove();});
log.forEach(function(p){var li=el('li'),a=el('a');a.href='#p-'+p.id;a.append(el('time','',p.date),el('span','',p.title));li.appendChild(a);ul.appendChild(li);
var c=el('article','card'),l=el('a'),d=el('div');l.href='#p-'+p.id;d.append(el('small','','LOG · '+p.date),el('h3','',p.title),el('p','',body(p).textContent.slice(0,120)));l.appendChild(d);thumb(p,l);c.appendChild(l);box.appendChild(c);});}
var as=posts.filter(function(p){return p.cat==='asset';}),ab=document.querySelectorAll('[data-v="asset"]')[1];
as.forEach(function(p){var c=el('article','card asset'),l=el('a'),d=el('div');l.href='#p-'+p.id;d.appendChild(el('h3','',p.title));l.appendChild(d);thumb(p,l);c.appendChild(l);if(p.tags)c.appendChild(tagBox(p,'card-tags'));ab.appendChild(c);});
var total=0;['log','asset','trivia','qna'].forEach(function(k){var n=posts.filter(function(p){return p.cat===k;}).length;total+=n;
document.querySelectorAll('.side nav a[href="#'+k+'"] .c_cnt').forEach(function(e){e.textContent='('+n+')';});});
document.querySelectorAll('.side nav a[href="#list"] .c_cnt').forEach(function(e){e.textContent='('+total+')';});
['trivia','qna'].forEach(function(cat){var list=posts.filter(function(p){return p.cat===cat;});if(!list.length)return;
var w=document.querySelectorAll('[data-v="'+cat+'"]'),box=w[w.length-1];box.textContent='';
list.forEach(function(p){var c=el('article','card full'),f=el('div','feed-body'),who=el('div','feed-who'),d=el('div'),a=el('a','',p.date),s=prof.name||prof.img?prof:prof.trivia||prof.qna||{},pic=el(s.img?'img':'i','avatar'),t=body(p);
if(s.img){pic.src=s.img;pic.alt='';}a.href='#p-'+p.id;d.append(el('b','',s.name||NAME[cat]),a);who.append(pic,d);f.append(who,t);c.appendChild(f);box.appendChild(c);});});}
function count(){var h=location.hash.slice(1),cat=/^(log|asset|trivia|qna)$/.test(h)?h:null;if(!cat)return;
var n=posts.filter(function(p){return p.cat===cat;}).length;if(!n)return;
document.querySelectorAll('[data-v="'+(cat==='log'?'list':cat)+'"] .list-head em').forEach(function(e){e.textContent=n+' RECORDS';});}
addEventListener('hashchange',function(){setTimeout(function(){route();count();});});
function load(f,d){return fetch(f+'?t='+Date.now()).then(function(r){return r.ok?r.json():d;}).catch(function(){return d;});}
Promise.all([load('posts.json',[]),load('profile.json',{})]).then(function(x){posts=x[0];prof=x[1];render();route();count();});
})();
