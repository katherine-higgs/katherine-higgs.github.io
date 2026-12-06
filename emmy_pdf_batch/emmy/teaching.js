// Curated misconceptions. All values are generated from the same mathematical model.
// [name, mistake, question recipe] — answer strings are explicit, not guessed by AI.
const misconceptionBank={
 expand:['Expanding brackets','Multiplying only the first term',n=>{let a=n+3,b=4;return M(`Expand ${a}(x + ${b}).`,`${a}x + ${b}`,`${a}x + ${a*b}`,`${a}x + ${a+b}`,`Multiply BOTH terms by ${a}, not just x.`)}],
 expandneg:['Expanding negative brackets','Losing the sign on the second term',n=>{let a=n+2,b=3;return M(`Expand −${a}(x − ${b}).`,`−${a}x − ${a*b}`,`−${a}x + ${a*b}`,`${a}x + ${a*b}`,`A negative times a negative is positive.`)}],
 fractions:['Adding fractions','Adding the denominators',n=>{let a=n+1,b=2,d=12,g=gcd(a+b,d);return M(`Calculate ${a}/${d} + ${b}/${d}. Give your answer as a fraction.`,`${a+b}/${2*d}`,`${(a+b)/g}/${d/g}`,`${a+b+1}/${d}`,`The parts are the same size. Add the numerators, not the denominators.`)}],
 solve:['Solving equations','Moving a term without reversing the operation',n=>{let x=n+2,k=3,c=6,r=k*x+c;return M(`Solve ${k}x + ${c} = ${r}.`,`x = ${(r+c)/k}`,`x = ${x}`,`x = ${r}`,`Subtract ${c} from both sides, then divide both sides by ${k}.`)}],
 indices:['Index laws','Multiplying powers instead of adding',n=>{let a=n+3,b=2;return M(`Simplify x${sup(a)} × x${sup(b)}.`,`x${sup(a*b)}`,`x${sup(a+b)}`,`x${sup(a-b)}`,`When multiplying powers with the same base, add the indices.`)}],
 percent:['Percentage increase','Giving the increase rather than the final amount',n=>{let a=40+20*n;return M(`Increase £${a} by 15%.`,`£${fmt(a*.15)}`,`£${fmt(a*1.15)}`,`£${fmt(a*.85)}`,`15% is the increase. Add it to the original amount.`)}],
 reverse:['Reverse percentages','Subtracting a percentage of the final amount',n=>{let a=40+20*n,f=a*1.25;return M(`After a 25% increase, a price is £${f}. Find the original price.`,`£${fmt(f*.75)}`,`£${a}`,`£${fmt(f*1.25)}`,`The final amount is 125% of the original. Divide by 1.25.`)}],
 triangle:['Area of a triangle','Forgetting to halve',n=>{let a=n+6,b=4;return M('Find the area of the triangle.',`${a*b} cm²`,`${a*b/2} cm²`,`${a+b} cm²`,`The triangle occupies half a rectangle with the same base and perpendicular height.`,'triangle',{a,b,offset:.45})}],
 trapezium:['Area of a trapezium','Forgetting to average the parallel sides',n=>{let a=6,b=10,c=n+3;return M('Find the area of the trapezium.',`${(a+b)*c} cm²`,`${(a+b)*c/2} cm²`,`${a*c} cm²`,`Add both parallel sides, multiply by the perpendicular height, then divide by 2.`,'trapezium',{a,b,c,offset:.5})}],
 circle:['Area of a circle','Using the circumference formula',n=>{let a=n+3;return M('Find the area in terms of π.',`${2*a}π cm²`,`${a*a}π cm²`,`${a}π cm²`,`Area is πr², not 2πr. Square the radius.`,'circle',{a})}],
 pythagoras:['Pythagoras','Adding lengths instead of squares',n=>{let a=3*(n+1),b=4*(n+1);return M('Find the hypotenuse x.',`${a+b} cm`,`${5*(n+1)} cm`,`${a*a+b*b} cm`,`Square the two shorter sides, add, then take the square root.`,'righttriangle',{a,b})}],
 mean:['Mean','Dividing by the wrong count',n=>{let a=n+2,values=[a,a+2,a+4,a+6],sum=4*(a+3);return M(`Find the mean of ${values.join(', ')}.`,`${fmt(sum/3)}`,`${sum/4}`,`${sum}`,`There are four values, so divide their sum by 4.`)}],
 density:['Histograms','Using frequency as frequency density',n=>{let a=10*(n+2);return M(`A class interval has width 10 and frequency ${a}. Find its frequency density.`,`${a}`,`${a/10}`,`${a*10}`,`Frequency density = frequency ÷ class width.`)}],
 probability:['Probability','Dividing by unfavourable outcomes',n=>{let a=n+2,b=10,g=gcd(a,a+b),h=gcd(a,b);return M(`A bag contains ${a} red and ${b} blue counters. Find P(red).`,`${a/h}/${b/h}`,`${a/g}/${(a+b)/g}`,`${b/gcd(b,a+b)}/${(a+b)/gcd(b,a+b)}`,`Divide the favourable outcomes by ALL outcomes (${a+b}).`)}],
 volume:['Volume of a cuboid','Adding dimensions rather than multiplying',n=>{let a=n+5,b=4,c=3;return M('Find the volume of the cuboid.',`${a+b+c} cm³`,`${a*b*c} cm³`,`${a*b} cm³`,`Multiply length, width and height. The units are cubic.`,'cuboid',{a,b,c})}]
};
function M(question,wrong,correct,distractor,reason,shape=null,params=null){return {question,wrong,correct,distractor,reason,shape,params}}
function misconception(key,n){return misconceptionBank[key][2](n)}
function choiceSet(q,n){let values=[q.wrong,q.correct,q.distractor]; // rotate answer position without random surprises
 let shift=n%3;values=values.slice(shift).concat(values.slice(0,shift));return {values,letter:'ABC'[values.indexOf(q.correct)]};}

function sup(n){return String(n).replace(/\d/g,d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])}
