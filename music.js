/* 배경 음악: music.json의 유튜브 곡(최대 10곡)을 재생해요. 화면을 옮겨 다녀도 계속 흘러요 */
window.ytId=function(u){var m=String(u||'').trim().match(/^https?:\/\/(?:www\.|m\.|music\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])[^\s]*$/);return m?m[1]:null;};
(function(){
function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var list=[],cur=0,yt=null,ready=false,want=false,fails=0,made=false;
var box=document.createElement('aside');box.className='bgm';box.hidden=true;box.setAttribute('aria-label','음악 플레이어');
box.innerHTML='<button type="button" class="b-mini" aria-label="플레이어 꺼내기">♪</button><div class="b-panel"><div class="b-fold"><div><div class="b-video"><div id="bgm-yt"></div></div><ol class="b-list"></ol></div></div><div class="b-title"></div><div class="b-row"><button type="button" class="b-prev" aria-label="이전 곡">⏮︎</button><button type="button" class="b-play" aria-label="재생">▶︎</button><button type="button" class="b-next" aria-label="다음 곡">⏭︎</button><input type="range" min="0" max="100" aria-label="음량"><button type="button" class="b-open" aria-label="영상과 목록 펼치기" aria-expanded="false">▴</button><button type="button" class="b-hide" aria-label="플레이어 숨기기">×</button></div></div>';
document.body.appendChild(box);
var q=function(s){return box.querySelector(s);},vol=q('input'),v=get('am-vol');vol.value=v===null?40:v;
if(get('am-bgm-mini')==='1')box.classList.add('mini');
function mark(){q('.b-title').textContent=list.length?(cur+1)+'. '+list[cur].title:'SETTING에서 노래를 넣어 주세요';
[].forEach.call(q('.b-list').children,function(li,i){li.firstChild.setAttribute('aria-current',i===cur);});}
function icon(on){q('.b-play').textContent=on?'❚❚':'▶︎';q('.b-play').setAttribute('aria-label',on?'일시정지':'재생');}
function go(i,play){if(!list.length)return;cur=(i+list.length)%list.length;mark();want=play;if(!ready)return;yt[play?'loadVideoById':'cueVideoById'](list[cur].id);}
function make(){if(made)return;made=true;var old=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=function(){if(old)old();
yt=new YT.Player('bgm-yt',{width:'100%',height:'100%',videoId:list[cur].id,playerVars:{playsinline:1,rel:0},events:{
onReady:function(){ready=true;yt.setVolume(+vol.value);if(want)yt.playVideo();},
onStateChange:function(e){if(e.data===1){fails=0;want=true;icon(true);}else if(e.data===2){want=false;icon(false);}else if(e.data===0)go(cur+1,true);},
onError:function(){icon(false);if(++fails<list.length)go(cur+1,want);}}});};
var s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s);}
q('.b-play').onclick=function(){if(!ready){want=!want;return;}if(yt.getPlayerState()===1)yt.pauseVideo();else yt.playVideo();};
q('.b-prev').onclick=function(){go(cur-1,true);};q('.b-next').onclick=function(){go(cur+1,true);};
vol.oninput=function(){set('am-vol',vol.value);if(ready)yt.setVolume(+vol.value);};
q('.b-open').onclick=function(){var o=box.classList.toggle('open');this.setAttribute('aria-expanded',o);this.setAttribute('aria-label',o?'영상과 목록 접기':'영상과 목록 펼치기');};
q('.b-hide').onclick=function(){box.classList.add('mini');box.classList.remove('open');set('am-bgm-mini','1');};
q('.b-mini').onclick=function(){box.classList.remove('mini');set('am-bgm-mini','0');};
function row(t,i){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=(i+1)+'. '+t.title;b.onclick=function(){go(i,true);};li.appendChild(b);q('.b-list').appendChild(li);}
/* 카테고리 홈 카드의 ▶: 그 곡을 이 플레이어에서 재생 */
window.bgmPlay=function(id,title){var i=list.map(function(t){return t.id;}).indexOf(id);if(i<0){i=list.push({id:id,title:title})-1;row(list[i],i);}
box.hidden=false;box.classList.remove('mini');if(made)go(i,true);else{cur=i;want=true;mark();make();}};
function start(data){list=(Array.isArray(data)?data:[]).map(function(x){var id=ytId(x.url);return id&&{id:id,title:x.title||'제목 없는 곡'};}).filter(Boolean).slice(0,10);
if(!list.length&&!get('am-token')&&!window.AM_DEMO)return;box.hidden=false;
list.forEach(row);
mark();if(list.length)make();}
if(window.AM_DEMO)start([]);else fetch('music.json?t='+Date.now()).then(function(r){return r.ok?r.json():[];}).catch(function(){return [];}).then(start);
})();
/* 카드의 곡 제목은 유튜브에서 가져와요 */
(function(){document.querySelectorAll('.nx-song').forEach(function(a){var b=a.querySelector('b'),s=a.querySelector('small');
fetch('https://noembed.com/embed?url='+encodeURIComponent(a.href)).then(function(r){return r.json();}).then(function(d){if(d.title)b.textContent=d.title;if(d.author_name)s.textContent=d.author_name.replace(/ - Topic$/,'');}).catch(function(){});
a.addEventListener('click',function(e){e.preventDefault();bgmPlay(a.dataset.id,b.textContent);});});})();
