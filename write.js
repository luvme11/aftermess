/* 글쓰기 팝업 */
(function(){
var dlg=document.createElement('dialog');dlg.className='ed';dlg.setAttribute('aria-label','글쓰기');
dlg.innerHTML="<div class=\"ed-head\"><b>글쓰기</b><button type=\"button\" id=\"close\" aria-label=\"닫기\">×</button></div>\n<label for=\"cat\">카테고리</label><select id=\"cat\"><option value=\"log\">LOG</option><option value=\"asset\">ASSET</option><option value=\"trivia\">TRIVIA</option><option value=\"qna\">Q&amp;A</option></select>\n<label for=\"title\">제목</label><input id=\"title\" maxlength=\"120\">\n<div class=\"tools\">\n<button type=\"button\" data-c=\"bold\"><b>B</b></button><button type=\"button\" data-c=\"italic\"><i>I</i></button><button type=\"button\" data-c=\"underline\"><u>U</u></button><button type=\"button\" data-c=\"strikeThrough\"><s>S</s></button>\n<button type=\"button\" data-b=\"h3\">소제목</button><button type=\"button\" data-b=\"blockquote\">인용</button><button type=\"button\" id=\"ex\">발췌</button><button type=\"button\" data-b=\"p\">본문</button><button type=\"button\" data-c=\"insertHorizontalRule\">구분선</button>\n</div>\n<div id=\"body\" class=\"content\" contenteditable=\"true\" aria-label=\"본문\"></div>\n<div class=\"act\"><button type=\"button\" id=\"save\">올리기</button><button type=\"button\" id=\"new\">새 글</button></div>\n<p id=\"msg\" role=\"status\"></p>\n<details><summary>올린 글 고치기 / 지우기</summary><div class=\"act\"><button type=\"button\" id=\"load\">목록 불러오기</button></div><ul id=\"list\"></ul></details>\n<details id=\"cfg\"><summary>GitHub 연결 (입력하면 이 브라우저에 바로 저장)</summary>\n<label for=\"owner\">GitHub 아이디</label><input id=\"owner\" autocomplete=\"off\">\n<label for=\"repo\">저장소 이름</label><input id=\"repo\" autocomplete=\"off\">\n<label for=\"token\">토큰 (이 브라우저에만 저장돼요. 남에게 보여주지 마세요)</label><input id=\"token\" type=\"password\" autocomplete=\"off\">\n<div class=\"act\"><button type=\"button\" id=\"forget\">토큰 지우기</button></div>\n</details>";
document.body.appendChild(dlg);
var $=function(i){return document.querySelector('dialog.ed #'+i);},editing=null,busy=false;
function get(k){try{return localStorage.getItem(k)||'';}catch(e){return '';}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function say(t){$('msg').textContent=t;}
var host=location.hostname.match(/^(.+)\.github\.io$/);
$('owner').value=get('am-owner')||(host?host[1]:'');
$('repo').value=get('am-repo')||(host?(location.pathname.split('/').length>2?location.pathname.split('/')[1]:location.hostname):'');
$('token').value=get('am-token');if(!$('token').value)$('cfg').open=true;
['owner','repo','token'].forEach(function(k){$(k).oninput=function(){set('am-'+k,$(k).value.trim());};});
$('forget').onclick=function(){$('token').value='';set('am-token','');$('forget').textContent='지웠어요';setTimeout(function(){$('forget').textContent='토큰 지우기';},2000);};
/* 서식 */
document.execCommand('defaultParagraphSeparator',false,'p');
dlg.querySelectorAll('.tools button').forEach(function(b){b.onmousedown=function(e){e.preventDefault();};
b.onclick=function(){if(b.id==='ex')return excerpt();$('body').focus();if(b.dataset.c)document.execCommand(b.dataset.c);else document.execCommand('formatBlock',false,b.dataset.b);draft();};});
function excerpt(){var s=getSelection(),t=s.rangeCount&&$('body').contains(s.anchorNode)?s.toString():'';
var q=document.createElement('blockquote');q.className='excerpt';
(t||'여기에 발췌할 문장').split('\n').forEach(function(l,i){if(i)q.appendChild(document.createElement('br'));q.appendChild(document.createTextNode(l));});
var c=document.createElement('cite');c.textContent='— 출처';q.appendChild(c);
var after=document.createElement('p');after.appendChild(document.createElement('br'));
if(t){var r=s.getRangeAt(0);r.deleteContents();}
var n=s.rangeCount&&$('body').contains(s.anchorNode)?s.anchorNode:null;while(n&&n.parentNode!==$('body'))n=n.parentNode;
$('body').insertBefore(q,n?n.nextSibling:null);$('body').insertBefore(after,q.nextSibling);
var r2=document.createRange();r2.selectNodeContents(q.firstChild.nodeType===3?q.firstChild:q);s.removeAllRanges();s.addRange(r2);draft();}
/* 붙여넣기는 글자만 */
$('body').addEventListener('paste',function(e){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));});
/* TRIVIA · Q&A는 제목 없이 */
function feed(){return /^(trivia|qna)$/.test($('cat').value);}
function titleBox(){var d=feed()?'none':'';$('title').style.display=d;dlg.querySelector('label[for=title]').style.display=d;}
$('cat').addEventListener('change',titleBox);
/* 임시 저장 */
function draft(){set('am-draft',JSON.stringify({id:editing,cat:$('cat').value,title:$('title').value,html:$('body').innerHTML}));}
['cat','title','body'].forEach(function(k){$(k).addEventListener('input',draft);});
function fill(p){editing=p?p.id:null;$('cat').value=p&&p.cat||'log';$('title').value=p&&p.title||'';$('body').innerHTML=p?cleanHTML(p.html):'';$('save').textContent=editing?'수정하기':'올리기';titleBox();}
try{var d=JSON.parse(get('am-draft'));if(d)fill(d);}catch(e){}
$('new').onclick=function(){if(($('title').value||$('body').textContent)&&this.dataset.sure!=='1'){var b=this;b.dataset.sure='1';b.textContent='쓰던 글 버리기';setTimeout(function(){b.dataset.sure='';b.textContent='새 글';},3000);return;}this.dataset.sure='';this.textContent='새 글';fill(null);set('am-draft','');say('');};
/* GitHub */
function api(accept,opt,file){var o=opt||{};o.headers={Accept:accept,Authorization:'Bearer '+$('token').value.trim()};o.cache='no-store';
return fetch('https://api.github.com/repos/'+encodeURIComponent($('owner').value.trim())+'/'+encodeURIComponent($('repo').value.trim())+'/contents/'+(file||'posts.json'),o).then(function(r){
if(!r.ok){var err=new Error(r.status===401?'토큰이 틀렸거나 기간이 끝났어요.':r.status===403?'토큰에 쓰기 권한(Contents: Read and write)이 없어요.':r.status===404?'아이디, 저장소 이름, 토큰 권한을 확인해 주세요. posts.json도 올라가 있어야 해요.':r.status===409?'방금 다른 저장과 겹쳤어요. 다시 눌러 주세요.':'GitHub 오류 '+r.status);err.status=r.status;throw err;}return r.json();});}
function read(){return api('application/vnd.github+json').then(function(m){return api('application/vnd.github.raw+json').then(function(list){return {sha:m.sha,list:list};});});}
function b64(t){var u=new TextEncoder().encode(t),s='';for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);}
function write(change,msg){return read().then(function(f){var list=change(f.list);return api('application/vnd.github+json',{method:'PUT',body:JSON.stringify({message:msg,sha:f.sha,content:b64(JSON.stringify(list,null,1))})}).then(function(){return list;});});}
function need(){if($('owner').value&&$('repo').value&&$('token').value)return false;dlg.close();openSetting();return true;}
$('save').onclick=function(){if(busy||need())return;var title=$('title').value.trim(),html=cleanHTML($('body').innerHTML).replace(/<cite>— 출처<\/cite>/g,'');
if(feed())title='';if(!$('body').textContent.trim()||(!feed()&&!title))return say(feed()?'본문을 적어 주세요.':'제목과 본문을 모두 적어 주세요.');
busy=true;say('올리는 중…');var id=editing||String(Date.now()),n=new Date(),today=n.getFullYear()+'.'+('0'+(n.getMonth()+1)).slice(-2)+'.'+('0'+n.getDate()).slice(-2);
write(function(list){var old=list.filter(function(p){return p.id===id;})[0],p={id:id,cat:$('cat').value,title:title,date:old?old.date:today,html:html};
return old?list.map(function(x){return x.id===id?p:x;}):[p].concat(list);},'글: '+(title||$('cat').value)).then(function(l){editing=id;$('save').textContent='수정하기';draft();show(l);say('올렸어요. 블로그에는 1~2분 뒤에 보여요.');}).catch(function(e){say(e.message);}).then(function(){busy=false;});};
function show(list){var ul=$('list');ul.textContent='';list.forEach(function(p){var li=document.createElement('li'),s=document.createElement('span'),e=document.createElement('button'),x=document.createElement('button');
s.textContent='['+p.cat.toUpperCase()+'] '+(p.title||new DOMParser().parseFromString(p.html,'text/html').body.textContent.slice(0,30));e.type=x.type='button';e.textContent='고치기';x.textContent='지우기';
e.onclick=function(){fill(p);draft();dlg.scrollTop=0;say('고친 뒤 수정하기를 눌러 주세요.');};
x.onclick=function(){if(x.dataset.sure!=='1'){x.dataset.sure='1';x.textContent='정말 지우기';return;}if(busy)return;busy=true;say('지우는 중…');
write(function(l){return l.filter(function(q){return q.id!==p.id;});},'글 삭제: '+(p.title||p.cat)).then(function(l){show(l);if(editing===p.id){editing=null;$('save').textContent='올리기';draft();}say('지웠어요.');}).catch(function(err){say(err.message);}).then(function(){busy=false;});};
li.append(s,e,x);ul.appendChild(li);});}
$('load').onclick=function(){if(need())return;say('불러오는 중…');read().then(function(f){show(f.list);say(f.list.length?'':'아직 올린 글이 없어요.');}).catch(function(e){say(e.message);});};
/* 팝업 열기/닫기 */
document.querySelector('.write').onclick=function(){var h=location.hash.slice(1);if(!editing&&!$('title').value&&!$('body').textContent)$('cat').value=/^(log|asset|trivia|qna)$/.test(h)?h:'log';titleBox();dlg.showModal();};
$('close').onclick=function(){dlg.close();};
addEventListener('hashchange',function(){dlg.close();});
/* SETTING: TRIVIA · Q&A 프로필 */
var set2=document.createElement('dialog'),KEYS=[['me','TRIVIA · Q&A 프로필']],prof={},ready=false;
set2.className='ed';set2.setAttribute('aria-label','SETTING');
set2.innerHTML='<div class="ed-head"><b>SETTING</b><button type="button" class="x" aria-label="닫기">×</button></div>'+KEYS.map(function(k){return '<fieldset data-k="'+k[0]+'"><legend>'+k[1]+'</legend><img alt="" hidden><label>이름<input class="nm" maxlength="30"></label><label>프로필 사진<input class="ph" type="file" accept="image/*"></label></fieldset>';}).join('')+'<div class="act"><button type="button" class="ok">저장</button></div><p role="status"></p>';
document.body.appendChild(set2);
set2.querySelector('.ed-head').after($('cfg'));
function openSetting(){document.querySelector('.open-setting').click();$('cfg').open=true;}
var q=function(s){return set2.querySelector(s);},tell=function(t){q('p').textContent=t;};
function box(k){return q('[data-k="'+k+'"]');}
function preview(k){var i=box(k).querySelector('img'),s=(prof[k]||{}).img;i.hidden=!s;if(s)i.src=s;}
function pfile(body){return api('application/vnd.github+json',body,'profile.json');}
KEYS.forEach(function(k){box(k[0]).querySelector('.ph').onchange=function(){var f=this.files[0];if(!f)return;var im=new Image();
im.onload=function(){var c=document.createElement('canvas'),m=Math.min(im.width,im.height);c.width=c.height=160;c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,160,160);(prof[k[0]]=prof[k[0]]||{}).img=c.toDataURL('image/jpeg',.85);preview(k[0]);URL.revokeObjectURL(im.src);};
im.onerror=function(){tell('이 그림은 열 수 없어요.');};im.src=URL.createObjectURL(f);};});
document.querySelectorAll('.open-setting').forEach(function(a){a.onclick=function(e){e.preventDefault();ready=false;tell('불러오는 중…');set2.showModal();
fetch('profile.json?t='+Date.now()).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};}).then(function(x){prof={me:x.name||x.img?x:x.trivia||x.qna||{}};KEYS.forEach(function(k){box(k[0]).querySelector('.nm').value=prof.me.name||'';box(k[0]).querySelector('.ph').value='';preview(k[0]);});ready=true;tell('');});};});
q('.x').onclick=function(){set2.close();};
q('.ok').onclick=function(){if(!ready||busy)return;if(!$('owner').value||!$('repo').value||!$('token').value){$('cfg').open=true;tell('GitHub 연결을 먼저 채워 주세요.');return;}
KEYS.forEach(function(k){(prof[k[0]]=prof[k[0]]||{}).name=box(k[0]).querySelector('.nm').value.trim();});
busy=true;tell('저장하는 중…');
pfile().then(function(m){return m.sha;},function(e){if(e.status===404)return undefined;throw e;}).then(function(sha){return pfile({method:'PUT',body:JSON.stringify({message:'프로필 변경',sha:sha,content:b64(JSON.stringify(prof.me))})});}).then(function(){tell('저장했어요. 블로그에는 1~2분 뒤에 보여요.');}).catch(function(e){tell(e.message);}).then(function(){busy=false;});};
addEventListener('hashchange',function(){set2.close();});
})();
