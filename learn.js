'use strict'
function level(book){
 const g=window.BASICS?.guides[book.id]
 return g?' · '+esc(g.level):''
}
function guide(book,full=false){
 const g=window.BASICS?.guides[book.id]
 if(g){
  const warning=book.id==='martingale'
  return '<div class="guide'+(warning?' caution':'')+'"><b>AI 읽기 팁'+(full?' · '+esc(g.level):'')+'</b> '+esc(g.tip)+(warning?'<strong>위험 주의 · 실전 따라 하기 금지</strong>':'')+(full?'<a href="#basics">첫걸음으로 돌아가기</a>':'')+'</div>'
 }
 if(book.tip)return '<div class="guide"><b>미리 보기</b> '+esc(book.tip)+'</div>'
 return ''
}
function learnLabel(){
 return memory.basicsDone?'복습하기':memory.lesson||Object.keys(memory.responses||{}).length?'이어서 학습':'학습 시작'
}
function termGroups(){
 const cats=[...new Set(BASICS.terms.map(t=>t.cat||'용어'))]
 return cats.map(cat=>'<section class="termGroup"><h3>'+esc(cat)+'</h3><dl>'+BASICS.terms.filter(t=>(t.cat||'용어')===cat).map(t=>'<div class="termItem"><dt>'+esc(t.term)+'</dt><dd>'+esc(t.definition)+'</dd></div>').join('')+'</dl></section>').join('')
}
function glossary(){
 return '<div class="termList">'+termGroups()+'</div>'
}
function openTerms(){
 dialog.className=''
 dialog.innerHTML='<div class="row"><strong id="dt">용어 풀이 · AI 학습 보조</strong>'+btn('close','close','닫기')+'</div><label class="termSearch">'+icon('search')+'<input type="search" aria-label="용어 검색" placeholder="용어 검색 (예: PER, 분산투자)" maxlength="40"></label><div class="terms">'+glossary()+'<p class="termEmpty" hidden>찾는 용어가 없어요. 다른 낱말로 검색해 보세요.</p></div>'
 const box=dialog.querySelector('.termSearch input'),terms=dialog.querySelector('.terms')
 box.oninput=()=>{
  const q=box.value.trim().toLowerCase();let anyShown=false
  terms.querySelectorAll('.termGroup').forEach(g=>{
   let any=false
   g.querySelectorAll('.termItem').forEach(it=>{
    const on=!q||it.textContent.toLowerCase().includes(q)
    it.hidden=!on;if(on)any=true
   })
   g.hidden=!any;if(any)anyShown=true
  })
  terms.querySelector('.termEmpty').hidden=anyShown
 }
 box.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();dialog.close()}}
 dialog.showModal()
}
function exampleDiagram(i){
 const v=BASICS.steps[i]?.visual
 if(!v)return ''
 if(v.type==='equity')return '<div class="diagram equity"><div class="squares" aria-hidden="true">'+'<i></i>'.repeat(100)+'</div><div><b>'+esc(v.note)+'</b><br>'+esc(v.sub)+'</div></div>'
 if(v.type==='bars'){
  const max=Math.max(...v.rows.map(r=>r[1]),1)
  return '<div class="diagram"><b>'+esc(v.label)+'</b>'+v.rows.map(([name,value])=>
   '<div class="bar"><span>'+esc(name)+'</span><i aria-hidden="true" style="width:'+Math.max(4,value*100/max)+'%"></i><strong>'+value.toLocaleString('ko-KR')+esc(v.unit)+'</strong></div>'
  ).join('')+'</div>'
 }
 if(v.type==='formulas')return '<div class="diagram formulas">'+(v.label?'<b>'+esc(v.label)+'</b>':'')+v.lines.map((line,j)=>'<div class="formulaLine"><i aria-hidden="true">'+(j+1)+'</i><span>'+esc(line)+'</span></div>').join('')+'</div>'
 if(v.type==='checklist')return '<div class="diagram checklist">'+(v.label?'<b>'+esc(v.label)+'</b>':'')+'<ul>'+v.items.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul></div>'
 return ''
}
function isRight(step,value){
 if(value===undefined||value===null||value==='')return false
 if(step.type==='input'){const n=Number(String(value).replace(/[^0-9.-]/g,''));return n===step.answer}
 return value===step.answer
}
function migrateBasics(){
 if(window.BASICS?.version!==2||memory.basicsVersion===2)return
 const map={0:0,1:4,2:1,3:5}
 const old=memory.responses||{},next={}
 for(const k of Object.keys(old)){const n=map[k];if(n!==undefined&&old[k]!==undefined)next[n]=old[k]}
 set('responses',next)
 const l=Number(memory.lesson)
 if(Number.isFinite(l))set('lesson',l===4?BASICS.steps.length:(map[l]??0))
 set('basicsDone',false)
 set('basicsVersion',2)
}
function showBasics(){
 document.title='주식 첫걸음 · Astal 서재'
 migrateBasics()
 const {steps}=BASICS
 const responses=memory.responses||{}
 const complete=()=>steps.every((s,i)=>isRight(s,responses[i]))
 const score=()=>steps.filter((s,i)=>isRight(s,responses[i])).length
 const start=Number(memory.lesson)||0
 const first='#read/vessel/5'
 const parts=[...new Set(steps.map(s=>s.part).filter(Boolean))]
 main.innerHTML=`<div class="learn">
 <div class="learnTop"><div><small>AI 학습 보조 · 강의 원문과 별도로 만든 입문 과정</small><h1>주식 첫걸음</h1><p class="learnMeta">${parts.length}개 장 ${steps.length}단계 · 객관식·OX·숫자 퀴즈 · 용어 ${BASICS.terms.length}개</p></div><button class="wordbook">${icon('book')} 용어 풀이</button></div>
 <div class="course"><div class="lessons"><div class="meter"></div><div class="stepList"></div></div><section class="lesson"></section></div>
 <details class="terms"><summary>전체 용어 풀이</summary>${glossary()}</details></div>`
 $('.wordbook').onclick=openTerms
 const lesson=$('.lesson')
 function draw(i,focus=true){
  set('lesson',i)
  const end=i===steps.length
  const step=steps[i]
  $('.meter').innerHTML='<b>학습 진도</b><span>'+score()+' / '+steps.length+' 완료</span><progress aria-label="맞힌 문제" max="'+steps.length+'" value="'+score()+'"></progress>'
  let lastPart=''
  $('.stepList').innerHTML=steps.map((s,n)=>{
   const head=s.part&&s.part!==lastPart?(lastPart=s.part,'<b class="partLabel">'+esc(s.part)+'</b>'):''
   const state=isRight(s,responses[n])?'<em aria-label="정답">✓</em>':(responses[n]!==undefined&&responses[n]!=='')?'<em>복습</em>':''
   return head+'<button type="button" data-step="'+n+'" '+(n===i?'aria-current="step"':'')+'><span>'+(n+1)+'</span>'+esc(s.title)+state+'</button>'
  }).join('')+'<button type="button" data-step="'+steps.length+'" '+(end?'aria-current="step"':'')+'>복습과 다음 강의</button>'
  if(end){
   const pending=steps.map((s,n)=>n).filter(n=>!isRight(steps[n],responses[n]))
   if(!pending.length)set('basicsDone',true)
   lesson.innerHTML=`<h2 tabindex="-1">${pending.length?'다시 살펴볼 단계':'주식 첫걸음을 마쳤어요'}</h2>
    <p>${steps.length}문제 중 ${score()}문제를 맞혔어요. ${pending.length?'아직 풀지 않았거나 틀린 문제를 다시 확인해 보세요.':'이제 감당할 수 있는 손실의 의미를 강의에서 살펴보세요.'}</p>
    ${pending.map(n=>'<button type="button" class="review" data-step="'+n+'">'+(n+1)+'. '+esc(steps[n].title)+icon('right')+'</button>').join('')}
    <button type="button" class="retry">처음부터 다시 풀기</button>
    <div class="continue"><small>다음 강의 · 투자의 그릇을 찾아라</small><br><a href="${first}" class="cta">제1장 바로 읽기 ${icon('arrow')}</a></div>`
   $('.retry').onclick=()=>{for(const key in responses)delete responses[key];set('responses',responses);set('basicsDone',false);draw(0)}
  }else{
   const type=step.type||'choice'
   const has=responses[i]!==undefined&&responses[i]!==''
   const quiz=type==='input'
    ?`<div class="answerInput"><input type="text" inputmode="numeric" autocomplete="off" aria-labelledby="question" placeholder="${esc(step.placeholder||'답 입력')}" value="${has?esc(String(responses[i])):''}">${step.unit?`<span>${esc(step.unit)}</span>`:''}<button type="button" class="checkBtn">확인</button></div>`
    :`<div class="choices${type==='ox'?' ox':''}" role="group" aria-labelledby="question">${step.options.map((option,j)=>`<button type="button" data-choice="${j}">${type==='ox'?'':'<span>'+(j+1)+'</span>'}${esc(option)}</button>`).join('')}</div>`
   lesson.innerHTML=`<small>${step.part?esc(step.part)+' · ':''}${i+1}단계 / ${steps.length}</small><h2 tabindex="-1">${esc(step.title)}</h2>
    <p>${esc(step.body)}</p><div class="example"><b>쉬운 예시</b><p>${esc(step.example)}</p>${exampleDiagram(i)}</div>
    <h3>확인 퀴즈</h3><p id="question">${esc(step.question)}</p>
    ${quiz}
    <div role="status" class="feedback"></div>
    <div class="move">${i?'<button type="button" data-step="'+(i-1)+'">'+icon('left')+' 이전 단계</button>':''}<button type="button" class="cta" data-step="${i+1}">${i===steps.length-1?'결과 보기':'다음 단계'} ${icon('right')}</button></div>`
   function update(){
    const value=responses[i],ok=isRight(step,value)
    if(type!=='input')$$('.choices button').forEach((node,n)=>{
     node.setAttribute('aria-pressed',value===n)
     node.classList.toggle('wrong',value===n&&!ok)
    })
    if(value===undefined||value==='')return
    const status=$('.feedback')
    status.classList.toggle('caution',!ok)
    status.innerHTML='<b>'+(ok?'정답이에요.':type==='input'?'아쉬워요. 다시 계산해 보세요.':'아쉬워요. 다시 골라 보세요.')+'</b> '+esc(step.feedback)
   }
   update()
   if(type==='input'){
    const field=lesson.querySelector('.answerInput input'),check=lesson.querySelector('.checkBtn')
    const submit=()=>{
     const raw=field.value.trim()
     if(!raw){field.focus();return}
     responses[i]=raw
     set('responses',responses);set('basicsDone',complete())
     draw(i,false)
     const again=$('.answerInput input')
     if(again){again.focus({preventScroll:true});again.select()}
     $('.feedback').scrollIntoView({block:'nearest'})
    }
    check.onclick=submit
    field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit()}}
    field.onchange=()=>{if(field.value.trim()&&field.value.trim()!==String(responses[i]??''))submit()}
   }else{
    $('.choices').onclick=e=>{
     const target=e.target.closest('[data-choice]')
     if(!target)return
     responses[i]=Number(target.dataset.choice)
     set('responses',responses);set('basicsDone',complete())
     draw(i,false)
     $('[data-choice="'+responses[i]+'"]').focus({preventScroll:true})
     $('.feedback').scrollIntoView({block:'nearest'})
    }
   }
  }
  if(focus){
   lesson.querySelector('h2').focus({preventScroll:true})
   $('.course').scrollIntoView({block:'start'})
  }
 }
 $('.course').onclick=e=>{
  const target=e.target.closest('[data-step]')
  if(target)draw(Number(target.dataset.step))
 }
 draw(start>=0&&start<=steps.length?start:0,false)
}
