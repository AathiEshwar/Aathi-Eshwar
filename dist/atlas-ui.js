import {worlds,worldMap,nextWorld} from './world-data.js';
import {projects} from './cases.js';
const $=id=>document.getElementById(id), atlas=$('atlas'), info=$('world-info'), dialog=$('detail-dialog'), body=$('dialog-body');
const projectOrder=['tiny','tag','track','trident','vikven','mythopia','penfight','sandman','world','topdown'];
const technical=['sandman','world','topdown'];
const initialProject=new URLSearchParams(location.search).get('project');
const mappedWorld=worlds.find(w=>w.project===initialProject)?.id;
const hash=location.hash.slice(1);
let current=worldMap[hash]?hash:mappedWorld||'hub', renderer=null, live=false, travelTimer, fallbackRevision=0, lastFocus=null;
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const states=Object.fromEntries(worlds.map(w=>[w.id,false]));
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n}
function link(label,href,primary=false){const a=el('a','button '+(primary?'primary':'secondary'),label);a.href=href;if(!href.startsWith('mailto:')){a.target='_blank';a.rel='noopener'}return a}
function btn(label,fn,cls='button secondary'){const b=el('button',cls,label);b.addEventListener('click',fn);return b}
function header(kicker,title,description){body.replaceChildren(el('p','dialog-eyebrow',kicker));const h=el('h2','',title);h.id='dialog-title';body.append(h,el('p','dialog-intro',description))}
function openDialog(){if(!dialog.open){lastFocus=document.activeElement;dialog.showModal()}dialog.scrollTop=0;$('close-dialog').focus({preventScroll:true})}
function closeDialog(){if(dialog.open)dialog.close()}
$('close-dialog').addEventListener('click',closeDialog);
dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog()});
dialog.addEventListener('close',()=>{body.querySelectorAll('video').forEach(v=>v.pause());lastFocus?.focus?.({preventScroll:true})});
function openCase(id){
 const p=projects[id];if(!p)return;
 header(p.type,p.title,p.intro);
 const tags=el('div','dialog-tags');p.tags.forEach(t=>tags.append(el('span','',t)));body.append(tags);
 if(p.image){const img=el('img','dialog-image');img.src=p.image;img.alt=p.alt||p.title;img.decoding='async';body.append(img)}
 for(const [title,copy] of p.blocks){const block=el('section','case-block');block.append(el('h3','',title),el('p','',copy));body.append(block)}
 const actions=el('div','dialog-actions');
 p.links.forEach(([label,href],i)=>{if(href.endsWith('.mp4'))actions.append(btn(label,openDevlog,'button primary'));else actions.append(link(label,href,i===0))});
 const w=worlds.find(w=>w.project===id);if(w)actions.append(btn('Travel to world',()=>{closeDialog();travel(w.id)}));
 actions.append(btn('All projects',()=>openIndex()));body.append(actions);openDialog();
}
function openIndex(filter=false){
 header('PORTFOLIO INDEX',filter?'Technical art':'Selected work',filter?'Explore technical art, procedural workflows and world building.':'A direct route through my case studies, projects and design work.');
 const list=el('div','index-list');for(const id of filter?technical:projectOrder){const p=projects[id];if(!p)continue;const row=el('button','index-row'),left=el('span');left.append(el('strong','',p.title),el('small','',p.type));row.append(left,el('span','','View case →'));row.addEventListener('click',()=>openCase(id));list.append(row)}
 body.append(list);const acts=el('div','dialog-actions');acts.append(link('View résumé','assets/Aathi_Eshwar_Game_Designer.pdf',true),btn('Contact me',openContact));body.append(acts);openDialog();
}
function openAbout(){
 header('ABOUT','Hello, I’m Aathi.','Game designer, game UX designer and technical artist based in India.');
 const person=el('div','about-person'),portrait=el('img');portrait.src='assets/portrait.webp';portrait.alt='Aathi Eshwar';portrait.loading='lazy';person.append(portrait,el('p','','I bring a cross-disciplinary background in game design, UI/UX and real-time implementation. I’m interested in designing intuitive player experiences, compelling systems and engaging mechanics, from early prototypes through practical implementation.'));body.append(person);
 const timeline=el('div','experience-list');[['2025–26','Vikven Entertainment','Game UI/UX Designer'],['2024–25','Tridentverse','3D Generalist / Interactive Design'],['2024','Dumadu Studios','Game Designer (UX)'],['2023–24','Tawasol Riyad','Technical Artist'],['2022–23','Strall Pvt Ltd','Technical Artist Intern']].forEach(([date,name,role])=>{const row=el('div');row.append(el('span','',date),el('strong','',name),el('span','',role));timeline.append(row)});body.append(timeline);
 const actions=el('div','dialog-actions');actions.append(link('View résumé','assets/Aathi_Eshwar_Game_Designer.pdf',true),btn('View projects',()=>openIndex()),btn('Contact',openContact));body.append(actions);openDialog();
}
function openContact(){header('CONTACT','Let’s build something worth playing.','Available for game design, game UI/UX and technical art opportunities.');const email=el('a','contact-email','athie281@gmail.com');email.href='mailto:athie281@gmail.com';body.append(email);const acts=el('div','dialog-actions');acts.append(link('Send an email','mailto:athie281@gmail.com',true),link('LinkedIn','https://www.linkedin.com/in/aathi-eshwar-b802b11a5'),link('Behance','https://www.behance.net/aathieshwar'),link('Résumé','assets/Aathi_Eshwar_Game_Designer.pdf'));body.append(acts);openDialog()}
function openDevlog(){header('ACTUAL DEVELOPMENT FOOTAGE','Tiny Trouble devlog','Work-in-progress footage from my Unity project. The atlas environment is a separate illustrative 3D interpretation.');const video=el('video');video.src='assets/tiny-trouble-devlog.mp4';video.poster='assets/prototype.jpg';video.controls=true;video.preload='none';video.muted=true;video.playsInline=true;body.append(video);openDialog()}
function drawInfo(id){
 const w=worldMap[id];atlas.dataset.world=id;document.documentElement.style.setProperty('--accent',w.color);
 $('world-role').textContent=w.role;const h=$('world-title');h.replaceChildren();
 if(id==='hub'){h.append(document.createTextNode('Aathi'),document.createElement('br'),document.createTextNode('Eshwar'),el('span','','.'))}
 else {h.append(document.createTextNode(w.title),el('span','','.'))}
 $('world-copy').textContent=w.copy;const tags=$('world-tags');tags.replaceChildren(...w.tags.map(t=>el('span','',t)));
 $('world-primary').replaceChildren(document.createTextNode(w.primary+' '),el('span','','›'));
 $('world-secondary').textContent=id==='hub'?w.secondary:live?(states[id]?w.active:w.secondary):'Design notes';
 $('world-feedback').textContent=live&&states[id]?w.feedback:'';
 $('devlog').hidden=id!=='tiny';$('play-lab').hidden=id!=='tiny';
 document.querySelectorAll('.destination').forEach(b=>{const a=b.dataset.travel===id;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a))});
 $('destination-help').textContent=id==='hub'?'Choose a destination':'Travel to another world';
}
function showFallback(id,animate=true){
 const revision=++fallbackRevision,img=$('fallback-image'),src=worldMap[id].art;
 if(img.getAttribute('src')===src)return;
 const apply=()=>{if(revision!==fallbackRevision)return;img.src=src;img.alt='AI-assisted concept illustration: '+worldMap[id].title;$('fallback').classList.remove('changing')};
 if(animate&&!reduced){$('fallback').classList.add('changing');setTimeout(apply,155)}else apply();
}
function arrived(id){if(id!==current)return;clearTimeout(travelTimer);$('journey-indicator').hidden=true;info.classList.remove('travelling','arrive');void info.offsetWidth;if(!reduced)info.classList.add('arrive')}
function travel(id,{historyChange=true}={}){
 if(!worldMap[id])return;if(id===current){renderer?.reset();return}
 current=id;if(historyChange)history.pushState(null,'','#'+id);
 clearTimeout(travelTimer);drawInfo(id);info.classList.remove('arrive');info.classList.toggle('travelling',!reduced);
 $('journey-text').textContent='Travelling to '+worldMap[id].short;$('journey-indicator').hidden=reduced;
 if(live&&renderer)renderer.go(id);else{showFallback(id);travelTimer=setTimeout(()=>arrived(id),reduced?0:300)}
}
function status(ok){live=ok;atlas.classList.toggle('live',ok);$('three-view').classList.toggle('ready',ok);$('fallback').hidden=ok;
 $('notice-text').textContent=ok?'Drag to orbit · select a world':'Illustrated atlas · 3D unavailable';
 $('notice-detail').textContent=ok?'Interactive miniature design worlds':'AI-assisted concept illustrations';
 if(!ok){showFallback(current,false);arrived(current)}
 drawInfo(current);
}
document.querySelectorAll('[data-travel]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();travel(b.dataset.travel)}));
$('prev-world').addEventListener('click',()=>travel(nextWorld(current,-1)));$('next-world').addEventListener('click',()=>travel(nextWorld(current)));
$('index-nav').addEventListener('click',()=>openIndex());$('about-nav').addEventListener('click',openAbout);$('contact-top').addEventListener('click',openContact);$('devlog').addEventListener('click',openDevlog);
$('world-primary').addEventListener('click',()=>{if(current==='hub')travel('tiny');else if(current==='tech')openIndex(true);else openCase(worldMap[current].project)});
$('world-secondary').addEventListener('click',()=>{if(current==='hub'){openIndex();return}if(!live){openCase(worldMap[current].project);return}states[current]=!states[current];renderer.setInteraction(current,states[current]);drawInfo(current)});
$('reset-view').addEventListener('click',()=>renderer?.reset());
function updateMotion(){atlas.classList.toggle('reduced',reduced);$('motion-toggle').setAttribute('aria-pressed',String(reduced));$('motion-toggle').querySelector('span').textContent=reduced?'Off':'On';$('motion-toggle').title=reduced?'Enable motion':'Reduce motion';renderer?.setMotion(reduced)}
$('motion-toggle').addEventListener('click',()=>{reduced=!reduced;updateMotion()});
window.addEventListener('popstate',()=>{const id=location.hash.slice(1);travel(worldMap[id]?id:'hub',{historyChange:false})});
window.addEventListener('keydown',e=>{if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('button,a,input,textarea'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();travel(nextWorld(current,e.key==='ArrowRight'?1:-1))}});
drawInfo(current);showFallback(current,false);updateMotion();
if(initialProject&&projects[initialProject])openCase(initialProject);
import('./atlas-travel.js').then(({createAtlas})=>{
 renderer=createAtlas({host:$('three-view'),labels:$('world-labels'),onTravel:travel,onArrive:arrived,onStatus:status,motionReduced:reduced,initialWorld:current});
 if(renderer)status(true);else status(false)
}).catch(err=>{console.warn('Atlas 3D unavailable',err);status(false)});
