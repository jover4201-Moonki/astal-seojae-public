'use strict';
/* Astal 서재 — 내 노트(강의 노트) + Google 로그인 화면 (2026-12-21)
   - 로그인 전: 이 브라우저(localStorage)에 저장
   - Google 로그인 후: studio/server.py의 /api/notes에 계정별 저장, 기기에 있던 노트는 한 번 옮겨 담음
   - 로그인 설정은 Google Cloud Console에서 만든 OAuth 클라이언트 ID·보안 비밀을 이 화면에서 입력 */
(function(){
const NOTE_STORE='guide-lecture-notes-v1'
const svg={
 plus:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 search:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>',
 down:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>',
 lock:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 folder:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
 cloud:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4 4 0 0 1 .5 7.96"/><path d="M12 11v7m-3-3 3 3 3-3"/></svg>',
 book:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21"/></svg>',
 edit:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17Z"/><path d="M14.5 7.5l3 3"/></svg>',
 trash:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/></svg>',
 copy:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
 google:'<svg class="gLogo" aria-hidden="true" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
  caret:'<svg class="haCaret" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  upload:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/></svg>',
  file:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v5h5M10 12h5M10 16h4"/></svg>',
  sort:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8l4-4 4 4M8 4v16M12 16l4 4 4-4M16 20V4"/></svg>'
}
const state={user:null,configured:false,redirectUri:'',clientId:'',hasSecret:false,available:(location.protocol==='http:'||location.protocol==='https:')&&(location.hostname==='127.0.0.1'||location.hostname==='localhost')&&location.port==='18765',meFetched:false,notes:[],studioNotes:[],subject:'all',monthOnly:false,sort:'date-desc',query:'',loading:true,loadToken:0}
let headerMenuOpen=false
const attr=s=>esc(String(s??'')).replaceAll('"','&quot;')
const html=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function todayKST(){return new Date(Date.now()+9*3600*1000).toISOString().slice(0,10)}
function nowISO(){return new Date().toISOString()}
function fmtDate(d){return /^\d{4}-\d{2}-\d{2}$/.test(String(d||''))?String(d).replaceAll('-','.'):String(d||'')}
function fmtWhen(iso){const t=Date.parse(iso);if(!Number.isFinite(t))return '';const k=new Date(t+9*3600*1000);return k.toISOString().slice(0,10).replaceAll('-','.')}
const isStudio=n=>!!(n&&n.studio)
const allNotes=()=>state.notes.concat(state.studioNotes)
function subjectOf(n){if(isStudio(n))return '노트 만들기';return (n.subject||'').trim()||'과목 없음'}
function toneOf(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h%4}
function genId(){return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function loadGuest(){try{const a=JSON.parse(localStorage.getItem(NOTE_STORE)||'[]');return Array.isArray(a)?a.filter(n=>n&&typeof n==='object'&&n.id&&n.title):[]}catch{return []}}
function saveGuest(list){try{localStorage.setItem(NOTE_STORE,JSON.stringify(list));return true}catch{notify('이 창에서는 노트를 저장할 수 없어요. 저장 공간을 확인해 주세요.');return false}}
function clearGuest(){try{localStorage.removeItem(NOTE_STORE)}catch{}}

function refreshAccount(){
 const box=document.querySelector('#notesAccount');if(!box)return
 if(state.loading){box.innerHTML='<div class="accountCard"><div class="accountHead"><span class="accountG loading">'+svg.cloud+'</span><div><strong>계정 확인 중…</strong><span class="accountBadge local">잠시만 기다려 주세요</span></div></div></div>';return}
 if(!state.available){box.innerHTML='<div class="accountCard"><div class="accountHead"><span class="accountG">'+svg.lock+'</span><div><strong>이 기기에 저장 중</strong><span class="accountBadge local">로그인 없이 사용</span></div></div><p class="accountNote">Google 로그인은 <b>서재 실행.cmd</b>로 열었을 때 쓸 수 있어요. 지금 쓴 노트는 이 브라우저에 저장돼요.</p></div>';return}
 if(state.user){
  const name=state.user.name||'이름 없음',email=state.user.email||''
  const initial=(name.trim()[0]||email[0]||'?').toUpperCase()
  box.innerHTML='<div class="accountCard signed"><div class="accountTop"><span class="accountAvatar" aria-hidden="true">'+html(initial)+'</span><div class="accountWho"><strong>'+html(name)+'</strong><span>'+html(email)+'</span></div></div><span class="accountBadge server">'+svg.cloud+'Google 계정에 저장 중</span><p class="accountNote">이 계정의 노트는 이 컴퓨터 서재에 보관돼요. 다른 브라우저에서 같은 계정으로 로그인해도 이어서 볼 수 있어요.</p><div class="accountLinks"><button type="button" class="notesGhost small" data-account-logout>로그아웃</button></div></div>';return
 }
 const btn=state.configured?'<a class="googleBtn" href="/auth/google">'+svg.google+'Google로 로그인</a>':'<button type="button" class="googleBtn" data-account-setup>'+svg.google+'Google로 로그인</button>'
 const msg=state.configured?'로그인하면 노트가 내 Google 계정에 보관되고, 이 기기에 있던 노트도 한 번에 옮겨져요.':'아직 Google 로그인 설정 전이에요. 버튼을 누르면 5분이면 준비할 수 있는 설정 창이 열려요.'
 box.innerHTML='<div class="accountCard"><div class="accountHead"><span class="accountG">'+svg.google+'</span><div><strong>나만의 서재</strong><span class="accountBadge local">이 기기에 저장 중</span></div></div><p class="accountNote">'+msg+'</p>'+btn+'<div class="accountLinks"><button type="button" class="linkBtn" data-account-setup>'+(state.configured?'Google 로그인 설정 바꾸기':'Google 로그인 설정하기')+'</button></div></div>'
}
function statsData(){
 const notes=allNotes(),manual=state.notes,ym=todayKST().slice(0,7)
 const subjects=new Set(manual.map(n=>String(n.subject||'').trim()).filter(Boolean))
 return {total:notes.length,subjects:subjects.size,month:notes.filter(n=>String(n.date||'').startsWith(ym)).length}
}
function refreshStats(){
 const box=document.querySelector('#notesStats');if(!box)return
 if(state.loading){box.innerHTML='<div class="noteStat"><b>–</b><span>전체 노트</span></div><div class="noteStat"><b>–</b><span>과목</span></div><div class="noteStat"><b>–</b><span>이번 달</span></div>';return}
 const s=statsData(),allActive=!state.monthOnly&&state.subject==='all',subjectActive=!state.monthOnly&&state.subject!=='all'
 const card=(stat,value,label,active)=>'<button type="button" class="noteStat'+(active?' active':'')+'" data-stat="'+stat+'" aria-pressed="'+(active?'true':'false')+'"><b>'+value+'</b><span>'+label+'</span></button>'
 box.innerHTML=card('all',s.total,'전체 노트',allActive)+card('subject',s.subjects,'과목',subjectActive)+card('month',s.month,'이번 달',state.monthOnly)
}
function subjectCounts(){
 const map=new Map()
 for(const n of allNotes()){const s=subjectOf(n);map.set(s,(map.get(s)||0)+1)}
 return [...map.entries()].sort((a,b)=>a[0].localeCompare(b[0],'ko'))
}
function refreshChips(){
 const box=document.querySelector('#notesChips');if(!box)return
 if(state.loading){box.innerHTML='';return}
 const list=subjectCounts(),all=allNotes()
 if(!all.length){box.innerHTML='';return}
 if(state.subject!=='all'&&state.subject!=='__any'&&!list.some(([s])=>s===state.subject))state.subject='all'
 let out='<button type="button" class="noteChip'+(state.subject==='all'?' active':'')+'" data-subject="all" aria-pressed="'+(state.subject==='all')+'">전체 <i>'+all.length+'</i></button>'
 for(const [s,c] of list)out+='<button type="button" class="noteChip tone-'+toneOf(s)+(state.subject===s?' active':'')+'" data-subject="'+attr(s)+'" aria-pressed="'+(state.subject===s)+'">'+html(s)+' <i>'+c+'</i></button>'
 box.innerHTML=out
}
function visibleNotes(){
 const q=state.query.trim().toLowerCase(),ym=todayKST().slice(0,7)
 const list=allNotes().filter(n=>{
  if(state.monthOnly&&!String(n.date||'').startsWith(ym))return false
  if(state.subject==='__any'){if(!String(n.subject||'').trim()||isStudio(n))return false}
  else if(state.subject!=='all'&&subjectOf(n)!==state.subject)return false
  if(!q)return true
  return (String(n.title||'')+' '+subjectOf(n)+' '+String(n.content||'')+' '+String(n.summary||'')).toLowerCase().includes(q)
 })
 const stamp=n=>String(n.updatedAt||n.createdAt||'')
 const day=n=>/^\d{4}-\d{2}-\d{2}$/.test(String(n.date||''))?String(n.date):''
 const byNewest=(a,b)=>(day(b)||'0000-00-00').localeCompare(day(a)||'0000-00-00')||stamp(b).localeCompare(stamp(a))
 const byOldest=(a,b)=>(day(a)||'9999-99-99').localeCompare(day(b)||'9999-99-99')||stamp(a).localeCompare(stamp(b))
 const sorters={
  'date-desc':byNewest,
  'date-asc':byOldest,
  'updated-desc':(a,b)=>stamp(b).localeCompare(stamp(a))||byNewest(a,b),
  'title':(a,b)=>String(a.title||'').localeCompare(String(b.title||''),'ko')||byNewest(a,b),
  'subject':(a,b)=>subjectOf(a).localeCompare(subjectOf(b),'ko')||byNewest(a,b)
 }
 return list.sort(sorters[state.sort]||byNewest)
}
function refreshList(){
 const grid=document.querySelector('#notesGrid'),count=document.querySelector('#notesCount');if(!grid)return
 if(state.loading){if(count)count.textContent='0';grid.innerHTML='<div class="notesLoading" role="status">노트를 불러오는 중이에요…</div>';return}
 const list=visibleNotes()
 if(count)count.textContent=String(list.length)
 if(!allNotes().length){
  grid.innerHTML='<div class="notesEmpty"><div class="notesEmptyArt">'+svg.book+'</div><h3>아직 기록한 강의 노트가 없어요</h3><p>첫 강의 노트를 기록해 보세요. 제목과 과목, 날짜만 정하면 바로 서재에 꽂혀요.</p><button type="button" class="cta" data-note-new>'+svg.plus+' 첫 노트 쓰기</button></div>'
  return
 }
 if(!list.length){
  grid.innerHTML='<div class="notesEmpty"><div class="notesEmptyArt">'+svg.search+'</div><h3>조건에 맞는 노트가 없어요</h3><p>검색어를 바꾸거나 다른 과목을 골라 보세요.</p><button type="button" class="notesGhost" data-filter-reset>조건 초기화</button></div>'
  return
 }
 grid.innerHTML=list.map(n=>{
  const subj=subjectOf(n),body=String(n.content||n.summary||'').trim(),when=n.updatedAt||n.createdAt
  if(isStudio(n)){
   const id=attr(n.studioId||'')
   return '<div class="noteCard studioCard" data-note-id="'+attr(n.id)+'">'+
    '<div class="noteCardTop"><span class="noteSubject tone-2">'+html(subj)+'</span><time datetime="'+attr(n.date||'')+'">'+html(fmtDate(n.date))+'</time></div>'+
    '<button type="button" class="noteTitle" data-studio-open="'+id+'">'+html(n.title)+'</button>'+
    '<p class="noteBody">'+html(body)+'</p>'+
    '<div class="noteCardFoot"><span class="noteMeta">'+(when?'만든 날 '+html(fmtWhen(when)):'')+'</span><span class="noteCardActions"><button type="button" data-studio-open="'+id+'" aria-label="'+attr(n.title)+' 보기">'+svg.book+'보기</button><a href="/api/jobs/'+id+'/files/note.pdf" target="_blank" rel="noopener" aria-label="'+attr(n.title)+' PDF 열기">'+svg.file+'PDF</a></span></div></div>'
  }
  return '<div class="noteCard" data-note-id="'+attr(n.id)+'">'+
   '<div class="noteCardTop"><span class="noteSubject tone-'+toneOf(subj)+'">'+html(subj)+'</span><time datetime="'+attr(n.date||'')+'">'+html(fmtDate(n.date))+'</time></div>'+
   '<button type="button" class="noteTitle" data-note-edit="'+attr(n.id)+'">'+html(n.title)+'</button>'+
   '<p class="noteBody">'+html(body)+'</p>'+
   '<div class="noteCardFoot"><span class="noteMeta">'+(when?'수정 '+html(fmtWhen(when)):'')+'</span><span class="noteCardActions"><button type="button" data-note-edit="'+attr(n.id)+'" aria-label="'+attr(n.title)+' 고치기">'+svg.edit+'고치기</button><button type="button" class="danger" data-note-del="'+attr(n.id)+'" aria-label="'+attr(n.title)+' 지우기">'+svg.trash+'지우기</button></span></div></div>'
 }).join('')
}
function refreshExport(){
 const md=document.querySelector('#notesExportMd'),js=document.querySelector('#notesExportJson');if(!md||!js)return
 md.disabled=state.loading||!allNotes().length
 js.disabled=state.loading||!state.notes.length
}
function refreshAll(){refreshHeaderAuth();refreshAccount();refreshStats();refreshChips();refreshList();refreshExport()}

function headerLoginHref(){return location.hash==='#notes'?'/auth/google':'/auth/google?next=home'}
function refreshHeaderAuth(){
 const box=document.querySelector('#headerAuth');if(!box)return
 if(!state.available){box.hidden=true;box.innerHTML='';return}
 box.hidden=false
 if(!state.meFetched&&!state.user){box.innerHTML='<span class="headerAuthBtn headerAuthLoading" role="status" aria-label="계정 확인 중"></span>';return}
 if(state.user){
  const name=state.user.name||'이름 없음',email=state.user.email||''
  const initial=(name.trim()[0]||email[0]||'?').toUpperCase()
  box.innerHTML='<button type="button" class="headerAuthBtn" data-header-auth-toggle aria-haspopup="menu" aria-expanded="'+headerMenuOpen+'" aria-controls="headerAuthMenu" aria-label="계정 메뉴: '+attr(name)+'" title="'+attr(name)+' 계정"><span class="haAvatar" aria-hidden="true">'+html(initial)+'</span><span class="haText haName">'+html(name)+'</span>'+svg.caret+'</button>'+
   '<div class="headerAuthMenu" id="headerAuthMenu" role="menu" aria-label="계정 메뉴"'+(headerMenuOpen?'':' hidden')+'>'+
    '<div class="haWho"><span class="accountAvatar" aria-hidden="true">'+html(initial)+'</span><div class="accountWho"><strong>'+html(name)+'</strong><span>'+html(email)+'</span></div></div>'+
    '<span class="accountBadge server">'+svg.cloud+'Google 계정에 저장 중</span>'+
    '<div class="haMenuLinks"><a class="haMenuItem" role="menuitem" href="#notes">내 노트 열기</a><button type="button" class="haMenuItem" role="menuitem" data-header-logout>로그아웃</button></div>'+
   '</div>'
  return
 }
 const inner=svg.google+'<span class="haText">Google로 로그인</span>'
 if(state.configured)box.innerHTML='<a class="headerAuthBtn" href="'+attr(headerLoginHref())+'" aria-label="Google로 로그인" title="Google로 로그인">'+inner+'</a>'
 else box.innerHTML='<button type="button" class="headerAuthBtn" data-header-setup aria-label="Google로 로그인" title="Google 로그인 설정">'+inner+'</button>'
}
function initHeaderAuth(){
 const box=document.querySelector('#headerAuth');if(!box)return
 if(!state.available){state.meFetched=true;refreshHeaderAuth();return}
 refreshHeaderAuth()
 api('/api/me').then(me=>{
  state.available=true;state.configured=!!me.configured;state.redirectUri=me.redirectUri||'';state.clientId=me.clientId||'';state.hasSecret=!!me.hasSecret;state.user=me.user||null;state.meFetched=true
  refreshHeaderAuth()
 }).catch(()=>{state.available=false;state.meFetched=true;refreshHeaderAuth()})
}
async function logoutAccount(){
 try{
  await api('/api/logout',{method:'POST'})
  state.user=null;state.notes=loadGuest();headerMenuOpen=false
  notify('로그아웃했어요. 이제 이 기기에 저장돼요.')
  refreshHeaderAuth();if(document.querySelector('#notesAccount'))refreshAll()
 }catch(err){notify(err.message)}
}
document.addEventListener('click',e=>{
 const toggle=e.target.closest('[data-header-auth-toggle]')
 if(toggle){headerMenuOpen=!headerMenuOpen;refreshHeaderAuth();if(headerMenuOpen){const first=document.querySelector('#headerAuthMenu .haMenuItem');if(first)setTimeout(()=>first.focus(),0)}return}
 if(e.target.closest('[data-header-logout]')){logoutAccount();return}
 if(e.target.closest('[data-header-setup]')){openGoogleSetup();return}
 if(e.target.closest('#headerAuth .headerAuthMenu a')){headerMenuOpen=false;refreshHeaderAuth();return}
 if(headerMenuOpen&&!e.target.closest('#headerAuth')){headerMenuOpen=false;refreshHeaderAuth()}
})
document.addEventListener('keydown',e=>{
 if(!headerMenuOpen)return
 if(e.key==='Escape'){headerMenuOpen=false;refreshHeaderAuth();const t=document.querySelector('[data-header-auth-toggle]');if(t)t.focus()}
})
window.addEventListener('hashchange',()=>{headerMenuOpen=false;refreshHeaderAuth()})

async function api(path,options={}){
 const opt={credentials:'same-origin',...options}
 if(opt.body&&typeof opt.body!=='string'&&!(opt.body instanceof FormData)){opt.headers={'Content-Type':'application/json',...(opt.headers||{})};opt.body=JSON.stringify(opt.body)}
 const r=await fetch(path,opt)
 let data={};try{data=await r.json()}catch{}
 if(!r.ok)throw Object.assign(new Error(data.error||'요청을 처리하지 못했어요.'),{status:r.status})
 return data
}
async function initNotes(){
 const token=++state.loadToken
 state.loading=true;state.studioNotes=[];refreshAll()
 if(!state.available){state.notes=loadGuest();state.loading=false;if(token===state.loadToken)refreshAll();return}
 let studio=[]
 try{const s=await api('/api/studio-notes');if(Array.isArray(s.notes))studio=s.notes.map(n=>({...n,studio:true}))}catch{}
 try{
  const me=await api('/api/me')
  if(token!==state.loadToken)return
  state.available=true;state.configured=!!me.configured;state.redirectUri=me.redirectUri||'';state.clientId=me.clientId||'';state.hasSecret=!!me.hasSecret;state.user=me.user||null;state.meFetched=true
  if(state.user){
   let data=await api('/api/notes');let notes=Array.isArray(data.notes)?data.notes:[]
   const guest=loadGuest()
   if(guest.length){
    let moved=0
    for(const g of guest){try{const res=await api('/api/notes',{method:'POST',body:{title:g.title||'제목 없음',subject:g.subject||'',date:g.date||'',content:g.content||'(내용 없음)'}});notes=res.notes||notes;moved++}catch{}}
    if(moved){clearGuest();notify('이 기기에 있던 노트 '+moved+'개를 계정으로 옮겼어요.')}
   }
   state.notes=notes
  }else state.notes=loadGuest()
 }catch(err){
  if(token!==state.loadToken)return
  if(err.status===401){state.user=null;state.notes=loadGuest()}
  else{state.available=false;state.notes=loadGuest()}
  state.meFetched=true
 }
 if(token!==state.loadToken)return
 state.studioNotes=studio
 state.loading=false;refreshAll()
}

async function openStudioNote(id){
 if(!id)return
 dialog.className='noteEditor studioNoteDialog'
 dialog.innerHTML='<div class="noteEditorHead"><div><small>노트 만들기 결과</small><strong id="dt">불러오는 중…</strong></div>'+btn('close','close','닫기')+'</div>'
 dialog.showModal()
 try{
  const job=await api('/api/jobs/'+encodeURIComponent(id)),n=job.note||{},base='/api/jobs/'+encodeURIComponent(job.id)+'/files/'
  const section=s=>'<section class="studioNoteSection"><h3>'+html(s.title||'')+'</h3>'+(s.lecture?'<div><b>강의 요지</b><p>'+html(s.lecture)+'</p></div>':'')+(s.easy?'<div><b>쉬운 해설</b><p>'+html(s.easy)+'</p></div>':'')+(s.check?'<div><b>검증 및 보완</b><p>'+html(s.check)+'</p></div>':'')+'</section>'
  const meta=[n.date?'강의일 '+fmtDate(n.date):'',n.version||'',n.status||''].filter(Boolean).map(html).join(' · ')
  dialog.innerHTML='<div class="noteEditorHead"><div><small>노트 만들기 결과</small><strong id="dt">'+html(job.title||n.title||'노트')+'</strong></div>'+btn('close','close','닫기')+'</div>'+
   '<p class="studioNoteMeta">'+meta+'</p>'+
   '<div class="studioNoteDownloads"><a href="'+base+'note.docx" download>'+svg.down+'DOCX</a><a href="'+base+'note.pdf" download>'+svg.down+'PDF</a><a href="'+base+'note.hwpx" download>'+svg.down+'HWPX</a></div>'+
   (n.summary?'<div class="studioNoteSummary"><b>요약</b><p>'+html(n.summary)+'</p></div>':'')+
   ((n.sections||[]).map(section).join('')||'<p>본문 미리보기가 없어요.</p>')+
   '<div class="studioNoteClose"><button type="button" class="cta" data-studio-close>닫기</button></div>'
  const close=dialog.querySelector('[data-studio-close]');if(close)close.onclick=()=>dialog.close()
 }catch(err){
  dialog.innerHTML='<div class="noteEditorHead"><div><small>노트 만들기 결과</small><strong id="dt">불러오지 못했어요</strong></div>'+btn('close','close','닫기')+'</div><p class="noteError" role="alert">'+html(err.message||'노트를 불러오지 못했어요.')+'</p>'
 }
}

function openGoogleSetup(){
 if(!state.available||location.protocol==='file:'){notify('Google 로그인은 서재 실행.cmd로 열었을 때 설정할 수 있어요.');return}
 const redirect=state.redirectUri||'http://127.0.0.1:18765/auth/google/callback'
 dialog.className='googleSetup'
 dialog.innerHTML='<div class="row"><strong id="dt">Google 로그인 설정</strong>'+btn('close','close','닫기')+'</div>'+
  '<p class="setupLead">내 Google 계정으로 로그인하려면 Google Cloud에서 <b>OAuth 클라이언트</b>를 하나 만들어 아래에 붙여 넣어요. 5분이면 돼요.</p>'+
  '<ol class="setupSteps"><li><a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">Google Cloud 사용자 인증 정보</a>에 접속해 프로젝트를 하나 만들어요.</li>'+
  '<li><a href="https://console.cloud.google.com/apis/credentials/consent" target="_blank" rel="noopener">OAuth 동의 화면</a>에서 앱 이름을 적고, 사용자 유형은 <b>외부</b>로 골라요. <b>테스트 사용자</b>에 내 Google 이메일을 추가해요.</li>'+
  '<li><b>사용자 인증 정보 만들기 → OAuth 클라이언트 ID</b>에서 애플리케이션 유형을 <b>웹 애플리케이션</b>으로 고르고, 승인된 리디렉션 URI에 아래 주소를 그대로 붙여 넣어요.</li>'+
  '<li>만들어진 <b>클라이언트 ID</b>와 <b>클라이언트 보안 비밀</b>을 아래 칸에 붙여 넣고 <b>설정 저장</b>을 눌러요.</li></ol>'+
  '<div class="redirectBox"><span>승인된 리디렉션 URI</span><div class="redirectLine"><code id="oauthRedirect">'+html(redirect)+'</code><button type="button" class="notesTool small" data-setup="copy">'+svg.copy+'복사</button></div></div>'+
  '<form id="googleSetupForm" class="setupForm" novalidate><label>클라이언트 ID<input name="client_id" maxlength="240" autocomplete="off" placeholder="1234567890-xxxx.apps.googleusercontent.com" value="'+attr(state.clientId||'')+'"></label>'+
  '<label>클라이언트 보안 비밀<input name="client_secret" type="password" maxlength="240" autocomplete="new-password" placeholder="'+(state.hasSecret?'저장돼 있어요. 바꿀 때만 새로 입력하세요.':'GOCSPX-…')+'"></label>'+
  '<p class="noteError setupError" role="alert"></p><div class="setupFoot"><small>이 값은 이 컴퓨터의 <code>studio/google_oauth.json</code>에만 저장되고 화면·GitHub에는 올라가지 않아요.</small><div><button type="button" class="notesGhost" data-setup="cancel">닫기</button><button type="submit" class="cta">설정 저장</button></div></div></form>'
 const form=dialog.querySelector('#googleSetupForm'),err=dialog.querySelector('.setupError')
 dialog.querySelector('[data-setup="copy"]').onclick=async()=>{
  try{await navigator.clipboard.writeText(redirect);notify('리디렉션 URI를 복사했어요.')}catch{const r=document.querySelector('#oauthRedirect');const s=getSelection(),g=document.createRange();g.selectNodeContents(r);s.removeAllRanges();s.addRange(g);notify('주소를 선택했어요. Ctrl+C로 복사해 주세요.')}
 }
 dialog.querySelector('[data-setup="cancel"]').onclick=()=>dialog.close()
 form.onsubmit=async e=>{
  e.preventDefault();err.textContent=''
  const cid=form.elements.client_id.value.trim(),sec=form.elements.client_secret.value.trim()
  if(!cid){err.textContent='클라이언트 ID를 붙여 넣어 주세요.';form.elements.client_id.focus();return}
  if(!state.hasSecret&&!sec){err.textContent='클라이언트 보안 비밀을 붙여 넣어 주세요.';form.elements.client_secret.focus();return}
  const submit=form.querySelector('[type=submit]');submit.disabled=true;submit.textContent='저장 중…'
  try{
   await api('/api/oauth-config',{method:'POST',body:{client_id:cid,client_secret:sec}})
   state.configured=true;state.clientId=cid;state.hasSecret=true
   dialog.close();notify('Google 로그인 설정을 저장했어요. 이제 Google로 로그인할 수 있어요.');refreshAccount();refreshHeaderAuth()
  }catch(ex){err.textContent=ex.message}
  finally{submit.disabled=false;submit.textContent='설정 저장'}
 }
 dialog.showModal()
}

function openEditor(id){
 const note=id?state.notes.find(n=>n.id===id):null
 const today=todayKST()
 const subjects=[...new Set(state.notes.map(n=>n.subject).filter(Boolean))]
 dialog.className='noteEditor'
 dialog.innerHTML='<div class="noteEditorHead"><div><small>'+(note?'노트 고치기':'새 노트')+'</small><strong id="dt">'+(note?'강의 노트 고치기':'강의 노트 쓰기')+'</strong></div>'+btn('close','close','닫기')+'</div>'+
  '<form id="noteForm" class="noteForm" novalidate><input type="hidden" name="id" value="'+attr(note?note.id:'')+'">'+
  '<label>제목<input name="title" maxlength="120" autocomplete="off" placeholder="예: 투자의 그릇 5장 정리" value="'+attr(note?note.title:'')+'"></label>'+
  '<div class="noteFormRow"><label>과목 (선택)<input name="subject" maxlength="40" list="noteSubjectList" autocomplete="off" placeholder="예: 투자 심리, 재무제표" value="'+attr(note?note.subject:'')+'"><datalist id="noteSubjectList">'+subjects.map(s=>'<option value="'+attr(s)+'"></option>').join('')+'</datalist></label>'+
  '<label>날짜<input type="date" name="date" value="'+attr(note&&note.date?note.date:today)+'"></label></div>'+
  '<label>내용<textarea name="content" rows="9" maxlength="20000" placeholder="강의에서 기억에 남은 내용, 내 생각, 나중에 다시 볼 질문을 자유롭게 적어 보세요.">'+html(note?note.content:'')+'</textarea></label>'+
  '<p class="noteError" role="alert"></p><div class="noteFormFoot">'+(note?'<button type="button" class="noteDeleteBtn" data-editor="delete">'+svg.trash+'이 노트 지우기</button>':'<span></span>')+'<div class="noteFormBtns"><button type="button" class="notesGhost" data-editor="cancel">닫기</button><button type="submit" class="cta noteSaveBtn">'+(note?'고치기 저장':'노트 저장')+'</button></div></div></form>'
 const form=dialog.querySelector('#noteForm'),err=dialog.querySelector('.noteError')
 dialog.querySelector('[data-editor="cancel"]').onclick=()=>dialog.close()
 const del=dialog.querySelector('[data-editor="delete"]');if(del)del.onclick=async()=>{if(await removeNote(note.id))dialog.close()}
 form.onsubmit=async e=>{
  e.preventDefault();err.textContent=''
  const title=form.elements.title.value.trim(),subject=form.elements.subject.value.trim(),date=form.elements.date.value||today,content=form.elements.content.value.trim()
  if(!title){err.textContent='노트 제목을 적어 주세요.';form.elements.title.focus();return}
  if(!content){err.textContent='노트 내용을 적어 주세요.';form.elements.content.focus();return}
  if(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date)){err.textContent='날짜를 다시 골라 주세요.';form.elements.date.focus();return}
  const submit=form.querySelector('.noteSaveBtn');submit.disabled=true;submit.textContent='저장 중…'
  try{
   await saveNote({title,subject,date,content},note)
   if(dialog.open)dialog.close()
  }catch(ex){err.textContent=ex.message;submit.disabled=false;submit.textContent=note?'고치기 저장':'노트 저장'}
 }
 dialog.showModal()
 setTimeout(()=>{if(dialog.open)form.elements.title.focus()},30)
}

async function saveNote(payload,existing){
 if(state.user){
  try{
   const body={...payload};if(existing)body.id=existing.id
   const res=await api('/api/notes',{method:'POST',body})
   state.notes=Array.isArray(res.notes)?res.notes:state.notes
   notify(existing?'노트를 고쳤어요.':'노트를 저장했어요.')
   refreshAll();return
  }catch(err){
   if(err.status===401){
    state.user=null;notify('로그인이 풀려 이 기기에 저장했어요. 다시 로그인하면 계정으로 옮겨요.')
   }else throw err
  }
 }
 const now=nowISO(),notes=state.notes.slice()
 if(existing){const i=notes.findIndex(n=>n.id===existing.id);if(i>=0)notes[i]={...notes[i],...payload,updatedAt:now}}
 else notes.push({id:genId(),...payload,createdAt:now,updatedAt:now})
 if(!saveGuest(notes))throw Error('이 브라우저에 노트를 저장하지 못했어요.')
 state.notes=notes
 if(state.user){try{const res=await api('/api/notes',{method:'POST',body:payload});state.notes=Array.isArray(res.notes)?res.notes:state.notes;clearGuest()}catch{}}
 notify(existing?'노트를 고쳤어요.':'노트를 저장했어요.')
 refreshAll()
}
async function removeNote(id){
 const note=state.notes.find(n=>n.id===id);if(!note)return true
 if(!confirm('「'+(note.title||'노트')+'」를 지울까요? 되돌릴 수 없어요.'))return false
 if(state.user){
  try{const res=await api('/api/notes/'+encodeURIComponent(id),{method:'DELETE'});state.notes=Array.isArray(res.notes)?res.notes:state.notes;notify('노트를 지웠어요.');refreshAll();return true}
  catch(err){if(err.status===401){state.user=null}else{notify(err.message);return false}}
 }
 state.notes=state.notes.filter(n=>n.id!==id);saveGuest(state.notes);notify('노트를 지웠어요.');refreshAll();return true
}
function download(name,text,type){
 const blob=new Blob([text],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),400)
}
function exportMarkdown(){
 const list=visibleNotes();if(!list.length)return
 const lines=['# Astal 서재 — 내 강의 노트','','내보낸 날짜: '+todayKST(),'노트 '+list.length+'개','']
 for(const n of list){lines.push('## '+(n.title||'제목 없음'),'- 과목: '+subjectOf(n),'- 날짜: '+(n.date||''),'',String(n.content||'').trim(),'','---','')}
 download('astal-notes-'+todayKST()+'.md',lines.join('\n'),'text/markdown;charset=utf-8');notify('노트 '+list.length+'개를 Markdown 파일로 저장했어요.')
}
function exportJson(){
 if(!state.notes.length)return
 download('astal-notes-backup-'+todayKST()+'.json',JSON.stringify({app:'Astal 서재',exportedAt:nowISO(),notes:state.notes},null,2),'application/json;charset=utf-8');notify('노트 '+state.notes.length+'개를 JSON으로 백업했어요.')
}

const PDF_MAX_FILES=20,PDF_MAX_BYTES=25*1024*1024,PDF_MAX_TOTAL=60*1024*1024,MAX_NOTES=500
function fileSizeText(n){return n>=1048576?(n/1048576).toFixed(1)+'MB':Math.max(1,Math.round(n/1024))+'KB'}
function resetNoteFilters(){state.subject='all';state.monthOnly=false;state.query='';const s=document.querySelector('#notesSearchInput');if(s)s.value=''}
async function importExtractedNotes(raw){
 const items=(Array.isArray(raw)?raw:[]).map(n=>{
  const title=String(n&&n.title||'').trim().slice(0,120)||'제목 없음'
  const content=String(n&&n.content||'').trim().slice(0,20000)
  const date=/^\d{4}-\d{2}-\d{2}$/.test(String(n&&n.date||''))?String(n.date):todayKST()
  const subject=String(n&&n.subject||'').trim().slice(0,40)
  return {title,subject,date,content}
 }).filter(n=>n.content)
 if(!items.length)throw Error('만들 노트 내용을 찾지 못했어요.')
 if(state.notes.length+items.length>MAX_NOTES)throw Error('노트는 500개까지 저장할 수 있어요. 남은 자리('+Math.max(0,MAX_NOTES-state.notes.length)+'개)보다 가져올 노트가 많아요.')
 if(state.user){
  try{
   const res=await api('/api/notes/import',{method:'POST',body:{notes:items}})
   state.notes=Array.isArray(res.notes)?res.notes:state.notes
   resetNoteFilters();refreshAll();return items.length
  }catch(err){
   if(err.status===401){
    state.user=null;state.notes=loadGuest();resetNoteFilters();refreshAll()
    throw Error('로그인이 풀려 저장하지 못했어요. 다시 로그인한 뒤 다시 시도해 주세요.')
   }
   throw err
  }
 }
 const base=Date.now(),notes=state.notes.slice()
 items.forEach((it,i)=>{const stamp=new Date(base-i).toISOString();notes.push({id:genId(),...it,createdAt:stamp,updatedAt:stamp})})
 if(notes.length>MAX_NOTES)throw Error('노트는 500개까지 저장할 수 있어요.')
 if(!saveGuest(notes))throw Error('이 브라우저에 저장할 공간이 부족해요. 노트를 내보내고 일부를 지운 뒤 다시 시도해 주세요.')
 state.notes=notes;resetNoteFilters();refreshAll();return items.length
}
function openPdfImport(){
 if(location.protocol==='file:'||!state.available){notify('PDF 가져오기는 서재 실행.cmd로 열었을 때 쓸 수 있어요.');return}
 const today=todayKST()
 const subjects=[...new Set(state.notes.map(n=>n.subject).filter(Boolean))]
 dialog.className='noteEditor pdfImport'
 dialog.innerHTML='<div class="noteEditorHead"><div><small>PDF 가져오기</small><strong id="dt">PDF를 내 노트로</strong></div>'+btn('close','close','닫기')+'</div>'+
  '<form id="pdfForm" class="noteForm pdfForm" novalidate>'+
  '<p class="pdfLead">PDF를 여러 개 한 번에 고르면 파일마다 노트가 만들어져요. 글자가 많은 PDF는 내용이 이어지도록 여러 노트로 나뉘어 저장돼요.</p>'+
  '<label class="pdfPicker" for="pdfFiles"><span class="pdfPickTitle">'+svg.upload+'PDF 파일 고르기</span><input type="file" id="pdfFiles" name="files" accept="application/pdf,.pdf" multiple><small>한 번에 20개까지 · PDF 하나 25MB까지 · 글자가 들어 있는 PDF만 읽을 수 있어요. 스캔한 이미지 PDF는 지원하지 않아요.</small></label>'+
  '<div class="pdfFileList" id="pdfFileList" aria-live="polite" hidden></div>'+
  '<div class="noteFormRow"><label>과목 (선택)<input name="subject" maxlength="40" list="pdfSubjectList" autocomplete="off" placeholder="예: 투자 심리, 재무제표"><datalist id="pdfSubjectList">'+subjects.map(s=>'<option value="'+attr(s)+'"></option>').join('')+'</datalist></label>'+
  '<label>날짜<input type="date" name="date" value="'+attr(today)+'"></label></div>'+
  '<p class="noteError pdfError" role="alert"></p>'+
  '<div class="noteFormFoot"><span class="pdfHint">제목은 PDF 파일 이름으로 정해져요. 내용은 PDF의 글자를 그대로 옮겨 담아요.</span><div class="noteFormBtns"><button type="button" class="notesGhost" data-pdf-cancel>닫기</button><button type="submit" class="cta noteSaveBtn pdfSubmit">'+svg.upload+'노트로 만들기</button></div></div>'+
  '</form>'
 const form=dialog.querySelector('#pdfForm'),input=dialog.querySelector('#pdfFiles'),list=dialog.querySelector('#pdfFileList'),err=dialog.querySelector('.pdfError'),submit=dialog.querySelector('.pdfSubmit'),picker=dialog.querySelector('.pdfPicker')
 dialog.querySelector('[data-pdf-cancel]').onclick=()=>dialog.close()
 const renderFiles=()=>{
  const files=[...input.files]
  if(!files.length){list.hidden=true;list.innerHTML='';return}
  list.hidden=false
  list.innerHTML=files.map(f=>'<div class="pdfFile">'+svg.file+'<span class="pdfFileName">'+html(f.name)+'</span><small>'+fileSizeText(f.size)+'</small></div>').join('')
 }
 input.onchange=()=>{err.textContent='';renderFiles()}
 let busy=false
 dialog.oncancel=e=>{if(busy)e.preventDefault()}
 picker.ondragover=e=>{e.preventDefault();picker.classList.add('dragging')}
 picker.ondragleave=()=>picker.classList.remove('dragging')
 picker.ondrop=e=>{e.preventDefault();picker.classList.remove('dragging');if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){try{const dt=new DataTransfer();for(const f of e.dataTransfer.files)dt.items.add(f);input.files=dt.files;err.textContent='';renderFiles()}catch{err.textContent='끌어다 놓은 파일을 읽지 못했어요. 파일 고르기를 눌러 골라 주세요.'}}}
 const showResult=({imported,failed,importErr})=>{
  dialog.innerHTML='<div class="noteEditorHead"><div><small>PDF 가져오기</small><strong id="dt">PDF 가져오기 결과</strong></div>'+btn('close','close','닫기')+'</div>'+
   '<div class="pdfResult">'+
    (imported?'<p class="pdfResultOk">노트 '+imported+'개를 만들었어요.</p>':'')+
    (importErr?'<p class="noteError" role="alert">'+html(importErr)+'</p>':'')+
    (!imported&&!importErr?'<p class="noteError" role="alert">노트를 만들지 못했어요.</p>':'')+
    (failed.length?'<div class="pdfFailed"><strong>만들지 못한 PDF '+failed.length+'개</strong><ul>'+failed.map(x=>'<li><b>'+html(x.name||'PDF')+'</b> <span>'+html(x.error||'PDF를 읽지 못했어요.')+'</span></li>').join('')+'</ul></div>':'')+
    '<div class="noteFormFoot"><span class="pdfHint">'+(imported&&failed.length?'성공한 PDF는 이미 내 노트에 저장됐어요.':'')+'</span><div class="noteFormBtns"><button type="button" class="cta" data-pdf-done>닫기</button></div></div>'+
   '</div>'
  const done=dialog.querySelector('[data-pdf-done]');if(done){done.onclick=()=>dialog.close();setTimeout(()=>done.focus(),20)}
 }
 form.onsubmit=async e=>{
  e.preventDefault();err.textContent=''
  const files=[...input.files]
  if(!files.length){err.textContent='PDF 파일을 한 개 이상 골라 주세요.';input.focus();return}
  if(files.length>PDF_MAX_FILES){err.textContent='PDF는 한 번에 20개까지 올릴 수 있어요.';return}
  const nonPdf=files.find(f=>!/\.pdf$/i.test(f.name))
  if(nonPdf){err.textContent='PDF 파일만 올릴 수 있어요. ('+nonPdf.name+')';return}
  const empty=files.find(f=>f.size===0)
  if(empty){err.textContent='빈 파일은 노트로 만들 수 없어요. ('+empty.name+')';return}
  const large=files.find(f=>f.size>PDF_MAX_BYTES)
  if(large){err.textContent='PDF 한 개는 25MB까지 올릴 수 있어요. ('+large.name+')';return}
  if(files.reduce((s,f)=>s+f.size,0)>PDF_MAX_TOTAL){err.textContent='한 번에 올리는 PDF는 모두 60MB까지예요.';return}
  const subject=form.elements.subject.value.trim()
  if(subject.length>40){err.textContent='과목은 40자까지 쓸 수 있어요.';form.elements.subject.focus();return}
  const date=form.elements.date.value||today
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){err.textContent='날짜를 다시 골라 주세요.';form.elements.date.focus();return}
  busy=true;submit.disabled=true;submit.textContent='PDF 읽는 중…';dialog.querySelectorAll('input,button').forEach(el=>{if(el!==submit)el.disabled=true})
  try{
   const body=new FormData()
   for(const f of files)body.append('files',f)
   body.append('subject',subject);body.append('date',date)
   const res=await api('/api/pdf-to-notes',{method:'POST',body})
   const raw=Array.isArray(res.notes)?res.notes:[],failed=Array.isArray(res.failed)?res.failed:[]
   let imported=0,importErr=''
   if(raw.length){try{imported=await importExtractedNotes(raw)}catch(ex){importErr=ex.message}}
   if(!failed.length&&!importErr&&imported){if(dialog.open)dialog.close();notify('PDF '+files.length+'개에서 노트 '+imported+'개를 만들었어요.');return}
   showResult({imported,failed,importErr})
  }catch(ex){
   busy=false;err.textContent=ex.message
   dialog.querySelectorAll('input,button').forEach(el=>{el.disabled=false})
   submit.disabled=false;submit.innerHTML=svg.upload+'노트로 만들기'
  }
 }
 dialog.showModal()
 setTimeout(()=>{if(dialog.open)input.focus()},30)
}

function showNotes(){
 state.subject='all';state.monthOnly=false;state.query='';state.loading=true
 main.innerHTML='<section class="notesView" aria-labelledby="notesTitle">'+
  '<div class="notesHero"><div class="notesHeroCopy"><small class="notesEyebrow"><span></span>나만의 서재 · Lecture Notes</small><h1 id="notesTitle">오늘의 강의를,<br>나만의 언어로 남기세요.</h1><p>제목·과목·날짜·내용만 있으면 충분해요. 정리한 강의 노트는 서재에 차곡차곡 쌓이고, 다시 꺼내 보는 순간까지 곁에 있어요.</p><div class="notesHeroActions"><button type="button" class="cta" id="notesNewBtn">'+svg.plus+' 새 노트 쓰기</button>'+(state.available?'<button type="button" class="notesGhost" id="notesPdfBtn">'+svg.upload+' PDF 가져오기</button>':'')+'<button type="button" class="notesGhost" id="notesFocusSearch">내 노트 찾기</button></div><div class="notesHeroTags"><span>'+svg.lock+' 로그인 없이도 시작</span><span>'+svg.folder+' 과목별로 정리</span><span>'+svg.cloud+' Google 로그인 시 계정 보관</span></div></div><div class="notesAccount" id="notesAccount" role="region" aria-label="Google 로그인"></div></div>'+
  '<section class="notesStats" id="notesStats" aria-label="노트 통계 요약"></section>'+
  '<section class="notesBoard" aria-labelledby="notesListTitle"><div class="notesBoardHead"><div><small class="notesKicker">내 노트</small><h2 id="notesListTitle">서재에 쌓인 강의 노트 <span id="notesCount">0</span></h2></div><div class="notesTools"><button type="button" class="notesTool" id="notesExportMd">'+svg.down+' Markdown 저장</button><button type="button" class="notesTool" id="notesExportJson">'+svg.down+' JSON 백업</button></div></div>'+
  '<div class="notesFilterBar"><div class="notesFilterTop"><label class="notesSearchBox">'+svg.search+'<input type="search" id="notesSearchInput" maxlength="80" placeholder="제목·과목·내용에서 찾기" aria-label="노트 검색"></label><label class="notesSort">'+svg.sort+'<span>정렬</span><select id="notesSort" aria-label="노트 정렬 방식">'+[['date-desc','최신 날짜순'],['date-asc','오래된 날짜순'],['updated-desc','최근 수정순'],['title','제목순'],['subject','과목순']].map(([v,t])=>'<option value="'+v+'"'+(state.sort===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label></div><div class="notesChips" id="notesChips" role="group" aria-label="과목별로 보기"></div></div>'+
  '<div class="notesGrid" id="notesGrid"></div></section>'+
  '<section class="notesGuide" aria-labelledby="notesGuideTitle"><div class="notesGuideHead"><small class="notesKicker">활용 안내</small><h2 id="notesGuideTitle">세 단계면 서재가 완성돼요</h2></div><div class="notesSteps"><div class="noteStep"><span>01</span><h3>로그인 없이도 시작</h3><p>로그인 전에는 이 브라우저에 노트가 저장돼요. Google로 로그인하면 내 계정 노트로 보관되고, 이 기기에 있던 노트도 한 번에 옮겨져요.</p></div><div class="noteStep"><span>02</span><h3>제목·과목·날짜·내용으로 기록</h3><p>강의가 끝나면 제목과 과목, 날짜, 내용을 적어 저장해요. 과목 칩으로 한눈에 걸러 볼 수 있어요.</p></div><div class="noteStep"><span>03</span><h3>검색·통계·내보내기로 다시 꺼내기</h3><p>찾고 싶은 낱말로 검색하고, 통계로 기록 습관을 확인하고, Markdown이나 JSON으로 내보내 보관할 수 있어요.</p></div></div></section>'+
  '</section>'
 const search=document.querySelector('#notesSearchInput')
 const sortSelect=document.querySelector('#notesSort')
 document.querySelector('#notesNewBtn').onclick=()=>openEditor()
 const pdfBtn=document.querySelector('#notesPdfBtn');if(pdfBtn)pdfBtn.onclick=openPdfImport
 document.querySelector('#notesFocusSearch').onclick=()=>{const b=document.querySelector('.notesBoard');b.scrollIntoView({block:'start',behavior:'smooth'});search.focus({preventScroll:true})}
 search.oninput=()=>{state.query=search.value;refreshList()}
 if(sortSelect)sortSelect.onchange=()=>{state.sort=sortSelect.value;refreshList()}
 document.querySelector('#notesChips').onclick=e=>{
  const chip=e.target.closest('[data-subject]');if(!chip)return
  state.monthOnly=false;state.subject=chip.dataset.subject;refreshStats();refreshChips();refreshList()
  const active=document.querySelector('#notesChips .noteChip.active');if(active)active.focus({preventScroll:true})
 }
 const statsBox=document.querySelector('#notesStats');if(statsBox)statsBox.onclick=e=>{
  const card=e.target.closest('[data-stat]');if(!card)return
  const stat=card.dataset.stat
  if(stat==='all'){state.monthOnly=false;state.subject='all';state.query='';if(search)search.value=''}
  else if(stat==='month'){state.monthOnly=!state.monthOnly;if(state.monthOnly)state.subject='all'}
  else if(stat==='subject'){
   const list=subjectCounts();if(!list.length)return
   const on=!state.monthOnly&&state.subject!=='all'
   state.monthOnly=false
   state.subject=on?'all':(list.length===1?list[0][0]:'__any')
  }
  refreshStats();refreshChips();refreshList()
  const next=document.querySelector('#notesStats [data-stat="'+stat+'"]');if(next)next.focus({preventScroll:true})
 }
 document.querySelector('#notesGrid').onclick=e=>{
  const studioOpen=e.target.closest('[data-studio-open]');if(studioOpen){openStudioNote(studioOpen.dataset.studioOpen);return}
  const edit=e.target.closest('[data-note-edit]');if(edit){openEditor(edit.dataset.noteEdit);return}
  const del=e.target.closest('[data-note-del]');if(del){removeNote(del.dataset.noteDel);return}
  if(e.target.closest('[data-note-new]')){openEditor();return}
  if(e.target.closest('[data-filter-reset]')){state.subject='all';state.monthOnly=false;state.query='';if(search)search.value='';refreshStats();refreshChips();refreshList();return}
 }
 document.querySelector('#notesAccount').onclick=async e=>{
  if(e.target.closest('[data-account-setup]')){openGoogleSetup();return}
  if(e.target.closest('[data-account-logout]')){logoutAccount();return}
 }
 document.querySelector('#notesExportMd').onclick=exportMarkdown
 document.querySelector('#notesExportJson').onclick=exportJson
 refreshAll()
 initNotes()
}
window.showNotes=showNotes
initHeaderAuth()
})()
