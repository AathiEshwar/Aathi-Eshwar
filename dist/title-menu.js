import {projects} from './cases.js';
import {profiles,techCollection,economyModel} from './project-profile.js';
const $=x=>document.getElementById(x);
const root=$('experience'),modal=$('details'),body=$('detail-body');
const features=[
 {id:'tiny',label:'Tiny Trouble',category:'Gameplay design',art:'assets/tiny-project.webp',accent:'#e6ba88'},
 {id:'tag',label:'TAG Poker',category:'Game UX & engagement',art:'assets/tag-project.webp',accent:'#9cd7ab'},
 {id:'track',label:'Track Master',category:'Casual game design',art:'assets/track-project.webp',accent:'#a9c9e8'},
 {id:'trident',label:'Systems & progression',category:'Economy, LiveOps & MetaOps',art:'assets/systems-project.webp',accent:'#e5bf7b'},
 {id:'sandman',label:'Technical art',category:'Real-time implementation',art:'assets/tech-project.webp',accent:'#c8b5ed'}
];
const order=['tiny','tag','track','trident','vikven','mythopia','penfight','sandman','world','topdown'];
const homeArt='assets/menu-world.webp';
let current='home',selected='tiny',layer=$('image-a'),art=homeArt,rev=0,game=null,gamePending=null,gl=null,lastFocus=null;
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let librarySelection=null;
try{const preference=localStorage.getItem('aathi-motion');if(preference!==null)reduced=preference==='off'}catch{}
const screens=['home','work','play','about','contact'];
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n}
function btn(label,fn,cls='action quiet'){const b=el('button',cls,label);b.addEventListener('click',fn);return b}
function link(label,href,primary=false){const a=el('a','action '+(primary?'primary':'quiet'),label);a.href=href;if(!href.startsWith('mailto:')){a.target='_blank';a.rel='noopener'}return a}
function setArt(src){
 if(src===art){rev++;return}
 const token=++rev,preload=new Image();
 const done=()=>{if(token!==rev||art===src)return;const next=layer.id==='image-a'?$('image-b'):$('image-a');next.style.setProperty('--art','url("'+src+'")');next.classList.add('current');layer.classList.remove('current');layer=next;art=src};
 preload.onload=done;preload.onerror=()=>{};preload.src=src;if(preload.complete&&preload.naturalWidth)done();
}
function applyMotion(){root.classList.toggle('reduced',reduced);$('motion').setAttribute('aria-pressed',String(reduced));$('motion').querySelector('span').textContent=reduced?'Off':'On';if(reduced){root.style.setProperty('--mx','0px');root.style.setProperty('--my','0px')}gl?.motion(reduced)}
$('motion').addEventListener('click',()=>{reduced=!reduced;try{localStorage.setItem('aathi-motion',reduced?'off':'on')}catch{}applyMotion()});applyMotion();
root.addEventListener('pointermove',e=>{if(reduced||current==='play'||e.pointerType==='touch')return;const a=root.getBoundingClientRect(),x=(e.clientX-a.width/2)/a.width,y=(e.clientY-a.height/2)/a.height;root.style.setProperty('--mx',(-x*15)+'px');root.style.setProperty('--my',(-y*12)+'px');gl?.move(x,y)});
root.addEventListener('pointerleave',()=>{root.style.setProperty('--mx','0px');root.style.setProperty('--my','0px');gl?.move(0,0)});
const menus=[...document.querySelectorAll('.menu-item')];
menus.forEach(m=>{const select=()=>menus.forEach(x=>x.classList.toggle('selected',x===m));m.addEventListener('pointerenter',select);m.addEventListener('focus',select)});
function getFeature(id){return features.find(f=>f.id===id)||features[0]}
for(const f of features){const b=el('button','project-button');b.dataset.project=f.id;const span=el('span');span.append(el('strong','',f.label),el('small','',f.category));const mark=el('span','mark','›');mark.setAttribute('aria-hidden','true');b.append(span,mark);b.addEventListener('click',()=>selectProject(f.id));$('project-list').append(b);const opt=el('option','',f.label);opt.value=f.id;$('project-select').append(opt)}
$('project-select').addEventListener('change',e=>selectProject(e.target.value));
function selectProject(id,write=true){
 const f=getFeature(id),p=projects[f.id];selected=f.id;root.dataset.project=selected;
 root.style.setProperty('--accent',f.accent);
 $('project-type').textContent=p.type;$('project-title').textContent=f.label;$('project-intro').textContent=p.intro;
 $('project-tags').replaceChildren(...p.tags.map(t=>el('span','',t)));
 const profile=selected==='sandman'?techCollection:profiles[selected];
 const summary=$('project-profile');summary.replaceChildren();
 for(const [label,value] of [['Context',profile.ownership],['Status',profile.status]]){const fact=el('div','profile-fact');fact.append(el('span','',label),el('strong','',value));summary.append(fact)}
 if(selected==='sandman'){$('project-intro').textContent='A selection of technical art and real-time work, spanning procedural effects, environment composition and Unreal Engine.';$('project-type').textContent='TECHNICAL ART · REAL-TIME IMPLEMENTATION';$('project-tags').replaceChildren(...['Houdini','Unreal Engine','Environment art','VFX'].map(t=>el('span','',t)))}
 $('art-credit').textContent='AI-assisted concept illustration · not actual game footage';
 $('project-select').value=selected;
 document.querySelectorAll('.project-button[data-project]').forEach(b=>{const active=b.dataset.project===selected;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
 $('project-case').textContent=selected==='sandman'?'Explore technical art':'View case study';
 $('project-extra').hidden=!['tiny','tag','track'].includes(selected);
 const extra=$('project-extra');extra.textContent=selected==='tiny'?'Play challenge':'View on Google Play';
 if(selected==='tiny'){extra.href='#play';extra.removeAttribute('target');extra.removeAttribute('rel')}
 else {const listing=p.links.find(([,url])=>url.startsWith('https://play.google.com/'));if(listing){extra.href=listing[1];extra.target='_blank';extra.rel='noopener noreferrer'}}
 if(current==='work'){setArt(f.art);if(write)history.replaceState(null,'','#work/'+selected)}
}
$('project-case').addEventListener('click',()=>{librarySelection=null;selected==='sandman'?openIndex(['sandman','world','topdown']):openCase(selected)});
$('project-extra').addEventListener('click',e=>{if(selected==='tiny'){e.preventDefault();go('play')}});
$('all-projects').addEventListener('click',()=>openIndex());$('play-case').addEventListener('click',()=>{game?.pause();librarySelection=null;openCase('tiny')});
function closeModal(){if(modal.open)modal.close()}
$('detail-back').addEventListener('click',()=>{if(librarySelection)openIndex(librarySelection)});
function showModal(){if(!modal.open){lastFocus=document.activeElement;modal.showModal()}modal.scrollTop=0;$('close-detail').focus({preventScroll:true})}
$('close-detail').addEventListener('click',closeModal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});modal.addEventListener('close',()=>{body.querySelectorAll('video').forEach(v=>v.pause());librarySelection=null;const url=new URL(location.href);if(url.searchParams.has('project')){url.searchParams.delete('project');history.replaceState(null,'',url.href)}lastFocus?.focus?.({preventScroll:true})});
function openIndex(ids=order){
 librarySelection=[...ids];$('detail-back').hidden=true;modal.style.removeProperty('--accent');modal.classList.remove('has-case');
 body.replaceChildren(el('p','section-label','PROJECT LIBRARY'));
 const h=el('h2','',ids.length===order.length?'Selected work':'Technical art');h.id='detail-title';body.append(h,el('p','detail-intro','Choose a project to explore its design decisions and original evidence.'));
 const rows=el('div','index-list');for(const id of ids){
   const p=projects[id],profile=profiles[id],row=el('button','index-row');
   row.style.setProperty('--row-accent',profile.accent);
   const thumb=el('span','index-thumb');if(profile.art){const img=el('img');img.src=profile.art;img.alt='';img.loading='lazy';thumb.append(img)}else{const initial=el('span','index-no-art',p.title.slice(0,1));initial.setAttribute('aria-hidden','true');thumb.append(initial)}
   const meta=el('span','index-meta');meta.append(el('small','index-status',profile.status),el('strong','',p.title),el('small','',profile.focus));row.append(thumb,meta);row.addEventListener('click',()=>openCase(id));rows.append(row)
 }body.append(rows);showModal()
}
function makeEconomyLab(){
 const section=el('section','economy-lab');section.append(el('p','section-label','INTERACTIVE ECONOMY STUDY'),el('h3','','Balance the next milestone.'),el('p','lab-intro','Adjust the sources, recurring sinks and upgrade cost to see how progression changes. Assumes a zero starting balance and fixed rates; illustrative values only.'));
 const layout=el('div','lab-layout'),controls=el('div','lab-controls'),results=el('div','lab-results'),summary=el('div','lab-summary'),chart=el('div','lab-chart'),caption=el('p','lab-caption');
 const values={earn:100,spend:50,cost:250},inputs={};
 for(const [key,label,min,max,step] of [['earn','Earn per session',50,250,10],['spend','Recurring spend',0,200,10],['cost','Upgrade cost',100,1000,50]]){
   const wrap=el('label','lab-control');const top=el('span','lab-control-top');const output=el('output','',String(values[key]));const input=el('input');input.type='range';input.min=min;input.max=max;input.step=step;input.value=values[key];input.setAttribute('aria-label',label);top.append(el('span','',label),output);wrap.append(top,input);controls.append(wrap);
   inputs[key]={input,output};input.addEventListener('input',()=>{values[key]=+input.value;output.value=input.value;update()});
 }
 const reset=btn('Reset example',()=>{Object.assign(values,{earn:100,spend:50,cost:250});for(const key in inputs){inputs[key].input.value=values[key];inputs[key].output.value=String(values[key])}update()},'lab-reset');controls.append(reset);
 const metric=(label)=>{const d=el('div','lab-metric'),v=el('strong');d.append(el('span','',label),v);summary.append(d);return v};
 const net=metric('Net per session'),sessions=metric('Sessions to upgrade');results.append(summary,el('span','lab-chart-title','Balance by session · before purchasing upgrade'),chart,caption);layout.append(controls,results);section.append(layout);
 function update(){
   const m=economyModel(values.earn,values.spend,values.cost);
   net.textContent=(m.net>0?'+':'')+m.net;sessions.textContent=m.sessions===null?'Blocked':String(m.sessions);
   results.dataset.state=m.sessions===null?'blocked':'healthy';
   const max=Math.max(m.cost,...m.balances),plot=el('div','lab-plot');const target=el('div','lab-target');target.style.bottom=(m.cost/max*100)+'%';target.append(el('span','','Goal '+m.cost));plot.append(target);
   for(const [i,value] of m.balances.entries()){const col=el('div','lab-column');const bar=el('div','lab-bar');bar.style.height=(value/max*100)+'%';bar.dataset.reached=String(value>=m.cost);bar.title='Session '+i+': '+value;col.append(bar);plot.append(col)}
   const axis=el('div','lab-axis');for(let i=0;i<=7;i++)axis.append(el('span','',String(i)));chart.replaceChildren(plot,axis);
   caption.textContent=m.sessions===null?'The recurring sink equals or exceeds earnings. Players cannot reach this upgrade without changing the economy.':m.sessions<=7?'At the current rates, a player reaches the upgrade in '+m.sessions+' session'+(m.sessions===1?'':'s')+'.':'At current rates, the milestone takes '+m.sessions+' sessions. Consider tuning pacing if this is later than intended.';
   chart.setAttribute('aria-label','Projected balances for sessions 0 through 7: '+m.balances.join(', ')+'. Upgrade goal '+m.cost+'.');
 }
 caption.setAttribute('role','status');update();return section
}
function openCase(id){
 const p=projects[id];if(!p)return;
 const systems=!!p.sections;const profile=profiles[id];
 $('detail-back').hidden=!librarySelection;modal.classList.add('has-case');modal.style.setProperty('--accent',profile.accent);
 body.replaceChildren();const header=el('header','case-hero'+(profile.art?' has-art':''));
 if(profile.art){const art=el('div','case-hero-art');art.style.backgroundImage='url("'+profile.art+'")';art.setAttribute('aria-hidden','true');header.append(art)}
 const head=el('div','case-hero-copy');head.append(el('p','section-label',p.type));const h=el('h2','',p.title);h.id='detail-title';head.append(h,el('p','detail-intro',p.intro));header.append(head);
 if(profile.artLabel)header.append(el('span','case-art-note',profile.artLabel));body.append(header);
 const facts=el('div','case-facts');for(const [label,value] of [['Context',profile.ownership],['Design focus',profile.focus],['Status',profile.status]]){const fact=el('div','profile-fact');fact.append(el('span','',label),el('strong','',value));facts.append(fact)}body.append(facts);

 const tabs=el('div','case-tabs'+(systems?' systems-tabs':''));tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Case study sections');const panel=el('div','case-panel');panel.setAttribute('role','tabpanel');panel.id='case-panel';
 function renderLoop(items,label){
   const section=el('section','systems-loop-wrap');section.append(el('h3','systems-label',label));const loop=el('ol','systems-loop');for(const item of items){const node=el('li','loop-node');node.append(el('strong','',item.title),el('span','',item.text));loop.append(node)}section.append(loop);return section;
 }
 function render(key){
   panel.querySelectorAll('video').forEach(v=>v.pause());panel.replaceChildren();panel.className='case-panel';tabs.querySelectorAll('button').forEach(b=>{const on=b.dataset.tab===key;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on)panel.setAttribute('aria-labelledby',b.id)});
   const section=systems?p.sections.find(s=>s.id===key):null;
   if(key==='overview'&&systems){
     panel.append(el('h3','systems-label','Relevant experience'));
     const cards=el('div','experience-cards');for(const item of p.experience){const card=el('section','system-card');card.append(el('span','experience-role',item.role),el('h3','',item.title),el('p','',item.text));cards.append(card)}panel.append(cards);
     panel.append(renderLoop(p.loop,'Illustrative core-to-meta loop'));
     const intro=el('p','systems-note','Use the tabs to explore my design frameworks for economy, operations, monetization, redemption and evaluation. Examples are illustrative rather than shipped performance claims.');panel.append(intro);
     const actions=el('div','evidence-links');actions.append(btn('Explore economy & MetaOps',()=>render('economy'),'action primary'));panel.append(actions);
   }else if(section){
     panel.append(el('p','systems-note',section.intro));
     if(section.id==='economy')panel.append(makeEconomyLab());
     const blocks=el('div','systems-breakdown');for(const [title,desc] of section.blocks){const card=el('section','system-card');card.append(el('h3','',title),el('p','',desc));blocks.append(card)}panel.append(blocks);
     if(section.id!=='economy'&&section.example){const note=el('aside','system-example');note.append(el('h3','',section.example.title),el('p','',section.example.text));panel.append(note)}
     if(section.redemption){panel.append(renderLoop([{title:'Earn',text:'Qualifying actions'},{title:'Select',text:'Check balance and eligibility'},{title:'Confirm',text:'Validate item and cost'},{title:'Fulfill',text:'Deduct once and deliver'},{title:'Verify',text:'Update inventory and receipt'}],'Illustrative in-game reward redemption'))}
   }else if(key==='overview'){
     const row=el('div','overview-panel'+(p.image?'':' no-art')),copy=el('div');copy.append(el('h3','',p.blocks[0][0]),el('p','',p.blocks[0][1]));
     const tags=el('div','project-tags');p.tags.forEach(t=>tags.append(el('span','',t)));copy.append(tags);
     const actions=el('div','evidence-links');
     if(id==='tag'){actions.append(link('View on Google Play',p.links[0][1],true),btn('Design breakdown',()=>render('process')))}
     else{actions.append(btn('Design breakdown',()=>render('process'),'action primary'),btn('Project evidence',()=>render('evidence')))}
     copy.append(actions);row.append(copy);
     if(p.image){const img=el('img');img.src=p.image;img.alt=p.alt||p.title;row.append(img)}panel.append(row);
   }else if(key==='process'){
     for(const [title,desc] of p.blocks){const d=el('section','design-block');d.append(el('h3','',title),el('p','',desc));panel.append(d)}
   }else {
     panel.classList.add('evidence-panel');const intro=el('p','detail-intro',id==='tag'?'Explore the mobile game directly on Google Play.':systems?'Résumé and published project associated with the documented work. The frameworks above are illustrative.':'Original project links, prototypes and development evidence.');panel.append(intro);
     if(id==='tiny'){const video=el('video');video.src='assets/tiny-trouble-devlog.mp4';video.poster='assets/prototype.jpg';video.controls=true;video.preload='none';video.playsInline=true;video.muted=true;panel.append(video)}
     const links=el('div','evidence-links');for(const [label,href] of p.links){if(href.endsWith('.mp4'))continue;if(href.includes('playground.html'))links.append(btn('Play challenge',()=>{closeModal();go('play')},'action primary'));else links.append(link(label,href,id==='tag'))}panel.append(links);
   }
   modal.scrollTop=0;
 }
 const pages=systems?[['overview','Overview'],...p.sections.map(s=>[s.id,s.label]),['evidence','Project evidence']]:[['overview','Overview'],['process','Design breakdown'],['evidence','Project evidence']];
 for(const [k,t] of pages){const b=btn(t,()=>render(k),'');b.dataset.tab=k;b.id='case-tab-'+k;b.setAttribute('role','tab');b.setAttribute('aria-controls','case-panel');tabs.append(b)}
 tabs.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();const list=[...tabs.querySelectorAll('button')],i=list.indexOf(document.activeElement);const next=list[e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowRight'?1:list.length-1))%list.length];render(next.dataset.tab);next.focus()});
 body.append(tabs,panel);
 const footer=el('footer','case-footer'),notice=el('span','case-share-status');notice.setAttribute('role','status');
 const share=btn('Copy case link',async()=>{const url=new URL(location.href);url.searchParams.set('project',id);url.hash='work/'+(features.some(f=>f.id===id)?id:'tiny');try{await navigator.clipboard.writeText(url.href);notice.textContent='Link copied'}catch{notice.textContent='Copy this URL:';const field=el('input','share-field');field.value=url.href;field.readOnly=true;notice.append(field);field.select()}},'case-share');
 const evidence=el('span','case-proof',profile.evidence);footer.append(evidence,share,notice);body.append(footer);render('overview');showModal()
}
async function initGame(){
 if(game){game.open();return}
 if(gamePending)return;
 $('play-loading').hidden=false;
 gamePending=import('./title-play.js').then(({createPlay})=>{game=createPlay($('play-canvas'),()=>go('home'),reduced);$('play-loading').hidden=true;if(current==='play')game.open()}).catch(e=>{console.warn(e);$('play-loading').replaceChildren(el('p','','Challenge could not start.'),btn('View case study',()=>openCase('tiny')));}).finally(()=>{gamePending=null})
}
function go(screen,{write=true}={}){
 if(!screens.includes(screen))screen='home';
 if(current==='play'&&screen!=='play')game?.close();
 current=screen;root.dataset.screen=screen;for(const s of screens)$(''+s+'-screen').hidden=s!==screen;
 $('back-menu').hidden=screen==='home';$('home-hint').hidden=screen!=='home';
 root.style.setProperty('--accent',screen==='work'?getFeature(selected).accent:'#e3b081');
 if(write)history.pushState(null,'',screen==='work'?'#work/'+selected:screen==='home'?'#home':'#'+screen);
 if(screen==='work')selectProject(selected,false);else if(screen==='play'){setArt(features[0].art);initGame()}else setArt(homeArt);
 gl?.visible(screen==='home'||screen==='work');
}
document.querySelectorAll('[data-screen]').forEach(b=>{if(b===root)return;b.addEventListener('click',()=>go(b.dataset.screen))});
$('back-menu').addEventListener('click',()=>go('home'));
function fromURL(){let [page,id]=location.hash.slice(1).split('/');if(page==='work'&&features.some(f=>f.id===id))selected=id;go(screens.includes(page)?page:'home',{write:false})}
window.addEventListener('popstate',fromURL);
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(e.key==='Escape'&&current!=='home'&&current!=='play'){e.preventDefault();go('home');return}
 if(current==='home'&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();let i=menus.findIndex(x=>x===document.activeElement);if(i<0)i=menus.findIndex(x=>x.classList.contains('selected'));menus[(i+(e.key==='ArrowDown'?1:menus.length-1))%menus.length].focus()}
 else if(current==='work'&&['ArrowDown','ArrowUp'].includes(e.key)&&!e.target.matches('select')){e.preventDefault();const i=features.findIndex(f=>f.id===selected);selectProject(features[(i+(e.key==='ArrowDown'?1:features.length-1))%features.length].id)}
 if(current==='home'&&e.key==='Enter'&&(document.activeElement===document.body||document.activeElement===root)){menus.find(x=>x.classList.contains('selected'))?.click()}
});
fromURL();const deep=new URLSearchParams(location.search).get('project');if(deep&&projects[deep]){if(features.some(f=>f.id===deep)){selected=deep;go('work',{write:false})}openCase(deep)}
const startAtmosphere=()=>{if(!reduced)import('./title-atmosphere.js').then(({createAtmosphere})=>{gl=createAtmosphere($('cinema-gl'));gl?.visible(current==='home'||current==='work');gl?.motion(reduced)}).catch(()=>{})};
if('requestIdleCallback'in window)requestIdleCallback(startAtmosphere,{timeout:1800});else setTimeout(startAtmosphere,800);
