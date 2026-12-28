// Case facts intentionally distinguish personal prototypes, published games and design concepts.
export const profiles={
 tiny:{status:'In development',ownership:'Personal project',focus:'Game design, prototyping & implementation',art:'assets/tiny-project.webp',accent:'#e6ba88',artLabel:'AI-assisted concept illustration',evidence:'Development footage + playable design study'},
 tag:{status:'Published mobile title',ownership:'Vikven Entertainment',focus:'Game UX, LiveOps & monetization',art:'assets/tag-project.webp',accent:'#9cd7ab',artLabel:'AI-assisted concept illustration',evidence:'Google Play listing'},
 track:{status:'Published mobile title',ownership:'Game UI & design work',focus:'Casual timing and readability',art:'assets/track-project.webp',accent:'#a9c9e8',artLabel:'AI-assisted concept illustration',evidence:'Google Play + original design'},
 trident:{status:'Professional experience & design frameworks',ownership:'Tridentverse · Vikven · Tawasol',focus:'Systems, economy & LiveOps',art:'assets/systems-project.webp',accent:'#e5bf7b',artLabel:'AI-assisted concept illustration',evidence:'Résumé + published project'},
 sandman:{status:'Technical art experiment',ownership:'Technical art',focus:'Procedural workflows & VFX',art:'assets/tech-project.webp',accent:'#c8b5ed',artLabel:'AI-assisted concept illustration',evidence:'Original Houdini reel'},
 vikven:{status:'UX case study',ownership:'Game product design',focus:'UX strategy & player flows',art:'assets/vikven.webp',accent:'#9cd7ab',artLabel:'Project artwork',evidence:'Original design case study'},
 mythopia:{status:'Design concept',ownership:'Game UI design',focus:'Fantasy mobile readability',accent:'#c8b5ed',evidence:'Figma prototype'},
 penfight:{status:'Design concept',ownership:'Game UI design',focus:'Casual arena experience',accent:'#e6ba88',evidence:'Figma design'},
 world:{status:'Art reel',ownership:'Environment art',focus:'Composition & atmosphere',art:'assets/world.webp',accent:'#a9c9e8',artLabel:'Project artwork',evidence:'Original reel'},
 topdown:{status:'Development reel',ownership:'Unreal Engine level design',focus:'Spatial composition',art:'assets/topdown.webp',accent:'#a9c9e8',artLabel:'Project artwork',evidence:'Original reel'}
};
export const techCollection={status:'Selected technical art work',ownership:'Technical art & real-time design',focus:'Procedural workflows, environments, Unreal Engine',evidence:'Three original project reels'};
// Illustrative economy only. Assumes zero starting balance and fixed rates per session.
export function economyModel(earn,spend,cost){
 if(![earn,spend,cost].every(Number.isFinite)||earn<0||spend<0||cost<=0)throw new RangeError('Invalid economy inputs');
 const net=earn-spend;
 return {net,sessions:net>0?Math.ceil(cost/net):null,balances:Array.from({length:8},(_,i)=>Math.max(0,net*i)),cost};
}
