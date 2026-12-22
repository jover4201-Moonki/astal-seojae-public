'use strict'
let studioNode
function showStudio(){
 if(location.protocol==='file:'){
  main.innerHTML='<section class="launch"><b>Astal 서재 · 노트 만들기</b><h1>제작 서버를 먼저 열어 주세요</h1><p>프로젝트 폴더에서 <b>서재 실행.cmd</b>를 두 번 클릭해 주세요. 실행 창을 열어 둔 채 아래 버튼을 누르면 강의 자료를 추가하고 이전 제작물도 확인할 수 있어요.</p><a class="cta" href="http://127.0.0.1:18765/#create">노트 만들기 열기 '+icon('arrow')+'</a><small>http://127.0.0.1:18765/#create</small></section>'
  return
 }
 if(!studioNode)studioNode=makeStudio()
 main.replaceChildren(studioNode)
 studioNode.refresh()
}
function makeStudio(){
 const root=document.createElement('section')
 root.className='studio'
 const find=s=>root.querySelector(s)
 root.innerHTML=`
 <h1>노트 만들기</h1>
 <form class="pane">
 <h2>강의 자료</h2>
 <div class="fields"><label>강의명<input name="title" required placeholder="강의 제목 입력" maxlength="120"></label>
 <label>강의일<small>선택</small><input type="date" name="date"></label></div>
 <label for="pick">파일 추가</label>
 <label class="drop">${icon('down')}<span>여기에 파일을 놓거나 눌러서 선택하세요</span><small>PDF · DOCX · PNG · JPG · WEBP</small><input type="file" id="pick" multiple accept=".pdf,.docx,.png,.jpg,.jpeg,.webp"></label>
 <p>위에서 아래로 읽어요. 최대 40개, 요청 전체 100 MiB, PDF 200쪽, PDF 지면과 그림 합계 300장까지 가능해요.</p>
 <div class="files"></div>
 <fieldset><legend>제작 방식</legend>
 <label class="mode"><input type="radio" name="mode" value="local" checked><span>로컬 원문 정리<small>이 컴퓨터에서 자료를 정리해요. AI 해설과 외부 사실검증은 포함하지 않아요.</small></span></label>
 <label class="mode"><input type="radio" name="mode" value="ai"><span>AI 검증형 제작<small>OpenCode에 설정된 모델이 AI 해설과 검증을 만들어요. 근거가 부족한 부분은 미확인으로 남겨요.</small></span></label>
 <div class="consent" hidden><p>OpenCode에 설정된 모델이 분석해요. 검색과 원문 확인도 같은 모델로 하며, 연결되지 않거나 근거가 부족하면 외부 검증은 미완료로 남아요. 강의명·날짜·파일명·본문·그림·검색어는 AI 서비스로 전송되니 개인 정보와 계좌 정보는 미리 가려 주세요.</p><p class="aiModel" data-ai-model-line hidden>현재 설정된 모델 <b data-ai-model></b></p><label><input type="checkbox" name="consent" value="yes" disabled> OpenCode 모델 분석 및 위 자료 전송에 동의합니다.</label></div>
 </fieldset>
 <p class="error" role="alert"></p>
 <button type="submit" class="cta">노트 만들기 ${icon('arrow')}</button>
 </form>
 <div class="results"><section class="result pane" hidden></section>
 <section class="pane"><div class="row"><h2>제작 내역</h2><button class="sync" type="button">새로고침</button></div><p class="error syncError" role="alert"></p><div class="history"><p>불러오는 중…</p></div></section></div>`
 const form=find('form'),drop=find('.drop'),pick=find('#pick'),files=[],output=find('.result'),list=find('.history')
 const safe=s=>esc(String(s??''))
 const fmt=size=>size>=1048576?(size/1048576).toFixed(1)+' MB':Math.ceil(size/1024)+' KB'
 const states={queued:'대기 중',working:'제작 중',done:'완료',error:'오류'}
 function fileList(){
  find('.files').innerHTML=files.map((f,i)=>'<div class="upload"><span>'+(i+1)+'. '+safe(f.name)+'<small>'+fmt(f.size)+'</small></span>'+['위로','아래로','삭제'].map((name,k)=>'<button type="button" data-index="'+i+'" data-action="'+k+'" title="'+name+'" aria-label="'+(i+1)+'번 파일 '+name+'" '+((!k&&!i)||(k===1&&i===files.length-1)?'disabled':'')+'>'+['↑','↓',icon('close')][k]+'</button>').join('')+'</div>').join('')
 }
 function add(items){
  let invalid=false
  for(const f of items){
   if(!/\.(pdf|docx|png|jpe?g|webp)$/i.test(f.name)||!f.size){invalid=true;continue}
   if(!files.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified))files.push(f)
  }
  find('.error').textContent=invalid?'지원하지 않는 형식 또는 비어 있는 파일은 제외했어요.':''
  fileList()
 }
 pick.onchange=()=>{add(pick.files);pick.value=''}
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
 drop.ondragleave=()=>drop.classList.remove('over')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');add(e.dataTransfer.files)}
 find('.files').onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  const i=+button.dataset.index,k=+button.dataset.action
  const [file]=files.splice(i,1)
  if(k<2)files.splice(i+(k?1:-1),0,file)
  fileList()
 }
 const setMode=()=>{
  const ai=form.elements.mode.value==='ai',check=form.elements.consent
  check.checked=false;check.disabled=!ai;check.required=ai
  find('.consent').hidden=!ai
  if(ai)loadModel()
 }
 let modelRequest=null
 function loadModel(){
  const line=find('.aiModel'),name=find('[data-ai-model]')
  if(!line||!name||modelRequest)return modelRequest
  if(!(location.protocol==='http:'&&(location.hostname==='127.0.0.1'||location.hostname==='localhost')&&location.port==='18765'))return null
  modelRequest=(async()=>{
   try{
    const res=await fetch('/api/studio-info',{cache:'no-store'})
    if(!res.ok)return
    const info=await res.json()
    if(info&&info.model){name.textContent=info.model;line.hidden=false}
   }catch{}
  })()
  return modelRequest
 }
 form.onchange=e=>{if(e.target.name==='mode')setMode()}
 let active=null,timer,token=0
 const request=async(path='',options={})=>{
  const r=await fetch('/api/jobs'+path,{cache:'no-store',...options})
  let data
  try{data=await r.json()}catch{throw Error('제작 서버 응답을 확인할 수 없어요. 실행 창을 확인하세요.')}
  if(!r.ok||data.error&& !data.id)throw Error(data.error||'서버 요청에 실패했습니다.')
  return data
 }
 function result(job){
  const n=job.note,base='/api/jobs/'+encodeURIComponent(job.id)+'/files/'
  const running=['working','queued'].includes(job.state)
  output.hidden=false
  output.innerHTML='<div class="row"><h2>제작 결과</h2><small>'+states[job.state]+'</small></div><h3>'+safe(job.title)+'</h3><p>'+(job.mode==='ai'?'AI 검증형':'로컬 원문 정리')+' · '+safe(job.message||states[job.state])+'</p>'+(running?'<progress aria-label="제작 진행 중"></progress>':'')
  if(!n||job.state!=='done')return
  const txt=s=>Array.isArray(s)?s.map(safe).join('<br>'):safe(s)
  const block=(title,s)=>s?.length?'<p><b>'+title+'</b><br>'+txt(s)+'</p>':''
  const filePath=path=>base+path.split('/').map(encodeURIComponent).join('/')
  output.innerHTML+='<div class="downloads">'+['docx','pdf','hwpx'].map(ext=>'<a download href="'+base+'note.'+ext+'">'+icon('down')+ext.toUpperCase()+'</a>').join('')+'<a download href="'+base+encodeURIComponent('작업기록.md')+'">작업 기록</a></div>'+
   '<small>HWPX는 페이지 이미지로 구성된 한글 인쇄용 파일이에요.</small><p>'+['강의일 '+n.date,n.version,n.status].filter(Boolean).map(safe).join(' · ')+'</p>'+block('요약',n.summary)+block('확인할 부분',n.issues)+
   '<details><summary>본문 미리보기</summary><div class="preview">'+(n.sections||[]).map(s=>'<h3>'+safe(s.title)+'</h3>'+block('자료 위치',s.source)+block(job.mode==='ai'?'강의 요지':'추출 원문',s.lecture)+(s.images||[]).filter(im=>im.file&&!im.file.includes('..')).map(im=>'<figure><img loading="lazy" alt="'+safe(im.caption).replaceAll('"','&quot;')+'" src="'+filePath(im.file)+'"><figcaption>'+safe(im.caption)+'</figcaption></figure>').join('')+block('쉬운 해설',s.easy)+block('검증 및 보완',s.check)).join('')+block('출처',n.sources)+'</div></details>'
 }
 async function refresh(){
  clearTimeout(timer)
  if(!root.isConnected)return
  const call=++token
  try{
   const jobs=await request()
   if(call!==token)return
   find('.syncError').textContent=''
   if(!jobs.some(j=>j.id===active))active=jobs[0]?.id
   list.innerHTML=jobs.map((j,i)=>'<button type="button" data-job="'+i+'" class="'+(j.id===active?'active':'')+'"><span>'+safe(j.title)+'<time>'+safe(j.created).replace('T',' ')+' · '+(j.mode==='ai'?'AI 검증형':'로컬')+'</time></span><small>'+states[j.state]+'</small></button>').join('')||'<p>아직 만든 노트가 없어요.</p>'
   list.onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    active=jobs[+btn.dataset.job].id
    refresh().then(()=>output.scrollIntoView({block:'start'}))
   }
   if(!jobs.length){output.hidden=true;return}
   const job=await request('/'+encodeURIComponent(active))
   if(call!==token)return
   if(output.dataset.key!==job.id+'-'+job.state||job.state!=='done'){
    result(job);output.dataset.key=job.id+'-'+job.state
   }
   output.hidden=false
   if(jobs.some(j=>['working','queued'].includes(j.state)))timer=setTimeout(refresh,2400)
  }catch(err){
   if(call===token)find('.syncError').textContent='내역을 불러오지 못했어요. '+err.message
  }
 }
 root.refresh=refresh
 find('.sync').onclick=refresh
 form.onsubmit=async e=>{
  e.preventDefault()
  const err=find('.error'),submit=find('[type=submit]')
  if(!form.elements.title.value.trim()){err.textContent='강의명을 입력해 주세요.';return}
  if(!files.length){err.textContent='파일을 한 개 이상 추가해 주세요.';return}
  const body=new FormData(form)
  for(const f of files)body.append('files',f)
  err.textContent=''
  submit.disabled=true;submit.textContent='자료 전송 중…'
  form.inert=true
  try{
   const response=await request('',{method:'POST',body})
   active=response.id
   form.reset();files.length=0;fileList();setMode()
   await refresh()
   if(root.isConnected)output.scrollIntoView({block:'start'})
  }catch(error){err.textContent=error.message}
  finally{form.inert=false;submit.disabled=false;submit.innerHTML='노트 만들기 '+icon('arrow')}
 }
 return root
}


