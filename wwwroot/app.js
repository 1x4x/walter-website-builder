const $=s=>document.querySelector(s)
const defaults={
 Hero:['◩','Beyond the ridge','FIELD NOTES   /   VOL. 01'],
 Heading:['H','Into the wild',''],
 Text:['¶','A collection of stories from the trail, tracing quiet paths through the mountains and the people we meet along the way.',''],
 Button:['↗','Get in touch','mailto:hello@example.com'],
 Image:['▧','https://','Image description']
}
function block(type){
 const [,text,detail]=defaults[type]
 return {type,text,detail}
}
let site,id,index=0,dirty=false,revision=0
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const url=(s,image=false)=> (/^https?:\/\//i.test(s)||(!image&&/^(mailto:|#)/i.test(s)))?esc(s):'#'
const art=`<svg viewBox="0 0 900 440" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#80527b"/><stop offset=".64" stop-color="#ffa479"/></linearGradient>
<filter id="noise"><feTurbulence baseFrequency=".48" numOctaves="3"/></filter></defs>
<path fill="url(#sky)" d="M0 0H900V440H0Z"/><circle fill="#ffe2ac" cx="663" cy="155" r="87"/>
<path fill="#b85c59" d="M0 180L160 115 320 209 497 148 565 194 690 233 820 121 900 154V440H0"/>
<path fill="#673951" d="M0 100L85 149 151 166 321 270 386 244 540 301 719 197 756 203 900 113V440H0"/>
<path fill="#342339" d="M0 182L131 258 238 274 482 372 726 269 900 221V440H0"/>
<path fill="#141418" d="M0 280L251 356 572 415 900 284V440H0"/>
<path filter="url(#noise)" opacity=".19" d="M0 0H900V440H0Z"/></svg>`
function renderBlock({type,text,detail}){
 const t=esc(text), d=esc(detail)
 switch(type){
 case 'Hero':return `<header>${art}<div><small>${d}</small><h1>${t}</h1></div></header>`
 case 'Heading':return `<h2>${t}</h2>`
 case 'Text':return `<p>${t}</p>`
 case 'Button':return `<a href="${url(detail)}">${t}</a>`
 case 'Image':return `<img src="${url(text,true)}" alt="${d}">`
 }
}
function html(){
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${esc(site.name)}</title>
<style>
body{margin:0 auto 70px;background:#141418;color:#fffaf4;font:17px Arial;overflow-wrap:anywhere}
nav{padding:21px 7%;font-weight:bold;font-size:19px}nav:before{content:'▲';color:${site.color};margin-right:10px}
header{height:clamp(330px,49vw,560px);position:relative;display:flex;align-items:end;background:#342339}
svg{position:absolute;width:100%;height:100%}div{position:relative;padding:0 7% 7%;text-shadow:0 2px 18px #30132b80}
small{font:bold 12px monospace;letter-spacing:3px}
h1,h2{font:normal clamp(48px,8vw,116px)/1 Georgia;letter-spacing:-.045em;margin:15px 0 0}
h2{font-size:clamp(36px,5vw,68px);margin:38px 7% 0}
p{margin:18px 7%;max-width:680px;color:#c5c3c6;line-height:1.65;white-space:pre-wrap}
a{display:inline-block;margin:12px 7%;background:${site.color};color:#161519;padding:14px 23px;border-radius:30px;text-decoration:none;font-weight:bold}
img{display:block;width:86%;margin:28px auto}
</style><nav>${esc(site.name)}</nav>${site.blocks.map(renderBlock).join('')}</html>`
}
function render(){ $('iframe').srcdoc=html() }
function changed(){
 revision++
 dirty=true
 $('#status').textContent='Unsaved changes'
 render()
}
function draw(){
 $('#name').value=site.name
 $('#color').value=site.color
 $('#layers').replaceChildren()
 site.blocks.forEach((b,i)=>{
  const el=document.createElement('button')
  el.textContent=defaults[b.type][0]+'　'+b.type
  el.classList.toggle('active',i===index)
  el.onclick=()=>{index=i;draw()}
  $('#layers').append(el)
 })
 const b=site.blocks[index]
 $('#editor').hidden=!b
 if(!b)return
 $('#type').textContent=b.type
 $('#content').value=b.text
 $('#caption').textContent=b.type==='Image'?'Image URL':'Text'
 $('#detail').value=b.detail
 const label={Hero:'Eyebrow',Image:'Alternative text',Button:'Link URL'}[b.type]
 $('#extra').style.display=label?'block':'none'
 $('#extra span').textContent=label||''
 $('#up').disabled=index===0
 $('#down').disabled=index===site.blocks.length-1
}
for(const type of Object.keys(defaults)){
 const el=document.createElement('button')
 el.innerHTML='<b>'+defaults[type][0]+'</b>'+type
 el.onclick=()=>{index=site.blocks.push(block(type))-1;changed();draw()}
 $('#tools').append(el)
}
function move(delta){
 const [item]=site.blocks.splice(index,1)
 if(delta)site.blocks.splice(index+=delta,0,item)
 else index=Math.max(0,Math.min(index,site.blocks.length-1))
 changed();draw()
}
$('#up').onclick=()=>move(-1)
$('#down').onclick=()=>move(1)
$('#remove').onclick=()=>move(0)
for(const [field,key] of Object.entries({name:'name',color:'color',content:'text',detail:'detail'})){
 $('#'+field).oninput=e=>{
  const target=['name','color'].includes(field)?site:site.blocks[index]
  target[key]=e.target.value
  changed()
 }
}
for(const mode of ['desktop','mobile']){
 $('#'+mode).onclick=()=>{
  $('iframe').style.width=mode==='mobile'?'390px':''
  for(const m of ['desktop','mobile'])$('#'+m).classList.toggle('active',mode===m)
 }
}
$('#preview').onclick=e=>e.target.textContent=$('main').classList.toggle('full')?'Edit':'Preview'
$('#download').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([html()],{type:'text/html'}))
 link.download='index.html'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
const menu=$('#projects')
function fresh(name){
 id=crypto.randomUUID()
 site={name,color:'#ffb98a',blocks:['Hero','Heading','Text','Button'].map(block)}
 menu.add(new Option(name,id))
 menu.value=id
 index=0;changed();draw()
}
const discard=()=>!dirty||confirm('Discard unsaved changes?')
$('#create').onclick=()=>{
 if(!discard())return
 const name=prompt('Site name','New site')?.trim()
 if(name){
  if(!menu.selectedOptions[0].dataset.saved)menu.selectedOptions[0].remove()
  fresh(name)
 }
}
async function request(path='',options){
 const response=await fetch('/api/sites'+path,options)
 if(!response.ok)throw Error('Request failed')
 if(response.status!==204)return response.json()
}
async function openSite(next){
 const previous=menu.querySelector('option[value="'+id+'"]')
 const data=await request('/'+next)
 if(previous&&!previous.dataset.saved)previous.remove()
 site=data;id=next;menu.value=id;index=0;dirty=false
 $('#status').textContent='Saved'
 draw();render()
}
menu.onchange=async()=>{
 if(!discard()){menu.value=id;return}
 try{await openSite(menu.value)}catch{menu.value=id;alert('Could not load site')}
}
$('#save').onclick=async()=>{
 if(!site.name.trim())return $('#name').focus()
 const rev=revision, option=menu.selectedOptions[0],name=site.name
 $('#save').disabled=true
 try{
  await request('/'+id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(site)})
  option.dataset.saved='yes';option.textContent=name
  if(revision===rev){dirty=false;$('#status').textContent='Saved'}
 }catch{alert('Save failed. Your edits are still open.')}
 finally{$('#save').disabled=false}
}
window.onbeforeunload=e=>{if(dirty)e.preventDefault()}
async function init(){
 try{
  const sites=await request()
  for(const s of sites){
   const option=new Option(s.name,s.id)
   option.dataset.saved='yes';menu.add(option)
  }
  if(sites.length)return await openSite(sites[0].id)
 }catch{alert('Could not load saved sites')}
 fresh('Alpine Journal')
}
init()
