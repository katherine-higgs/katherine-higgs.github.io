/* Shared topic order and forgiving search for the two maths tool browsers. */
'use strict';
const EmmyTopicNav=(()=>{
 const groups=['Number','Algebra','Ratio and proportion','Geometry and measures','Probability','Statistics'];
 const collator=new Intl.Collator('en-GB',{numeric:true,sensitivity:'base'});
 const clean=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/\p{Diacritic}/gu,'').replace(/&/g,' and ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const aliases=[
  [/fraction/,'denominator numerator fraction rational'],[/surface area/,'sa faces net square units'],[/cuboid/,'rectangular prism box'],
  [/sector|arc length/,'circle circumference arc slice theta'],[/trapezium/,'trapezoid parallel sides'],
  [/graph|gradient/,'coordinate slope axis'],[/transform/,'translation reflection stretch shift'],
  [/negative|directed/,'signed numbers integers'],[/probability/,'chance likelihood'],[/mean/,'average'],
  [/percentage|percent/,'percent percentage'],[/fraction wall/,'equivalence equivalent compare'],
  [/pythagoras/,'right angle hypotenuse'],[/sine rule|cosine rule/,'trigonometry trig non right angled'],
  [/volume/,'cubes cubic units capacity layers'],[/best buy/,'unit price value for money'],
  [/rearrang/,'change subject make subject formula inverse'],[/standard form/,'scientific notation powers of ten']
 ];
 function matches(entry,query){
  const q=clean(query);if(!q)return true;
  const base=clean([entry.label,entry.group,entry.words,entry.key].join(' '));
  const name=clean([entry.key,entry.label,entry.words].join(' '));
  const text=base+' '+aliases.filter(([test])=>test.test(name)).map(([,terms])=>terms).join(' ');
  return q.split(' ').every(token=>token.length===1?text.split(' ').includes(token):text.includes(token)||(token.length>4&&token.endsWith('s')&&text.includes(token.slice(0,-1))));
 }
 return {groups,matches,sort:(a,b)=>collator.compare(a.label,b.label)};
})();
