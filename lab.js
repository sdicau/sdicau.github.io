'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const sections=all('#navigation > a[href^="#"], #research-menu').map(link=>[link,$(link.hash||'#research')])
function scrollNav(){
 const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-3
 const professor=sections.find(([,section])=>section.id==='professor')
 const showingProfessor=location.hash==='#professor' && professor[1].getBoundingClientRect().top>=-1
 const here=atEnd ? (showingProfessor ? professor : sections.at(-1)) : sections.filter(([,section])=>section.getBoundingClientRect().top<120).at(-1)
 for(const pair of sections)if(pair===here)pair[0].setAttribute('aria-current','location');else pair[0].removeAttribute('aria-current')
}
window.addEventListener('scroll',scrollNav,{passive:true})
window.addEventListener('resize',scrollNav)
window.addEventListener('hashchange',scrollNav)
function researchArt(){
 const dark='#104fdc',blue='#2183f8',pale='#77bdff'
 const line=(x,y,u,v,color=blue,w=1.1,opacity=.55)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-width="'+w+'" opacity="'+opacity+'"/>'
 const point=(x,y,r,color=dark,stroke='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 function art(id,content){
  $(id).innerHTML='<svg aria-hidden="true" viewBox="0 0 380 160" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="grid'+id.slice(1)+'" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#9ec6f2"/></pattern></defs><rect x="-120" y="-15" width="620" height="190" opacity=".67" fill="url('+id.replace('#','#grid')+')"/>'+content+'</svg>'
 }
 let pitch='<g transform="translate(190 80) skewX(-18) scale(1 .85) translate(-190 -80)"><g fill="#e1eeff" stroke="#72a9ed" stroke-width="1.35"><rect x="64" y="9" width="252" height="142" rx="2"/><circle cx="190" cy="80" r="24"/><path d="M190 9v142M64 37h39v86H64m0-62h15v38H64M316 37h-39v86h39m0-62h-15v38h15"/></g><path d="M107 86 145 49 205 65 238 117 147 113Z" fill="#367cff1c" stroke="#246aff" stroke-width="1.7"/><path d="M107 86 205 65 147 113 145 49" stroke="#397ffd" stroke-width="1.1"/><path d="M205 65Q240 25 289 55" stroke="#134fd4" stroke-width="2.4" stroke-dasharray="5 5"/>'
 for(const [x,y] of [[107,86],[145,49],[205,65],[238,117],[147,113]])pitch+=point(x,y,6.5,dark,'white',2)
 for(const [x,y] of [[135,78],[227,84],[246,48],[196,104],[265,99],[113,36]])pitch+=point(x,y,5.5,'white',blue,2)
 pitch+=point(289,55,11,'#0966ff22',blue)+point(289,55,5,dark)
 art('#pitch',pitch+'</g>')
 let seed=2191
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let edges='',dots=''
 for(const [x,y,t,c] of [[100,83,26,dark],[189,44,20,blue],[196,116,14,'#4da0fc'],[274,77,23,dark]]){
  const cluster=[[x,y]]
  for(let k=0;k<t;k++){
   let a=k*2.4,d=14+rand()*43,u=x+d*Math.cos(a),v=y+d*Math.sin(a)*.79
   edges+=line(x,y,u,v,c,1,.33)
   if(k>1)for(let m=0;m<2;m++)edges+=line(u,v,...cluster[Math.floor(rand()*k)],blue,.84,.3)
   dots+=point(u,v,1.8+rand()**2*4.4,rand()>.55?c:pale,'#ecf5ff',.7)
   cluster.push([u,v])
  }
  dots+=point(x,y,11,c,'white',1.8)
 }
 art('#network',edges+line(100,83,189,44)+line(100,83,196,116)+line(189,44,274,77)+line(196,116,274,77)+line(189,44,196,116)+dots)
 let waves=''
 for(let i=0;i<18;i++){
  let path=''
  for(let x=0;x<=380;x+=2){
   let y=87+Math.sin(x/25+i*.24)*Math.sin(x/122)*30+i*1.2
   path+=(x?'L':'M')+x+' '+y.toFixed(1)
  }
  waves+='<path d="'+path+'" stroke="#4895ff" stroke-width="1" opacity=".18"/>'
 }
 art('#signals',waves+'<path d="M0 82H52Q63 82 72 73T90 82H121L132 66 144 102 162 22 181 131 197 62 211 82H238Q255 44 272 82H294L302 72 310 86 319 82H380" stroke="#175aea" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'+point(162,22,13,'#2270ff22')+point(162,22,5,dark,'white',2)+point(181,131,5,dark,'white',2)+point(255,63,5,blue,'white',2))
}
researchArt()
const year=$('#year'),indexFilter=$('#index-filter'),query=$('input[type=search]')
const result=$('#results'),expand=$('#expand'),reset=$('#reset')
const kinds={
 abstract:'Meeting abstract', conference:'Conference paper',
 accepted:'Accepted · 14 Dec 2026', reprint:'English republication', correction:'Correction'
}
const indexes={
 SSCI:'Social Sciences Citation Index',
 SCIE:'Science Citation Index Expanded',
 KCI:'Korea Citation Index',
 SCOPUS:'Scopus'
}
const fold=value=>value.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'')
const searchText=new Map(papers.map(p=>[p,fold([p.title,p.titleEn,p.originalTitle,p.authors,p.authorsKo||'이제욱',p.journal,p.journalKo,p.doi,p.year,kinds[p.kind],p.index,indexes[p.index]].join(' '))]))
const years=[...new Set(papers.map(p=>p.year))].sort((a,b)=>b-a)
year.add(new Option('All years',''))
for(const y of years)year.add(new Option(String(y),String(y)))
function node(parent,tag,cls,text){
 const el=document.createElement(tag)
 if(cls)el.className=cls
 if(text)el.textContent=text
 parent.append(el)
 return el
}
function link(parent,label,url){
 const a=node(parent,'a','',label)
 a.href=url
 a.target='_blank'
 a.rel='noopener noreferrer'
 return a
}
function entry(parent,p){
 const row=node(parent,'article','record')
 const label=p.index
 const badge=node(row,'span','index-label '+label.toLowerCase().replace(' ','-'),label)
 const details=indexes[label]
 badge.title=p.kind!=='conference' ? details+' · Journal coverage in '+p.year : details
 const info=node(row,'div')
 if(p.kind)node(info,'span','kind',kinds[p.kind])
 const doi=p.doi?'https://doi.org/'+p.doi:''
 const kci=p.kci?'https://www.kci.go.kr/kciportal/landing/article.kci?arti_id='+p.kci:''
 const primary=p.kind==='accepted'?p.url:kci||doi||p.url
 const title=node(info,'h3')
 const english=p.titleEn||p.title
 if(primary)link(title,english,primary)
 else title.textContent=english
 function authors(parent,names,separator){
  const byline=node(parent,'p')
  names.split(separator).forEach((name,i)=>{
   if(i)byline.append(' · ')
   if(/^(?:(?:Jea Woog|Jeawoog|Jea W\.|J\.W\.|J\.-U\.) Lee|이제욱)$/.test(name))node(byline,'strong','',name)
   else byline.append(name)
  })
 }
 authors(info,p.authors,' · ')
 node(info,'p','journal',p.journal)
 const korean=p.titleEn?p.title:p.originalTitle
 if(korean){
  const translation=node(info,'div','translation')
  translation.lang='ko'
  const subtitle=node(translation,'h4')
  const url=p.originalTitle?'https://doi.org/'+p.related:primary
  if(p.originalTitle)node(subtitle,'span','source-label','국문 원제 · ')
  if(url)link(subtitle,korean,url)
  else subtitle.append(korean)
  if(p.authorsKo)authors(translation,p.authorsKo,', ')
  if(p.journalKo)node(translation,'p','journal',p.journalKo)
 }
 const links=node(row,'div','links')
 if(doi&&p.kind!=='accepted'){
  const d=link(links,'DOI',doi)
  d.title=p.doi
  d.setAttribute('aria-label','DOI '+p.doi)
 }
 if(kci)link(links,'KCI record',kci)
 if(p.url)link(links,p.url.includes('pubmed.')?'PubMed':p.url.includes('kiss.')?'KISS':p.kind==='accepted'?'Abstract':'ScholarWorks',p.url)
 if(p.related&&!p.originalTitle)link(links,'English edition','https://doi.org/'+p.related)
}
function updateExpand(){
 const groups=all('#results details')
 expand.hidden=groups.length<2
 expand.textContent=groups.every(g=>g.open)?'Collapse all':'Expand all'
}
function render(){
 const words=query.value.trim().split(/\s+/).map(fold).filter(Boolean)
 const filtered=!!(words.length||year.value||indexFilter.value)
 const records=papers.filter(p=>
  (!year.value||String(p.year)===year.value)&&
  (!indexFilter.value||p.index===indexFilter.value)&&
  words.every(w=>searchText.get(p).includes(w)))
 reset.hidden=!filtered
 $('#live').textContent=records.length+(records.length===1?' result':' results')
 result.replaceChildren()
 if(!records.length)node(result,'p','empty','No matching publications. Try a different year, index or search term.')
 let visible=0
 for(const y of years){
  const set=records.filter(r=>r.year===y)
  if(!set.length)continue
  const group=node(result,'details')
  group.dataset.year=y
  group.open=filtered||visible<2
  const sum=node(group,'summary','',String(y))
  node(sum,'span','',String(set.length))
  const list=node(group,'div','entries')
  for(const p of set)entry(list,p)
  group.ontoggle=updateExpand
  visible++
 }
 updateExpand()
 scrollNav()
}
expand.onclick=()=>{
 const groups=all('#results details'),open=groups.some(g=>!g.open)
 groups.forEach(g=>g.open=open)
 updateExpand()
}
query.oninput=year.onchange=indexFilter.onchange=render
reset.onclick=()=>{
 query.value=year.value=indexFilter.value=''
 render()
 query.focus()
}
render()
