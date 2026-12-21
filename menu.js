'use strict'
const nav=document.querySelector('#navigation'),menu=document.querySelector('#menu')
const researchButton=document.getElementById('research-menu'),subnav=document.getElementById('research-links')
function showResearch(open){
 researchButton.setAttribute('aria-expanded',String(open))
 subnav.hidden=!open
}
function showMenu(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 if(!open)showResearch(false)
}
menu.onclick=()=>showMenu(!nav.classList.contains('open'))
researchButton.onclick=()=>showResearch(subnav.hidden)
document.addEventListener('click',event=>{
 if(!menu.contains(event.target)&&!researchButton.contains(event.target))showMenu(false)
})
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
  if(!subnav.hidden){showResearch(false);researchButton.focus()}
  else if(nav.classList.contains('open')){showMenu(false);menu.focus()}
 }
 if(event.key==='ArrowDown'&&event.target===researchButton){
  event.preventDefault()
  showResearch(true)
  subnav.querySelector('a').focus()
 }
})
document.addEventListener('focusin',e=>{
 if(!e.target.closest('.research-nav'))showResearch(false)
 if(!nav.contains(e.target)&&!menu.contains(e.target))showMenu(false)
})
window.matchMedia('(max-width:910px)').addEventListener('change',()=>showMenu(false))
