'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const main=$('main'),input=$('input'),dialog=$('dialog'),books=window.LECTURES
const paths={
 search:'M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M16 16l6 6',
 moon:'M21 13a9.4 9.4 0 0 1-10-10A9.3 9.3 0 1 0 21 13Z',
 sun:'M17 12a5 5 0 1 1-10 0a5 5 0 0 1 10 0M12 2v2M2 12h2M12 22v-2M22 12h-2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5M19 19l-1.5-1.5',
 heart:'M12 21s-7.2-4.35-9.6-8.6C.4 8.8 2 5 5.6 5c2 0 3.4 1 4.4 2.5C11 6 12.4 5 14.4 5 18 5 19.6 8.8 21.6 12.4 19.2 16.65 12 21 12 21Z',
 save:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z',
 down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',close:'M6 6l12 12M6 18 18 6',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 arrow:'M3 12H21M15 6L21 12L15 18',sort:'M4 8l4-4 4 4M8 4v16M12 16l4 4 4-4M16 20V4',
 print:'M6 9V3H18V9M6 17H2V9H22V17H18M6 14H18V22H6Z',
 ext:'M7 17 17 7M9 7h8v8'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+paths[k]+'"/></svg>'
const btn=(cmd,key,label,cls='')=>'<button type="button" data-do="'+attr(cmd)+'" aria-label="'+attr(label)+'" title="'+attr(label)+'" class="'+cls+'">'+icon(key)+'</button>'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const attr=s=>esc(s).replaceAll('"','&quot;')
let memory={},slides=[],index=0,sort='추천순',reader=null,timeout
const searchCache=new Map()
try{memory=JSON.parse(localStorage.proLibrary||'{}')}catch{}
function notify(msg){clearTimeout(timeout);$('#notice').textContent=msg;timeout=setTimeout(()=>$('#notice').textContent='',2300)}
function set(k,v){memory[k]=v;try{localStorage.proLibrary=JSON.stringify(memory)}catch{notify('이 창에서만 설정이 유지됩니다.')}}
function theme(){
 document.documentElement.classList.toggle('dark',!!memory.dark)
 $('#theme').innerHTML=icon(memory.dark?'sun':'moon')
 $('#theme').ariaLabel=$('#theme').title=memory.dark?'화이트 모드':'다크 모드'
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',memory.dark?'#050506':'#FAF8F2')
}
theme()
$('#theme').onclick=()=>{set('dark',!memory.dark);theme()}
$('.search span').innerHTML=icon('search')
const readLink=b=>'#read/'+b.id
const photoSrc=id=>'assets/photos/photo-'+id+'.jpg'
const favBooks=()=>books.filter(b=>!!memory[b.id])
const save=b=>{
 const on=!!memory[b.id],label=on?'찜 해제':'찜하기'
 return '<button type="button" data-do="save/'+attr(b.id)+'" aria-label="'+attr(b.title)+' '+label+'" aria-pressed="'+(on?'true':'false')+'" title="'+attr(b.title)+' '+label+'" class="save'+(on?' selected':'')+'">'+icon('heart')+'</button>'
}
const pad2=n=>String(n).padStart(2,'0')
const tidalPrelude={intro:'The First Step into Stocks',vessel:'The Vessel of Investing',finance:'Reading the Balance Sheet',martingale:'The Martingale Trap'}
function lastRead(list=books){
 let best=null
 for(const b of list){const t=memory['time'+b.id]||0;if(t&&(!best||t>best.t))best={b,t}}
 return best?.b||null
}
function readPercent(b){
 const pos=memory['pos'+b.id]
 if(!pos||!b.sections?.length)return 0
 return Math.max(0,Math.min(100,Math.round((pos[0]+pos[1])/b.sections.length*100)))
}
function plateMarkup(){
 const f=n=>Number(n).toFixed(2)
 let ruler='<line x1="46" y1="92" x2="46" y2="504" stroke="#121820" stroke-opacity=".45" stroke-width=".8"/>'
 for(let k=0;k<=40;k++){
  const y=92+k*10.3,major=k%5===0
  ruler+='<line x1="'+(46-(major?8:4))+'" y1="'+f(y)+'" x2="46" y2="'+f(y)+'" stroke="#121820" stroke-opacity="'+(major?.55:.3)+'" stroke-width=".8"/>'
  if(major)ruler+='<text x="33" y="'+f(y+2.4)+'" text-anchor="end" font-family="GeistMono" font-size="6.8" fill="#6B6558" letter-spacing=".06em">'+String(k*10).padStart(3,'0')+'</text>'
 }
 let grid=''
 for(const y of [138,190,242,294,346,398,450])grid+='<line x1="84" y1="'+y+'" x2="540" y2="'+y+'" stroke="#121820" stroke-opacity=".10" stroke-width=".7" stroke-dasharray="1 4"/>'
 for(const x of [132,188,244,300,356,412,468,524])grid+='<line x1="'+x+'" y1="104" x2="'+x+'" y2="480" stroke="#121820" stroke-opacity=".055" stroke-width=".7" stroke-dasharray="1 5"/>'
 grid+='<rect x="84" y="104" width="456" height="376" fill="none" stroke="#121820" stroke-opacity=".2" stroke-width=".8"/>'
 for(const x of [132,188,244,300,356,412,468,524])grid+='<line x1="'+x+'" y1="480" x2="'+x+'" y2="486" stroke="#121820" stroke-opacity=".35" stroke-width=".8"/>'
 const P=[[92,462],[112,452],[124,428],[142,438],[160,400],[182,412],[200,368],[222,382],[244,332],[264,346],[290,292],[310,310],[334,252],[356,270],[382,210],[402,226],[430,170],[448,186],[476,128],[498,144],[524,96]]
 const top='M '+P.map(p=>p[0]+' '+p[1]).join(' L ')
 const area=top+' L 524 470 L 92 470 Z'
 let strata=''
 for(let k=1;k<=18;k++){
  const dy=k*11.5,op=Math.max(0.07,0.36-k*0.013).toFixed(3)
  strata+='<path d="M '+P.map(p=>p[0]+' '+f(p[1]+dy)).join(' L ')+'" fill="none" stroke="#F4EFE4" stroke-opacity="'+op+'" stroke-width=".85"/>'
 }
 const arrow='M 98 414 L 152 370 L 194 342 L 250 298 L 302 258 L 356 212 L 408 168 L 460 120 L 506 76'
 return '<figure class="hero-plate" aria-label="Plate 01 — 상승의 흐름">'+
  '<span class="plate-corner pc-tl"></span><span class="plate-corner pc-tr"></span><span class="plate-corner pc-bl"></span><span class="plate-corner pc-br"></span>'+
  '<span class="plate-label pl-tl"><b>Plate 01</b> · Uptrend Study</span><span class="plate-label pl-tr">Ink / Paper — 2026</span>'+
  '<span class="plate-label pl-bl"><span class="kr">그림 01</span> — 상승의 흐름</span><span class="plate-label pl-br">Fig. 01 / 01</span>'+
  '<svg viewBox="0 0 578 562" role="img" aria-label="상승하는 주식 차트와 주홍빛 화살표">'+
   '<defs><clipPath id="plateAreaClip"><path d="'+area+'"/></clipPath><linearGradient id="plateSunGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DB4B30"/><stop offset="1" stop-color="#C93D24"/></linearGradient><marker id="plateArrowHead" viewBox="0 0 10 10" refX="7.2" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 Z" fill="#D2442B"/></marker></defs>'+
   ruler+'<g>'+grid+'</g>'+
   '<g aria-hidden="true"><circle cx="164" cy="176" r="66" fill="url(#plateSunGrad)"/><circle cx="164" cy="176" r="88" fill="none" stroke="#121820" stroke-opacity=".20" stroke-width=".8"/><circle cx="164" cy="176" r="118" fill="none" stroke="#121820" stroke-opacity=".10" stroke-width=".8" stroke-dasharray="1 5.4"/></g>'+
   '<path d="'+area+'" fill="#121820"/>'+
   '<g clip-path="url(#plateAreaClip)">'+strata+'</g>'+
   '<path d="'+arrow+'" fill="none" stroke="#F2EDE2" stroke-opacity=".92" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'+
   '<path d="'+arrow+'" fill="none" stroke="#D2442B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#plateArrowHead)"/>'+
   '<path d="M 474 500 H 530 M 502 484 V 516" stroke="#121820" stroke-opacity=".3" stroke-width=".8"/>'+
  '</svg></figure>'
}
function heroSide(list){
 const recent=lastRead(list),readCount=list.filter(b=>memory['time'+b.id]).length
 const steps=window.BASICS?.steps?.length||0,responses=memory.responses||{},solved=steps?Object.keys(responses).length:0
 let lead=''
 if(recent){
  const pct=readPercent(recent),pos=memory['pos'+recent.id]
  const where=pos&&recent.sections?.[pos[0]]?recent.sections[pos[0]].title:recent.description
  lead='<a class="side-continue" href="'+readLink(recent)+'"><span class="side-eyebrow">'+icon('book')+' 이어서 읽기</span><strong>'+esc(recent.title)+'</strong><span class="side-desc">'+esc(where)+'</span><span class="side-meter" aria-hidden="true"><i style="width:'+Math.max(5,pct)+'%"></i></span><span class="side-meta">'+(pct>0?pct+'% 읽었어요':'첫 장부터 읽어 보세요')+'<em>계속 읽기 '+icon('arrow')+'</em></span></a>'
 }else if(window.BASICS){
  const pct=memory.basicsDone?100:Math.round(solved/steps*100)
  const status=memory.basicsDone?'학습을 마쳤어요':solved?solved+' / '+steps+'문제 맞혔어요':'쉬운 예시와 퀴즈로 시작해요'
  lead='<a class="side-continue" href="#basics"><span class="side-eyebrow">'+icon('book')+' 추천 학습</span><strong>주식 첫걸음</strong><span class="side-desc">3개 장 12단계 · 객관식·OX·숫자 퀴즈로 익혀요.</span><span class="side-meter" aria-hidden="true"><i style="width:'+Math.max(5,pct)+'%"></i></span><span class="side-meta">'+status+'<em>학습 시작 '+icon('arrow')+'</em></span></a>'
 }
 const stats='<div class="side-stats" aria-label="내 서재 현황"><div><b>'+pad2(list.length)+'</b><span>찜한 강의</span></div><div><b>'+pad2(readCount)+'</b><span>읽은 강의</span></div><div><b>'+pad2(books.length)+'</b><span>전체 강의</span></div></div>'
 return '<div class="hero-side">'+plateMarkup()+lead+stats+'</div>'
}
function hero(){
 const b=slides[index],el=$('.hero'); if(!b||!el)return
 el.className='hero '+(b.id==='intro'?'basics-intro':b.id)+(String(b.title||'').length>16?' long-title':'')
 const cat=esc(b.category||'')+level(b)+(b.date?' · '+esc(String(b.date).replaceAll('-','.')):'')
 const en=tidalPrelude[b.id]||'Lecture Notes'
 const href=b.id==='intro'?'#basics':readLink(b)
 const label=b.id==='intro'?learnLabel():(memory['pos'+b.id]?'이어 읽기':'강의 읽기')
 el.innerHTML='<div class="hero-main">'+
  '<div class="hero-copy">'+
   '<div class="eyebrow"><span class="no">'+pad2(index+1)+'</span><span class="dash"></span><span class="ko">'+cat+'</span><span class="en">'+(b.id==='intro'?'Recommended':'Featured Lecture')+'</span></div>'+
   '<div class="prelude">'+esc(en)+'</div>'+
   '<h1>'+esc(b.title)+'</h1>'+
   '<p>'+esc(b.description)+'</p>'+
   '<div class="hero-actions"><a class="cta" href="'+href+'">'+label+'<span class="cta-ring">'+icon('arrow')+'</span></a><a class="hero-alt" href="#library">전체 강의 보기 '+icon('ext')+'</a></div>'+
   '<div class="hero-controls"><div class="slides">'+btn('prev','left','이전 강의')+'<b>'+pad2(index+1)+'</b><span> / '+pad2(slides.length)+'</span>'+btn('next','right','다음 강의')+'</div></div>'+
  '</div>'+
  '<div class="hero-meta"><span>'+pad2(books.length)+' Lectures</span><i></i><span>12 Steps</span><i></i><span>Est. 2026</span></div>'+
 '</div>'+heroSide(slides)
}
function searchText(b){
 let hay=searchCache.get(b)
 if(hay===undefined){
  hay=[b.title,b.category,b.date||'',b.description||'',b.tip||'',...b.sections.map(s=>(s.partLabel||'')+' '+s.title+' '+s.text)].join(' ').toLowerCase()
  searchCache.set(b,hay)
 }
 return hay
}
function sortList(list){
 if(sort==='이름순')list.sort((a,b)=>a.title.localeCompare(b.title,'ko'))
 if(sort==='짧은순')list.sort((a,b)=>a.pages-b.pages)
 if(sort==='최근 읽은순')list.sort((a,b)=>(memory['time'+b.id]||0)-(memory['time'+a.id]||0))
 return list
}
function headingMarkup(kicker,heading,count,withSort=true){
 return '<div class="heading"><h2><span class="lib-kicker">'+kicker+'</span>'+heading+' <span class="lib-count">'+count+'</span></h2>'+
  (withSort?'<label>'+icon('sort')+'<select aria-label="강의 정렬">'+['추천순','이름순','짧은순','최근 읽은순'].map(s=>'<option '+(s===sort?'selected':'')+'>'+s+'</option>').join('')+'</select></label>':'')+'</div>'
}
function cardMarkup(b,query){
 const title=esc(b.title||''),id=attr(b.id)
 const meta=esc(b.category||'')+(b.date?' · '+esc(String(b.date).replaceAll('-','.')):'')+level(b)
 const sec=query?b.sections.findIndex(s=>(s.title+' '+s.text).toLowerCase().includes(query)):-1
 const snippet=sec<0?'':(b.sections[sec].title+' '+b.sections[sec].text),i=snippet.toLowerCase().indexOf(query)
 const cover=b.downloadable===false?'':'<div class="cover"><img class="cover-photo" src="'+photoSrc(b.id)+'" alt="" width="1280" height="960" loading="lazy" decoding="async"></div>'
 const dl=b.downloadable===false?'':btn('download/'+b.id,'down',b.title+' 다운로드 및 인쇄','download')
 return '<article class="'+id+'"><a href="'+readLink(b)+(sec>=0?'/'+sec:'')+'">'+cover+'<div class="details"><small>'+meta+'</small><h3>'+title+'</h3>'+guide(b)+
  (snippet?'<p>'+esc(snippet.slice(Math.max(0,i-16),i))+'<mark>'+esc(snippet.slice(i,i+query.length))+'</mark>'+esc(snippet.slice(i+query.length,i+query.length+30))+'…</p>':'')+
  '<span>'+icon('book')+b.pages+'쪽'+(memory['time'+b.id]?' · 읽은 강의':'')+'</span></div></a>'+save(b)+dl+'</article>'
}
function bindSort(){
 const sel=$('.heading select'); if(!sel)return
 sel.onchange=e=>{
  sort=e.target.value
  const h=location.hash||'#home'
  if(h==='#home'||h==='#saved')homeLibrary(); else library()
  const next=$('.heading select'); if(next)next.focus()
 }
}
function library(){
 const query=input.value.trim().toLowerCase()
 const list=query?books.filter(b=>searchText(b).includes(query)):books.slice()
 sortList(list)
 const heading=query?'검색 결과':'전체 강의'
 main.innerHTML=headingMarkup(query?'Search':'The Library',heading,list.length)+
  (list.length?'<div class="grid">'+list.map(b=>cardMarkup(b,query)).join('')+'</div>':
   '<div class="empty">'+(query?'검색 결과가 없습니다. 다른 검색어를 입력해 보세요.':'강의가 없습니다.')+'</div>')
 bindSort()
}
function homeLibrary(){
 const favs=sortList(favBooks()),readCount=books.filter(b=>memory['time'+b.id]).length
 const steps=window.BASICS?.steps?.length||0,responses=memory.responses||{},solved=steps?Object.keys(responses).length:0
 const basics=memory.basicsDone?'마침':solved?solved+' / '+steps:'12단계'
 const favBlock=favs.length
  ? headingMarkup('My Library','찜한 강의',favs.length,true)+'<ul class="fav-titles">'+favs.map(b=>'<li><a href="'+readLink(b)+'">'+esc(b.title)+'</a></li>').join('')+'</ul>'
  : headingMarkup('My Library','찜한 강의',0,false)+
    '<div class="empty homeEmpty"><span class="homeEmptyKicker">The Library Awaits</span><h3>아직 찜한 강의가 없어요</h3><p>전체 강의에서 마음에 드는 강의의 하트를 누르면 이곳 내 서재에 차곡차곡 모여요.</p><a class="cta" href="#library">전체 강의 보러 가기'+icon('arrow')+'</a></div>'
 const preview=books.filter(b=>!memory[b.id]).slice(0,6)
 const browse=preview.length
  ? '<section class="homeBrowse" aria-label="강의 둘러보기">'+headingMarkup('The Library','강의 둘러보기',books.length,false)+
    '<div class="grid">'+preview.map(b=>cardMarkup(b,'')).join('')+'</div>'+
    '<div class="homeMore"><a class="homeMore-link" href="#library">전체 강의 '+books.length+'개 모두 보기'+icon('arrow')+'</a></div></section>'
  : ''
 main.innerHTML='<section class="homeMain" aria-label="Astal 서재 소개">'+
  '<div class="homeMain-copy">'+
   '<p class="homeMain-kicker">Astal 서재<span>Lecture Library</span></p>'+
   '<h1>배운 것을,<br>나만의 서재에.</h1>'+
   '<p class="homeMain-lead">투자와 재무 강의 '+books.length+'편을 읽고, 검색하고, 내 노트로 남기는 개인 학습 서재예요. 어렵게 느껴졌던 차트·재무제표·매매 전략을 한 걸음씩 정리해 보세요.</p>'+
   '<div class="homeMain-actions"><a class="homeMain-cta" href="#library">전체 강의 보기<span class="cta-ring">'+icon('arrow')+'</span></a><a class="homeMain-alt" href="#basics">주식 첫걸음</a><a class="homeMain-alt" href="#notes">내 노트</a></div>'+
   '<dl class="homeMain-stats">'+
    '<div><dt>전체 강의</dt><dd>'+pad2(books.length)+'</dd></div>'+
    '<div><dt>찜한 강의</dt><dd>'+pad2(favs.length)+'</dd></div>'+
    '<div><dt>읽은 강의</dt><dd>'+pad2(readCount)+'</dd></div>'+
    '<div><dt>주식 첫걸음</dt><dd class="is-text">'+esc(basics)+'</dd></div>'+
   '</dl>'+
  '</div>'+
  '<figure class="homeMain-art">'+
   '<img src="assets/brand/astal-main.jpg" alt="은색 금속 테두리 안에 오르는 막대 4개와 위쪽 화살표가 새겨진 Astal 서재 아이콘" width="1024" height="1024" fetchpriority="high">'+
   '<figcaption><b>Astal 서재</b><span>오늘의 한 강의가 내일의 기준이 됩니다.</span></figcaption>'+
  '</figure>'+
 '</section><section class="homeFavs" aria-label="찜한 강의">'+favBlock+'</section>'+browse
 bindSort()
}
function downloads(b){
 dialog.className=''
 dialog.innerHTML='<div class="row"><strong id="dt">다운로드 및 인쇄</strong>'+btn('close','close','닫기')+'</div><p>'+esc(b.title)+'</p>'+['pdf','docx','hwpx'].map((ext,i)=>'<a download="'+attr(b.title)+'.'+ext+'" href="files/'+b.id+'.'+ext+'"><b>'+ext.toUpperCase()+'</b>'+['원본 인쇄용','워드 문서','한글 인쇄용 · 페이지 이미지'][i]+icon('down')+'</a>').join('')+'<a class="cta" target="_blank" rel="noopener" href="files/'+b.id+'.pdf">'+icon('print')+' 원본 PDF 열어 인쇄하기</a>'
 const pdf=dialog.querySelector('a[download$=".pdf"]')
 if(location.protocol==='file:'&&window.libraryPDF?.[b.id]){
  const bytes=Uint8Array.from(atob(window.libraryPDF[b.id]),c=>c.charCodeAt(0))
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
  pdf.href=url
  dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 }else pdf.target='_blank'
 dialog.showModal()
}
const topGap=()=>matchMedia('(max-width:800px)').matches?176:155
function jump(i,offset=0){
 const target=$('#part'+i)
 if(target)scrollTo(0,target.offsetTop-topGap()+target.offsetHeight*offset)
}
function read(b,n){
 reader=b
 set('time'+b.id,Date.now())
 const dl=b.downloadable===false?'':btn('download/'+b.id,'down','다운로드')+'<a target="_blank" rel="noopener" href="files/'+b.id+'.pdf">원본 PDF</a>'
 main.innerHTML='<div class="read-progress" aria-hidden="true"><i></i></div><div class="tools"><button type="button" data-do="back">'+icon('left')+' 서재</button><button type="button" data-do="toc">목차</button><button type="button" aria-label="글자 축소" data-do="minus">가−</button><button type="button" aria-label="글자 확대" data-do="plus">가+</button>'+save(b)+dl+btn('print','print','전체 강의 인쇄')+'</div><div class="reading"><aside><b>'+esc(b.title)+'</b>'+b.sections.map((s,i)=>'<button type="button" data-do="jump/'+i+'">'+esc(s.title)+'</button>').join('')+'</aside><div class="body">'+b.sections.map((s,i)=>'<section id="part'+i+'">'+(s.partLabel?'<p class="partLabel">'+esc(s.partLabel)+'</p>':'')+'<h2>'+esc(s.title)+'</h2>'+s.html+'</section>').join('')+'</div></div>'
 if(window.BASICS){
  $('#part0').insertAdjacentHTML('afterbegin',guide(b,true))
  const terms=document.createElement('button')
  terms.type='button'; terms.textContent='용어'; terms.title='용어 풀이'; terms.onclick=openTerms
  $('.tools').insertBefore(terms,$('[data-do=minus]'))
 }
 $('.body').style.fontSize=(memory.font||17)+'px'
 $$('.body img').forEach(im=>im.loading='eager')
 const pos=memory['pos'+b.id]||[0,0]
 let hit
 const term=input.value.trim().toLowerCase(),section=$('#part'+n)
 if(section&&term){
  const walker=document.createTreeWalker(section,NodeFilter.SHOW_TEXT)
  for(let node;node=walker.nextNode();){
   const i=node.data.toLowerCase().indexOf(term)
   if(i<0)continue
   const range=document.createRange()
   range.setStart(node,i);range.setEnd(node,Math.min(i+term.length,node.length))
   hit=document.createElement('mark')
   range.surroundContents(hit)
   break
  }
 }
 const restore=()=>{
  if(reader!==b)return
  jump(n??pos[0],n?0:pos[1])
  if(hit){
   const rect=hit.getBoundingClientRect()
   if(rect.top>innerHeight*.75||rect.right>innerWidth||hit.closest('.table-wrap'))hit.scrollIntoView({block:'center',inline:'center'})
  }
  track()
 }
 restore()
 Promise.all($$('.body img').map(im=>im.decode().catch(()=>{}))).then(restore)
}
function track(){
 if(!reader)return
 let i=$$('.body section').findLastIndex(s=>s.getBoundingClientRect().top<=topGap()+2)
 i=Math.max(0,i)
 const s=$('#part'+i)
 if(!s)return
 const current=$$('aside button')[i]
 if(!current.classList.contains('active')){
  $('aside .active')?.classList.remove('active');current.classList.add('active')
  $('aside').scrollTop=current.offsetTop-100
 }
 const bar=$('.read-progress i')
 if(bar){const max=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):1)+')'}
 set('pos'+reader.id,[i,Math.max(0,topGap()-s.getBoundingClientRect().top)/s.offsetHeight])
}
window.addEventListener('scroll',track)
let previous='#home'
function render(){
 reader=null
 const raw=location.hash||'#home'
 const [,id,n]=raw.split('/'), b=books.find(b=>b.id===id)
 const navHash=raw==='#saved'?'#home':raw
 $$('nav a').forEach(a=>a.classList.toggle('active',!b&&a.hash===navHash))
 const activeNav=$('nav a.active')
 if(activeNav&&innerWidth<=800){const navEl=$('nav');navEl.scrollLeft=Math.max(0,activeNav.offsetLeft-(navEl.clientWidth-activeNav.offsetWidth)/2)}
 scrollTo(0,0)
 if(raw==='#basics'&&window.BASICS){document.title='주식 첫걸음 · Astal 서재';previous='#home';showBasics()}
 else if(raw==='#create'){document.title='노트 만들기 · Astal 서재';showStudio()}
 else if(raw==='#notes'){document.title='내가 만든 강의 노트 · Astal 서재';previous='#home';showNotes()}
 else if(b){document.title=b.title+' · Astal 서재';read(b,/^\d+$/.test(n)&&b.sections[n]?n:undefined)}
 else if(raw==='#library'){document.title='전체 강의 · Astal 서재';previous='#library';library()}
 else{document.title='Astal 서재 · 투자와 재무 강의 노트';previous='#home';homeLibrary()}
}
history.scrollRestoration='manual'
window.onhashchange=render
input.oninput=()=>{
 const h=location.hash||'#home'
 if(reader||h==='#create'||h==='#basics'||h==='#notes'||h==='#home'||h==='#saved')location.hash='#library'
 else{library();scrollTo(0,0)}
}
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.key==='/'&&!e.target.matches('input,textarea,select')){e.preventDefault();input.focus()}
 if(e.key==='Escape')$('aside')?.classList.remove('open')
})
document.addEventListener('click',e=>{
 if(!e.target.closest('aside,[data-do="toc"]'))$('aside')?.classList.remove('open')
 if(e.target.closest('a[href="#library"]'))input.value=''
 if(e.target.closest('nav a,.logo')){input.value='';if(e.target.closest('a').hash==='#home')index=0;if(e.target.closest('a').hash===location.hash)render()}
 const button=e.target.closest('[data-do]')
 if(!button)return
 const [cmd,id]=button.dataset.do.split('/'),b=books.find(b=>b.id===id)
 switch(cmd){
  case 'next':case 'prev':if(slides.length){index=(index+(cmd==='next'?1:-1)+slides.length)%slides.length;hero();$('[data-do="'+cmd+'"]')?.focus({preventScroll:true})}break
  case 'save':{
   const on=!memory[id];set(id,on)
   notify(on?'찜했어요. 내 서재에 모아 둬요.':'찜을 해제했어요.')
   const h=location.hash||'#home'
   if(h==='#home'||h==='#saved'){const y=scrollY;homeLibrary();scrollTo(0,y)}
   else{button.outerHTML=save(b);$('[data-do="save/'+id+'"]')?.focus({preventScroll:true})}
   break
  }
  case 'download':if(b)downloads(b);break
  case 'close':dialog.close();break
  case 'back':location.hash=previous;break
  case 'print':window.print();break
  case 'toc':$('aside').classList.toggle('open');break
  case 'jump':$('aside').classList.remove('open');jump(id);break
  case 'plus':case 'minus':set('font',Math.min(25,Math.max(13,(memory.font||17)+(cmd==='plus'?2:-2))));$('.body').style.fontSize=memory.font+'px';jump(...(memory['pos'+reader.id]||[0,0]));break
 }
})
let authNotice=''
try{
 const authUrl=new URL(location.href),auth=authUrl.searchParams.get('auth')
 if(auth){authUrl.searchParams.delete('auth');history.replaceState(null,'',authUrl.pathname+authUrl.search+authUrl.hash);authNotice={ok:'Google로 로그인했어요.',cancel:'Google 로그인을 취소했어요.',error:'Google 로그인에 실패했어요. 다시 시도해 주세요.',setup:'먼저 Google 로그인 설정을 마쳐 주세요.'}[auth]||''}
}catch{}
render()
if(authNotice)notify(authNotice)
