const $=q=>document.querySelector(q)
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const photos=[['foto1.jpg','Desenho livre'],['foto2.jpg','Degradê'],['foto3.png','Cacheado'],['foto4.png','Clássico']]
const bar=$('header'),nav=$('nav'),menu=$('#menu'),gallery=$('.gallery'),dialog=$('dialog')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'×':'☰'
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(e.target!==menu)toggle(false)})
const anchors=[...nav.querySelectorAll('a')]
function scrollState(){
 bar.classList.toggle('fixed',scrollY>85)
 const progress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)
 bar.style.setProperty('--progress',Math.min(1,progress))
 let current=anchors.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.42).pop()
 if(progress>.985)current=anchors.at(-1)
 anchors.forEach(a=>a.classList.toggle('current',current===a))
}
addEventListener('scroll',scrollState,{passive:true})
addEventListener('resize',scrollState)
scrollState()
const strip=$('.tape')
strip.firstElementChild.textContent=strip.firstElementChild.textContent.repeat(2)
strip.append(strip.firstElementChild.cloneNode(true))
let active=0
function setImage(img,i){
 img.src=photos[i][0];img.alt=photos[i][1]
 if(motion)img.animate([{opacity:.25,transform:'scale(1.06)'},{opacity:1,transform:'scale(1)'}],{duration:440,easing:'ease-out'})
}
function zoom(i){
 active=(i+photos.length)%photos.length
 setImage($('dialog img'),active)
 $('dialog strong').textContent=photos[active][1]
 if(!dialog.open)dialog.showModal()
}
photos.forEach(([url,name],i)=>{
 const thumb=document.createElement('button')
 thumb.innerHTML='<img src="'+url+'" alt="'+name+'">'
 thumb.setAttribute('aria-pressed',i===0)
 thumb.onclick=()=>{
   cycle(i)
   for(const t of $('.thumbs').children)t.setAttribute('aria-pressed',t===thumb)
 }
 $('.thumbs').append(thumb)
 const card=document.createElement('button')
 card.innerHTML='<img src="'+url+'" alt=""><strong>'+name+'</strong>'
 card.onclick=()=>zoom(i)
 gallery.append(card)
})
let destination=null
gallery.addEventListener('scrollend',()=>destination=null)
for(const event of ['pointerdown','wheel','touchstart'])gallery.addEventListener(event,()=>destination=null,{passive:true})
function step(dir){
 if(dialog.open)return zoom(active+dir)
 const end=gallery.scrollWidth-gallery.clientWidth
 const stops=[...new Set([...gallery.children].map(el=>Math.min(end,el.offsetLeft-gallery.firstElementChild.offsetLeft)))]
 const from=destination??gallery.scrollLeft
 const index=stops.reduce((best,pos,i)=>Math.abs(pos-from)<Math.abs(stops[best]-from)?i:best,0)
 destination=stops[(index+dir+stops.length)%stops.length]
 gallery.scrollTo({left:destination,behavior:motion?'smooth':'instant'})
}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>step(+b.dataset.dir))
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')toggle(false)
 if(dialog.open&&['ArrowRight','ArrowLeft'].includes(e.key))step(e.key==='ArrowRight'?1:-1)
})
let x
dialog.onpointerdown=e=>x=e.clientX
dialog.onpointerup=e=>{if(Math.abs(e.clientX-x)>50)step(Math.sign(x-e.clientX))}
const choice=$('#choice')
choice.onchange=()=>$('#book').href='https://wa.me/5511978054354?text='+encodeURIComponent('Oi, Paulinho! Queria agendar '+choice.value.toLowerCase()+'. Qual o valor e quais horários estão disponíveis?')
choice.onchange()
if(motion&&'IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  reveal.unobserve(target)
  target.animate([{opacity:.45,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'})
 }),{threshold:.06})
 document.querySelectorAll('h2,.gallery,details,article,.form').forEach(el=>reveal.observe(el))
}
const poster=$('.poster'),frame=$('.frame')
let currentPhoto=0,playing=motion,timer
function schedule(){
 clearTimeout(timer)
 if(playing)timer=setTimeout(()=>{
 if(!document.hidden && !dialog.open && poster.getBoundingClientRect().bottom>0){
 const next=(currentPhoto+1)%photos.length
 $('.thumbs').children[next].click()
 }else schedule()
 },4500)
}
function cycle(i){
 currentPhoto=i
 const prev=frame.lastElementChild
 const img=new Image()
 img.src=photos[i][0];img.alt=photos[i][1]
 prev.className='old'
 frame.append(img)
 setTimeout(()=>prev.remove(),motion?900:0)
 poster.classList.add('paused')
 void poster.offsetWidth
 poster.classList.toggle('paused',!playing)
 schedule()
}
if(motion){
 let index=0
 document.querySelectorAll('h1 span').forEach(row=>{
 const chars=[...row.textContent];row.textContent=''
 for(const c of chars){
 const el=document.createElement('i')
 el.textContent=c;el.style.setProperty('--letter',index++);row.append(el)
 }
 })
 const pause=document.createElement('button')
 pause.className='pause'
 function paint(){
 pause.textContent=playing?'❚❚':'▶'
 pause.setAttribute('aria-label',playing?'Pausar animações':'Retomar animações')
 poster.classList.toggle('paused',!playing)
 schedule()
 }
 pause.onclick=()=>{playing=!playing;paint()}
 poster.append(pause)
 paint()
}
