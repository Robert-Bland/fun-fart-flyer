// Stable names double as saved identifiers. Keep the free outfit first.
export const outfits = [
  {name:'Hero',points:0},
  {name:'Racer',points:10},
  {name:'Firefighter',points:25},
  {name:'Pirate',points:50},
  {name:'Knight',points:80},
  {name:'Zombie',points:100},
  {name:'Astronaut',points:150},
  {name:'Wizard',points:200},
  {name:'Dino',points:250},
  {name:'King',points:300},
  {name:'Dragon',points:350}
] as const
export type Outfit=typeof outfits[number]['name']

export function earned(best:number,score:number,practice:boolean){
  return outfits.filter(o=>!practice && best<o.points && o.points<=score)
}
export function equipped(name:string|null,best:number):Outfit{
  return outfits.find(o=>o.name===name && best>=o.points)?.name??'Hero'
}
