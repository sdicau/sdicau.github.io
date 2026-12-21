'use strict'
const archive=document.querySelector('.directory')
const finder=document.querySelector('#finder'),term=finder.querySelector('input'),filter=finder.querySelector('select')
const papersList=Array.from(archive.querySelectorAll('.archive-item'))
const sectionsList=Array.from(archive.querySelectorAll('.period'))
const statusLine=document.querySelector('#tally')
const normalizeQuery=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\s.‘’'()\-–—,]/g,'')
const corpus=papersList.map(r=>normalizeQuery(r.textContent+' '+r.closest('.period').dataset.period))
function applyFilters(){
 const words=term.value.trim().split(/\s+/).map(normalizeQuery)
 let n=0
 papersList.forEach((r,i)=>{
   r.hidden=!!((filter.value&&filter.value!==r.dataset.category)||words.some(w=>!corpus[i].includes(w)))
   if(!r.hidden)n++
 })
 sectionsList.forEach(s=>s.hidden=!s.querySelector('.archive-item:not([hidden])'))
 document.getElementById('no-results').hidden=n>0
 document.getElementById('clear').hidden=!(term.value||filter.value)
 statusLine.textContent=n===1?'1 entry':n+' entries'
}
finder.hidden=false
finder.addEventListener('submit',e=>e.preventDefault())
term.oninput=filter.onchange=applyFilters
document.getElementById('clear').onclick=()=>{
 term.value=filter.value=''
 applyFilters()
 term.focus()
}
applyFilters()
