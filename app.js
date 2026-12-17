(()=> {
const bank=window.QUESTION_BANK||[];
const $=id=>document.getElementById(id);
const favorites=new Set(JSON.parse(localStorage.getItem('jsqr-favs')||'[]'));
let recent=JSON.parse(localStorage.getItem('jsqr-recent')||'[]');
let filter='all',topic='all',query='',active=null,quickTerms=[];
const topics=[...new Set(bank.map(q=>q.topic))];
const norm=s=>(s||'').toLocaleLowerCase('ru').replace(/ё/g,'е');
function save(){localStorage.setItem('jsqr-favs',JSON.stringify([...favorites]));localStorage.setItem('jsqr-recent',JSON.stringify(recent.slice(0,20)));counts()}
function counts(){$('allCount').textContent=bank.length;$('favCount').textContent=favorites.size;$('recentCount').textContent=recent.length}
function renderTopics(){
 const box=$('topics');box.innerHTML='';
 [['all','Все темы'],...topics.map(t=>[t,t])].forEach(([v,label])=>{
  const b=document.createElement('button');b.textContent=label;b.className=topic===v?'active':'';
  b.onclick=()=>{topic=v;renderTopics();renderList()};box.append(b)
 });
}
function filtered(){
 return bank.filter(q=>{
  if(filter==='favorites'&&!favorites.has(q.id))return false;
  if(filter==='recent'&&!recent.includes(q.id))return false;
  if(topic!=='all'&&q.topic!==topic)return false;
  const haystack=norm(q.question+' '+q.answer+' '+q.topic);
  if(query&&!haystack.includes(norm(query)))return false;
  if(quickTerms.length&&!quickTerms.some(term=>haystack.includes(norm(term))))return false;
  return true;
 });
}
function renderList(){
 const list=$('questionList');list.innerHTML='';
 const rows=filtered();$('resultCount').textContent=`${rows.length} из ${bank.length}`;
 $('empty').classList.toggle('hidden',rows.length!==0);
 $('listTitle').textContent=filter==='favorites'?'Избранное':filter==='recent'?'Недавние':query?'Результаты поиска':quickTerms.length?'Поиск по термину':'Все вопросы';
 rows.forEach(q=>{
  const card=document.createElement('article');card.className='question-card';
  const num=document.createElement('div');num.className='qnum';num.textContent=q.id;
  const content=document.createElement('div');content.className='qcontent';
  const title=document.createElement('div');title.className='qtext';title.textContent=q.question;
  const sub=document.createElement('div');sub.className='qtopic';sub.textContent=q.topic;
  content.append(title,sub);
  const right=document.createElement('div');right.className='qright';
  const fav=document.createElement('button');fav.className='mini-fav'+(favorites.has(q.id)?' on':'');fav.textContent=favorites.has(q.id)?'★':'☆';fav.setAttribute('aria-label','В избранное');
  fav.onclick=e=>{e.stopPropagation();toggleFav(q.id);fav.textContent=favorites.has(q.id)?'★':'☆';fav.classList.toggle('on',favorites.has(q.id))};
  const arrow=document.createElement('span');arrow.className='open-arrow';arrow.textContent='›';right.append(fav,arrow);
  card.append(num,content,right);card.onclick=()=>openQuestion(q.id);list.append(card);
 });
}
function toggleFav(id){favorites.has(id)?favorites.delete(id):favorites.add(id);save();renderList();if(active===id)updateFavButton()}
function updateFavButton(){const b=$('detailFav');b.textContent=favorites.has(active)?'★':'☆';b.classList.toggle('on',favorites.has(active))}
function openQuestion(id){
 const q=bank.find(x=>x.id===id);if(!q)return;active=id;
 recent=[id,...recent.filter(x=>x!==id)].slice(0,20);save();
 $('detailNumber').textContent=`Вопрос №${q.id}`;$('detailTopic').textContent=q.topic;
 $('detailQuestion').textContent=q.question;$('detailAnswer').textContent=q.answer;
 updateFavButton();$('detail').classList.remove('hidden');document.body.style.overflow='hidden';
}
function close(){ $('detail').classList.add('hidden');document.body.style.overflow='';active=null;renderList();$('keywordGrid').scrollIntoView({behavior:'smooth',block:'start'})}
function move(delta){const i=bank.findIndex(q=>q.id===active);const q=bank[Math.max(0,Math.min(bank.length-1,i+delta))];if(q)openQuestion(q.id)}
$('search').addEventListener('input',e=>{query=e.target.value.trim();quickTerms=[];updateKeywordButtons();filter='all';setActiveButtons();renderList()});
$('clearSearch').onclick=()=>{$('search').value='';query='';quickTerms=[];updateKeywordButtons();renderList();$('search').focus()};
function updateKeywordButtons(){document.querySelectorAll('.keyword-btn').forEach(b=>b.classList.toggle('active',quickTerms.length>0&&b.dataset.keywords.split('|').some(k=>quickTerms.includes(k))));$('clearKeyword').classList.toggle('hidden',quickTerms.length===0)}
document.querySelectorAll('.keyword-btn').forEach(b=>b.onclick=()=>{const terms=b.dataset.keywords.split('|');const selected=terms.some(k=>quickTerms.includes(k));quickTerms=selected?[]:terms;query='';$('search').value='';filter='all';topic='all';renderTopics();setActiveButtons();updateKeywordButtons();renderList();$('questionList').scrollIntoView({behavior:'smooth',block:'start'})});
$('clearKeyword').onclick=()=>{quickTerms=[];updateKeywordButtons();renderList()};
$('topicToggle').onclick=()=>{$('topics').classList.toggle('hidden');$('topicToggle').textContent=$('topics').classList.contains('hidden')?'Темы ▾':'Темы ▴'};
function setFilter(f){filter=f;topic='all';quickTerms=[];query='';$('search').value='';updateKeywordButtons();renderTopics();setActiveButtons();renderList()}
function setActiveButtons(){document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('selected',b.dataset.filter===filter))}
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));
$('jumpBtn').onclick=()=>{const n=Number($('jumpInput').value);if(n>=1&&n<=bank.length)openQuestion(n);else $('jumpInput').focus()};
$('jumpInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('jumpBtn').click()});
$('detailFav').onclick=()=>toggleFav(active);$('prevBtn').onclick=()=>move(-1);$('nextBtn').onclick=()=>move(1);
$('closeDetail').onclick=close;$('closeDetailBtn').onclick=close;
$('topBtn').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
$('themeBtn').onclick=()=>{document.documentElement.classList.toggle('light');localStorage.setItem('jsqr-light',document.documentElement.classList.contains('light')?'1':'0')};
if(localStorage.getItem('jsqr-light')==='1')document.documentElement.classList.add('light');
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(!$('detail').classList.contains('hidden')){if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}});
counts();renderTopics();renderList();
})();