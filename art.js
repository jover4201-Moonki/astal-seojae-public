// Original ink illustrations
function illustration(id,banner=false){
 const ink={vessel:'#133f84',finance:'#283e91',martingale:'#094577'}[id]
 const pale={vessel:'#eef6ff',finance:'#f3f6ff',martingale:'#effaff'}[id]
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const path=(d,fill="none",w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke-width="'+w+'"/>'
 const g=(t,s)=>'<g transform="'+t+'">'+s+'</g>'
 const oval=(x,y,w,h,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>'
 const leaf=(x,y,a,k)=>g('translate('+x+' '+y+') rotate('+a+') scale('+k+')',
 path('M0 0Q-17 -26 4 -56Q19 -18 0 0',pale,1.6)+path('M0 0Q4 -32 4 -56')+
 repeat(12,i=>path('M'+(i/3)+' '+(-i*3-4)+'l'+(i%2?6:-6)+' -10','none',.7)))
 const branch=(x,y,a,k)=>g('translate('+x+' '+y+') rotate('+a+') scale('+k+')',
 path('M0 0Q-17 -108 37 -195','none',2)+repeat(9,i=>leaf(71*(i/9)**2-34*i/9,21*(i/9)**2-24*i,(i%2?59:-46)+i*3,1.3-i*.045))+leaf(37,-195,32,1))
 const coin=(x,y,a=0)=>g('translate('+x+' '+y+') rotate('+a+')',path('M-34 0V10C-32 22 32 22 34 10V0Z','#deaa51',1.6)+repeat(15,i=>path('M'+(-32+i*4.55)+' 1v'+(13-0.13*(i-7)**2)))+oval(0,0,34,8,'#ffdf89')+oval(0,0,28,5,'none'))
 const pile=(x,y,n)=>repeat(n,i=>coin(x+2*Math.cos(i*4),y-i*10))
 const bowl=oval(300,157,138,34,'#79ace0')+pile(255,170,5)+pile(318,168,9)+pile(369,167,4)+pile(291,180,3)+coin(205,156,-13)+
 path('M249 273V290C253 306 347 306 351 290V273Z',ink,2)+path('M253 289Q300 303 347 289',pale,2)+
 path('M162 157C179 201 421 201 438 157Q420 289 300 289Q180 289 162 157',pale,2.5)+
 repeat(46,i=>{const u=i/45*2-1;return path('M'+(300+u*130)+' '+(199-u*u*24)+'q'+(-u*21)+' 65 '+(-u*95)+' '+(88-u*u*5),'none',.55+u*u*.65)})+
 repeat(10,i=>path('M'+(165+i*3)+' '+(173+i*6)+'q'+(42+i*4)+' 105 '+(169-i*4)+' '+(108-i*6),'none',.75))+
 path('M166 177C207 220 393 220 434 177L430 191C388 233 212 233 170 191Z',ink,2)+
 path('M170 186C214 227 386 227 430 186',pale,1.5)+path('M162 157C179 201 421 201 438 157V165C421 209 179 209 162 165Z',pale,2)
 const report=g('rotate(-11 300 175)',path('M212 66H383V283H212Z',ink,2)+path('M203 57H374V274H203Z',pale,2)+path('M222 79H322M222 88H293','none',4)+repeat(7,i=>path('M223 '+(115+i*9)+'h125'))+repeat(5,i=>path('M'+(232+i*23)+' 249v-'+(20+i*12),'none',14)))+
 g('rotate(-39 343 172)',path('M334 220H352V316H334Z',ink)+path('M337 242v68',pale,2)+oval(343,172,61,61,'#a4bbff')+oval(343,172,55,55,ink)+oval(343,172,51,51,pale)+g('rotate(28 343 172)',repeat(5,i=>path('M'+(315+i*14)+' 197v-'+(13+i*11),'none',8))+path('M310 172L325 158L337 165L365 134M355 134H365V144','none',2)))
 const die=(x,y,a,k)=>g('translate('+x+' '+y+') rotate('+a+') scale('+k+')',path('M0 -90L84 -49V48L0 91L-84 48V-49Z',pale,3)+path('M0 -4L84 -49V48L0 91Z','#8aceff',2)+path('M-84 -49L0 -4V91','none',2)+repeat(21,i=>path('M'+(i*4)+' '+(89-i*2.05)+'v-92','none',.65))+oval(0,-48,13,7,ink)+g('matrix(1 .52 0 1 -42 20)',repeat(5,i=>oval([0,-21,21,-21,21][i],[0,-24,-24,24,24][i],8,9,ink)))+g('matrix(1 -.52 0 1 42 20)',repeat(3,i=>oval(i*21-21,i*24-24,8,9,ink))))
 return '<svg class="art" aria-hidden="true" viewBox="0 0 600 350" fill="none" stroke="'+ink+'" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">'+
 (banner?'<circle cx="308" cy="172" r="152" fill="#f9fdff" opacity=".51" stroke="none"/>':'')+
 repeat(16,i=>path('M'+(58+(i*31)%110)+' '+(295+i*1.5)+'h'+(370+(i*43)%90),'none',.65))+
 branch(230,296,-40,.83)+branch(372,296,25,1)+branch(400,300,57,.63)+
 (id==='vessel'?bowl+pile(161,284,3)+pile(418,292,2)+coin(109,300):id==='finance'?report:die(350,143,17,.98)+die(245,218,-9,.93))+
 [[127,115,1],[188,66,.55],[416,74,.75],[511,174,.8],[87,223,.5]].map(([x,y,k])=>g('translate('+x+' '+y+') scale('+k+')',path('M0 -16Q1 -1 11 0Q1 1 0 16Q-1 1 -11 0Q-1 -1 0 -16','#ffd574'))).join('')+'</svg>'
}
